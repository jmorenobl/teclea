#!/bin/sh
# Control de la base, con el backend local del checkout: ninguna tabla de public sin RLS
# (`local db lint --level error --fail-on error`) y src/server/database.types.ts al día
# con migrations/. Sale con 1 si algo falla; con 3 si el backend no arranca.
set -u
cd "$(dirname "$0")/.." || exit 3
if [ "${1:-}" != --inner ]; then
  exec sh scripts/with-backend.sh sh scripts/db-check.sh --inner
fi
AWS_AMPLIFY_TELEMETRY=0 aws amplifygen3 local db lint --level error --fail-on error >&2 || exit 1
sh scripts/gen-types.sh --check
