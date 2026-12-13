#!/usr/bin/env bash
set -euo pipefail
export GIT_AUTHOR_NAME='Course CI'
export GIT_AUTHOR_EMAIL='course-ci@example.invalid'
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
parent=()
if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git fetch --no-tags origin gh-pages
  parent=(-p "$(git rev-parse FETCH_HEAD)")
fi
top="$(pwd)"
export GIT_INDEX_FILE="$top/staging/pages-index"
git read-tree --empty
git --work-tree="$top/staging/pages" add -Af -- .
tree="$(git write-tree)"
git cat-file -e "$tree:index.html"
git cat-file -e "$tree:app/index.html"
commit="$(git commit-tree "$tree" "${parent[@]}" -m "Pages release ${GITHUB_SHA:0:7}")"
git push origin "$commit:refs/heads/gh-pages"
echo "gh-pages $commit <- $GITHUB_SHA"
if [[ "${ACT:-}" == true ]]; then
  release="/srv/pages/history/$commit"
  git --git-dir="$HOME/origin.git" archive "$commit" | (mkdir -p "$release" && tar -xf - -C "$release")
  ln -s "$release" "/srv/pages/.next-$commit"
  mv -Tf "/srv/pages/.next-$commit" /srv/pages/github-cicd-practice
  curl --silent --show-error --fail http://127.0.0.1:8082/github-cicd-practice/version.json | grep -F "$GITHUB_SHA"
fi
