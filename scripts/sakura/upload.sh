#!/usr/bin/env bash
set -euo pipefail

: "${SAKURA_SSH_HOST:?Set the SSH hostname}"
: "${SAKURA_SSH_USER:?Set the SSH username}"
: "${NEXT_PUBLIC_SITE_URL:?Set the public site URL}"
if [[ ! $SAKURA_SSH_HOST =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ ||
      ! $SAKURA_SSH_USER =~ ^[a-zA-Z0-9_][a-zA-Z0-9_-]*$ ||
      ! $NEXT_PUBLIC_SITE_URL =~ ^https://([a-zA-Z0-9][a-zA-Z0-9.-]*)/?$ ]]; then
  echo 'Check the SSH hostname, username and HTTPS site URL.' >&2
  exit 1
fi
site_host=${BASH_REMATCH[1]}
archive_dir=$(mktemp -d)
remote_upload=
ssh_target="$SAKURA_SSH_USER@$SAKURA_SSH_HOST"
options=(-o BatchMode=yes -o StrictHostKeyChecking=yes)
cleanup() {
  rm -rf "$archive_dir"
  if [[ $remote_upload =~ ^\.portfolio-upload\.[a-zA-Z0-9]+$ ]]; then
    ssh "${options[@]}" "$ssh_target" "rm -f '$remote_upload/site.tar.gz' && rmdir '$remote_upload'" || true
  fi
}
trap cleanup EXIT

test -f out/index.html && test -f out/clientworks.txt
(umask 077; tar -czf "$archive_dir/site.tar.gz" -C out .)
remote_upload=$(ssh "${options[@]}" "$ssh_target" 'mktemp -d .portfolio-upload.XXXXXXXX')
if [[ ! $remote_upload =~ ^\.portfolio-upload\.[a-zA-Z0-9]+$ ]]; then
  echo 'Unexpected temporary directory from the SSH server.' >&2
  exit 1
fi
scp "${options[@]}" "$archive_dir/site.tar.gz" "$ssh_target:$remote_upload/site.tar.gz"
ssh "${options[@]}" "$ssh_target" "sh -s -- '$remote_upload' '$site_host'" < scripts/sakura/install.sh
remote_upload=
