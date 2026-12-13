#!/usr/bin/env bash
set -euo pipefail
cd staging/release
sha256sum --check --quiet SHA256SUMS
echo "PASS release checksums"
test "$(jq -r .commit frontend/version.json)" = "$GITHUB_SHA"
test "$(jq -r .commit backend/release.json)" = "$GITHUB_SHA"
cp ../version.json ../pages/app/version.json
# Keep dependencies and the probe responses out of the distribution.
tmp="$(mktemp -d)"
cp -R backend/. "$tmp/"
cd "$tmp"
npm ci --omit=dev --ignore-scripts --no-audit --no-fund
pid=''
finish() {
  if [[ -n "$pid" ]]; then
    kill -TERM "$pid" 2>/dev/null || true
    wait "$pid" || true
    pid=''
  fi
}
trap finish EXIT
probe() {
  local ready="$1" expected="$2" code=000
  READINESS="$ready" PORT=31811 node dist/server.js &
  pid=$!
  for _ in {1..40}; do
    if code="$(curl -s --max-time 2 -o health.txt -w '%{http_code}' http://127.0.0.1:31811/health)"; then
      break
    fi
    sleep .2
  done
  test "$code" = "$expected"
  echo "GET /health -> $code $(cat health.txt)"
}
probe unavailable 503
test "$(cat health.txt)" = 'not ready'
finish
probe available 200
test "$(cat health.txt)" = ok
for route in hello version; do
  response="$(curl -fsS --max-time 3 "http://127.0.0.1:31811/api/$route")"
  echo "GET /api/$route -> $response"
  test "$(jq -r .commit <<<"$response")" = "$GITHUB_SHA"
done
test "$(curl -sS -o missing.json -w '%{http_code}' http://127.0.0.1:31811/api/missing)" = 404
echo 'PASS /api/missing -> 404'
echo 'PASS API, frontend and Git commit match'
finish
