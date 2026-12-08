#!/bin/sh
# Ejecuta una orden con el backend local de Amplify de este checkout en marcha, y con
# AMPLIFY_BACKEND_URL y AMPLIFY_BACKEND_PUBLISHABLE_KEY en su entorno.
# Si el backend no estaba en marcha, lo arranca y lo destruye siempre al salir (trap):
# así cada clon de Lictor tiene el suyo y no deja contenedores. Si ya lo estaba (tu
# checkout de trabajo), lo usa tal cual y no lo toca.
# Sale con el código de la orden; con 3 si el backend no arranca.
set -u
export AWS_AMPLIFY_TELEMETRY=0
here=$(cd "$(dirname "$0")/.." && pwd)
cd "$here" || exit 3
sh scripts/deps.sh || exit 3

status() { aws amplifygen3 local status --output text --query data.local 2>/dev/null; }

started=0
log=$(mktemp)
cleanup() {
  if [ "$started" = 1 ]; then
    [ -n "${run_pid:-}" ] && kill -TERM -- "-$run_pid" 2>/dev/null
    aws amplifygen3 local destroy --yes >/dev/null 2>&1
    rm -rf amplify.local.json .secrets
  fi
  rm -f "$log"
}
trap cleanup EXIT
trap 'exit 130' INT TERM

if [ "$(status)" != running ]; then
  started=1
  # `local run` aplica las migraciones y, con un bloque `deploy`, deja el servidor de
  # desarrollo en primer plano: se lanza en su propio grupo y se espera a que pase de las
  # migraciones (o a que termine), y después se para ese grupo; el backend sigue.
  setsid aws amplifygen3 local run --output json >"$log" 2>&1 &
  run_pid=$!
  waited=0
  while kill -0 "$run_pid" 2>/dev/null && ! grep -q 'Starting frontend dev server' "$log"; do
    [ "$waited" -ge 300 ] && break
    sleep 1; waited=$((waited + 1))
  done
  kill -TERM -- "-$run_pid" 2>/dev/null
  wait "$run_pid" 2>/dev/null
  run_pid=
  if grep -q '"ok": false' "$log" || [ "$(status)" != running ]; then
    echo "with-backend: el backend local no arrancó o falló una migración:" >&2
    grep -v '^npm ' "$log" >&2
    exit 3
  fi
fi

AMPLIFY_BACKEND_URL=$(aws amplifygen3 local status --output text --query data.endpoint) || exit 3
export AMPLIFY_BACKEND_URL
export AMPLIFY_BACKEND_PUBLISHABLE_KEY=hpk_v1.local
"$@"
