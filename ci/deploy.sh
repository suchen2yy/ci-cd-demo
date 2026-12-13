#!/usr/bin/env bash
set -euo pipefail
umask 077
if [[ "${ACT:-}" == true ]]; then
  target=deploy@127.0.0.1
  dir="$HOME/.ssh"
else
  : "${ECS_HOST:?missing ECS_HOST}" "${ECS_USER:?missing ECS_USER}" "${ECS_SSH_PRIVATE_KEY:?missing SSH key}" "${ECS_SSH_KNOWN_HOSTS:?missing verified host key}"
  [[ "$ECS_USER" =~ ^[a-z_][a-z0-9_-]*$ && "$ECS_HOST" =~ ^[A-Za-z0-9.][A-Za-z0-9.-]*$ ]]
  target="$ECS_USER@$ECS_HOST"
  dir=$(mktemp -d)
  trap 'rm -f -- "$dir/lab_deploy" "$dir/trusted_hosts"; rmdir "$dir"' EXIT
  printf '%s\n' "$ECS_SSH_PRIVATE_KEY" >"$dir/lab_deploy"
  printf '%s\n' "$ECS_SSH_KNOWN_HOSTS" >"$dir/trusted_hosts"
fi
unset ECS_SSH_PRIVATE_KEY ECS_SSH_KNOWN_HOSTS
sha="$GITHUB_SHA"
[[ "$sha" =~ ^[a-f0-9]{40}$ ]]
connection=(-o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$dir/trusted_hosts" -i "$dir/lab_deploy")
remote_dir="/srv/cicd-demo/releases/$sha"
ssh "${connection[@]}" "$target" "mkdir -p '$remote_dir' && test \"\$(readlink -f /srv/cicd-demo/current)\" != '$remote_dir'"
printf -v ssh_cmd ' %q' ssh "${connection[@]}"
echo "RSYNC frontend + backend -> $remote_dir"
rsync -az --stats -e "$ssh_cmd" staging/release/ "$target:$remote_dir/"
ssh "${connection[@]}" "$target" "bash -s -- '$sha'" < ci/activate.sh
