#!/bin/sh
# Regenera src/server/database.types.ts desde las migraciones, con el backend local.
# Con --check no escribe nada: sale con 1 si el fichero no está al día.
set -u
dir=$(cd "$(dirname "$0")/.." && pwd)
target=src/server/database.types.ts
out=$(mktemp)
trap 'rm -f "$out"' EXIT
sh "$dir/scripts/with-backend.sh" aws amplifygen3 local gen-types --output-file "$out" >/dev/null || exit 3
if [ "${1:-}" = --check ]; then
  cmp -s "$out" "$dir/$target" || { echo "gen-types: $target no está al día con migrations/: sh scripts/gen-types.sh" >&2; diff -u "$dir/$target" "$out" | head -40 >&2; exit 1; }
else
  cp "$out" "$dir/$target"
fi
