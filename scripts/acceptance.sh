#!/bin/sh
# Aceptación de Lictor: los tests de acceptance/ contra un backend local propio de este
# checkout. Los argumentos van a `node --test` (el informe JUnit y, para el agente, el filtro
# del escenario). Sin ficheros en la orden: Node toma sus patrones por defecto (*.test.ts).
exec sh "$(dirname "$0")/with-backend.sh" node --test "$@"
