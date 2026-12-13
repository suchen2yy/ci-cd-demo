#!/usr/bin/env bash
# Runs as the dedicated release account. Only a verified candidate may be selected.
set -euo pipefail
base=/srv/cicd-demo
sha="${1:?missing release id}"
[[ "$sha" =~ ^[a-f0-9]{40}$ ]] || exit 2
candidate="$base/releases/$sha"
exec 9>"$base/activate.lock"
flock -w 90 9
previous=$(readlink -f "$base/current" || true)
if [[ ! -d "$previous" ]]; then previous=''; fi
printf 'PREVIOUS %s\nCANDIDATE %s\n' "${previous:-none}" "$candidate"
cd "$candidate"
test -s backend/dist/server.js && test -s frontend/index.html
sha256sum -c --quiet SHA256SUMS
echo 'SHA256 manifest OK'
(cd backend && npm ci --omit=dev --prefer-offline --no-audit --no-fund --ignore-scripts)
switch_to() {
  local target="$1" link="$base/link-$$-$RANDOM"
  ln -s "$target" "$link"
  mv -Tf "$link" "$base/current"
}
probe() {
  local expected="$1" code api frontend body
  for attempt in 1 2 3 4 5 6; do
    body="$base/check-$$"
    code=$(curl --max-time 3 -s -o "$body" -w '%{http_code}' http://127.0.0.1:3000/health || true)
    printf 'HEALTH attempt=%d status=%s\n' "$attempt" "$code"
    if [[ "$code" == 200 && "$(cat "$body")" == ok ]]; then
      api=$(curl -fsS --max-time 4 http://127.0.0.1/api/version | jq -er .commit) || api=''
      frontend=$(curl -fsS --max-time 4 http://127.0.0.1/version.json | jq -er .commit) || frontend=''
      if [[ "$api" == "$expected" && "$frontend" == "$expected" ]] && curl -fsS --max-time 4 http://127.0.0.1/ >/dev/null; then
        printf 'MATCH api=%s frontend=%s\n' "${api:0:7}" "${frontend:0:7}"
        return 0
      fi
    fi
    sleep 1
  done
  return 1
}
trap 'rm -f -- "$base/check-$$"' EXIT
switch_to "$candidate"
printf 'SWITCH %s %s\n' "$(date +%s%3N)" "$sha"
if sudo -n /usr/bin/systemctl restart cicd-demo.service && probe "$sha"; then
  printf 'LIVE %s %s\n' "$(date +%s%3N)" "$sha"
  exit 0
fi
printf 'REJECT %s %s\n' "$(date +%s%3N)" "$sha" >&2
if [[ -n "$previous" && "$previous" != "$candidate" ]]; then
  switch_to "$previous"
  if sudo -n /usr/bin/systemctl restart cicd-demo.service && probe "$(basename "$previous")"; then
    printf 'ROLLBACK_OK %s %s\n' "$(date +%s%3N)" "$(basename "$previous")"
  else
    echo 'ROLLBACK_FAILED' >&2
    exit 42
  fi
else
  echo 'NO_PRIOR_RELEASE' >&2
fi
exit 41
