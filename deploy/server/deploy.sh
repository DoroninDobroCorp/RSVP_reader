#!/usr/bin/env bash
# Run on the server: bash /srv/hummingread/source/deploy/server/deploy.sh
# Builds the site from this folder, puts it next to the previous releases and switches to it.
# If the site does not answer afterwards, it switches back.
set -Eeuo pipefail
base=/srv/hummingread
cd "$(dirname "$0")/../.."
npm run -s build:web
release="$base/releases/$(date -u +%Y%m%d-%H%M%S)"
mkdir -p "$release"
cp -a dist server.js package.json package-lock.json product.config.json index.html node_modules "$release/"
chmod -R go+rX,go-w "$release"
previous="$(readlink "$base/current" || true)"

switch_to() {
  ln -sfn "$1" "$base/.current-next" \
    && mv -Tf "$base/.current-next" "$base/current" \
    && sudo -n systemctl restart hummingread.service
}
answers() {
  local try
  for try in 1 2 3 4 5 6 7 8; do
    if curl -fsS -o /dev/null http://127.0.0.1:8081/lite.html 2>/dev/null; then return 0; fi
    sleep 1
  done
  return 1
}

if ! { switch_to "$release" && answers; }; then
  echo "New release failed to start: $release" >&2
  if [ -z "$previous" ]; then exit 1; fi
  if switch_to "$previous" && answers; then
    echo "Switched back to $previous" >&2
  else
    echo "Files are back at $previous, but the service does not run: journalctl -u hummingread" >&2
  fi
  exit 1
fi
echo "Live: $release"
echo "Previous: ${previous:-none}"
