#!/usr/bin/env bash
set -euo pipefail
export RELEASE_SHA="$(git rev-parse HEAD)"
test "$RELEASE_SHA" = "$GITHUB_SHA"
printf 'Checkout: main or event ref %s\n' "$GITHUB_REF"
printf 'Commit:   %s\n' "$RELEASE_SHA"
node -p "if (process.versions.node.split('.')[0] !== '22') throw Error('Node 22 required'); process.version"
npm --version
test -s dist/index.html
node ci/version.mjs
for unit in frontend backend; do
  (
    cd "apps/$unit"
    echo "[$unit] npm ci"
    npm ci --prefer-offline --no-audit --no-fund
    echo "[$unit] npm run lint"
    npm run lint
    echo "[$unit] npm test"
    npm test
    echo "[$unit] npm run build"
    npm run build
  )
done
test -s apps/frontend/dist/index.html
test -s apps/backend/dist/server.js
echo "PASS apps/frontend/dist/index.html and apps/backend/dist/server.js"
mkdir -p staging/release/{backend,frontend} staging/pages/app
cp -a apps/frontend/dist/. staging/release/frontend/
cp -a apps/backend/dist apps/backend/package.json apps/backend/package-lock.json staging/release/backend/
cp staging/version.json staging/release/backend/release.json
cp staging/version.json staging/release/frontend/version.json
cp ops/runtime.env staging/release/
cp -a dist/. staging/pages/
cp staging/version.json staging/pages/
touch staging/pages/.nojekyll
(cd apps/frontend && VITE_STATIC=true npm run build -- --outDir ../../staging/pages/app)
test -s staging/pages/app/index.html
(cd staging/release && find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
printf 'Release manifest: %s files\n' "$(wc -l < staging/release/SHA256SUMS)"
