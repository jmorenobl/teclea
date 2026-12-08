#!/bin/sh
# Deja node_modules en este checkout: enlaza el entorno de la verificación de Lictor ($LNM)
# si existe, y si no instala del lockfile. No toca package.json ni package-lock.json.
set -eu
[ -e node_modules ] && exit 0
if [ -n "${LNM:-}" ] && [ -d "$LNM" ]; then
  ln -sfn "$LNM" node_modules
else
  npm ci --ignore-scripts --no-audit --no-fund >&2
fi
