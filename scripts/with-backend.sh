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

# Para `local run` y su servidor de desarrollo, que la CLI arranca en otra sesión.
stop_run() {
  dev=$(pgrep -P "$run_pid" -f 'run dev')
  [ -n "$dev" ] && kill -TERM "-$dev" 2>/dev/null
  kill -TERM "$run_pid" 2>/dev/null
  wait "$run_pid" 2>/dev/null
}

status() { aws amplifygen3 local status --output text --query data.local 2>/dev/null; }

started=0
log=$(mktemp)
cleanup() {
  if [ "$started" = 1 ]; then
    [ -n "${run_pid:-}" ] && stop_run
    aws amplifygen3 local destroy --yes >/dev/null 2>&1
    rm -rf amplify.local.json .secrets
  fi
  rm -f "$log"
}
cmd_pid=
trap cleanup EXIT
trap '[ -n "$cmd_pid" ] && kill -TERM "$cmd_pid" 2>/dev/null; exit 130' INT TERM

if [ "$(status)" != running ]; then
  started=1
  # `local run` aplica las migraciones y después, con un bloque `deploy`, deja el servidor
  # de desarrollo (`npm run dev`, en su propia sesión) en primer plano. Se espera a que
  # termine o a que tenga ese hijo (ya pasó de las migraciones), y se paran los dos: el
  # backend sigue. Su salida no se lee hasta el final: la CLI no la vuelca mientras corre.
  aws amplifygen3 local run --output json >"$log" 2>&1 &
  run_pid=$!
  waited=0
  while kill -0 "$run_pid" 2>/dev/null && ! pgrep -P "$run_pid" -f 'run dev' >/dev/null; do
    [ "$waited" -ge 300 ] && break
    sleep 1; waited=$((waited + 1))
  done
  stop_run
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
# En segundo plano y con wait: así una señal corta la orden en el acto y limpia.
"$@" &
cmd_pid=$!
wait "$cmd_pid"
