# Diario del arnés

Materia prima para llevar a Lictor lo que cuesta preparar un proyecto TypeScript con el perfil `generic`. Cada entrada: qué se hizo, qué falló, qué hubo que averiguar y cuánto llevó.

## 2026-12-08 — Primera sesión: prueba desechable con Postgres y receta de Node

Versiones: Lictor 0.30.0 (perfil `generic@0.2`, alfa), Node 24.23.0 (fnm; el de la máquina es 26), AWS CLI 2.43.5, imagen local de Amplify 1.2.1, Docker 29.10.

### Test que habla con Postgres en local (desechable, fuera del repositorio)

- `aws amplifygen3 local init --type fullstack` instala el SDK con npm y escribe `amplify.jsonc`, `amplify.local.json` (ignorado), `.secrets/` (ignorado) y `migrations/`. **La telemetría de la CLI está activa por defecto** (`AWS_AMPLIFY_TELEMETRY=0` la apaga).
- Sin bloque `deploy` en `amplify.jsonc`, `local run` arranca solo el backend y devuelve el control. Con `deploy`, arranca además el servidor de desarrollo en primer plano: para tests, hay que quitar el bloque o no usar `local run`.
- Primer arranque: 22 s (descarga y verificación de la imagen).
- Test con `node:test` en TypeScript (Node 24 lo ejecuta sin compilar) y el SDK: una familia crea un perfil, otra no lo ve (`[]`) y sin sesión la lectura da error. **Pasa, y falla si se rompe RLS** (política `using (true)`: la otra familia ve «Lucía»).
- Lento al principio: 9,8 s por test, porque crear usuarios con la CLI (`local backend user create`) cuesta **~4,6 s por llamada**. Con `signUp.email` del SDK: **344 ms** el test entero. En local, por defecto, se inicia sesión sin confirmar el correo.
- **Como lo haría Lictor** (clon limpio en otra ruta, `env -i`, `HOME` vacío, `node_modules` enlazado): `local run` crea **un backend propio por checkout** (nombre con un hash de la ruta; puerto siguiente libre, 3002), aplica las migraciones del clon, el test pasa y `local destroy --yes` lo borra. **16 s** el ciclo entero. Con `HOME` vacío vuelve a verificar la imagen (necesita red hacia `public.ecr.aws`).
- Lo que queda frágil: si el proceso muere antes de `destroy`, el contenedor se queda (un backend por clon); el agente de Lictor no tiene `node_modules` en su copia, así que no puede ejecutar estos tests.

### `agent_select` con `node --test`

- Lictor pone `agent_select` **al final** de la orden de aceptación (quitando el token de `{out}`). `node --test` trata lo que va detrás de los ficheros como más ficheros: `acceptance/*.test.ts --test-name-pattern=…` **ignora el filtro** y corre todo, sin error.
- Solución medida: la orden no nombra ficheros y deja a Node sus patrones por defecto (cogen `*.test.ts`), y los unitarios van en `*.spec.ts`, que esos patrones no cogen. Así `node --test --test-reporter=junit --test-reporter-destination={out}` + `--test-name-pattern=^<ID> ` acota a un escenario, y los unitarios corren aparte con `'src/**/*.spec.ts'`.
- La receta de Node de la skill (`acceptance/*.test.js`) tiene este problema con `agent_select`: anotarlo para Lictor.

### Node del agente y de la verificación

- La verificación hereda solo `PATH` y `TMPDIR`, y las órdenes del agente, el entorno de quien lanza Lictor: **el Node que esté primero en el `PATH` al lanzar `lictor run`**. En esta máquina, el 26 por defecto. Nada en el perfil fija la versión.
