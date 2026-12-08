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

## Fricciones con Lictor

Lo que costó, confundió o hubo que averiguar fuera de la skill, para mejorar Lictor. Cada una: qué pasó, cómo se salió y qué propondría. Se añaden según aparecen.

| # | Fecha | Fricción | Cómo se salió | Propuesta para Lictor |
|:-:|:--|:--|:--|:--|
| F1 | 2026-12-08 | La receta de Node de la skill (`node --test … acceptance/*.test.js`) no funciona con `agent_select`: Lictor añade el selector **detrás** de la orden, y `node --test` toma lo que va después de los ficheros como más ficheros. El filtro se ignora sin error y el agente corre la aceptación entera | La orden no nombra ficheros (patrones por defecto de Node, que cogen `*.test.ts`) y los unitarios van en `*.spec.ts` | Cambiar la receta de Node: sin ficheros en la orden y `agent_select: "'--test-name-pattern=^{scenario} '"`. O que `agent_select` admita un hueco (`{select}`) dentro de `run` |
| F2 | 2026-12-08 | En un proyecto TypeScript sin código, `tsc` falla con `TS18003: No inputs` y `doctor` marca ✗ «Los controles pasan en HEAD» antes del primer run | Incluir en `tsconfig.json` un fichero real (`eslint.config.js` con `allowJs` y `checkJs`) | Que la receta de Node/TS lo avise, o que `doctor` reconozca el caso «aún no hay código» |
| F3 | 2026-12-08 | Un control de unitarios sin ningún test falla («No hay casos de test») aunque salga con 0. `empty_exit_codes` solo aparece en el ejemplo de Go | `"empty_exit_codes": [0]` en el control | Ponerlo también en la receta de Node, o que el mensaje de `doctor` nombre el campo |
| F4 | 2026-12-08 | El aviso de `doctor` sobre los controles en el commit del driver dice que los stubs «lanzan NotImplementedError», que es de Python; en Node lanzan `Error`. Además no dice qué control es probable que no los tolere: aquí ESLint (`strictTypeChecked` marca los parámetros sin usar de los stubs) | `"driver": false` solo en `lint`; `tsc` y `unit` los toleran | Mensaje según el perfil, y en la receta de Node: «lint con reglas de parámetros sin usar: `driver: false`» |
| F5 | 2026-12-08 | Nada fija la versión de Node: la verificación hereda `PATH` y el agente el entorno de quien lanza el run. Con fnm y `.node-version`, solo una shell interactiva cambia de versión; desde un script o desde otra carpeta, corre el Node por defecto (aquí 26, y Amplify usa 24) | Lanzar `lictor run` desde una terminal interactiva dentro del proyecto | Que `doctor` muestre `node --version` del entorno de verificación y lo compare con `.node-version` / `engines` |
| F6 | 2026-12-08 | Cada control que necesita dependencias repite `sh -c 'ln -sfn "$LNM" node_modules && exec …'`. Es frágil y abre `sh -c` | Copiarlo en cada control | Un campo del perfil para «enlazar el entorno en el árbol antes de cada orden» (el `node_modules` de `{env_dir}`) |
| F7 | 2026-12-08 | La copia del agente no tiene `node_modules`: no puede ejecutar `tsc`, ESLint ni ninguna aceptación que importe una dependencia (aquí, el SDK de Amplify para familias y perfiles). Hueco conocido | La lógica del juego, sin dependencias; los escenarios de familia, en un run aparte y a ciegas | El entorno de Node que ya está en la lista de «Bootstrapping a project» |
| F8 | 2026-12-08 | Tests que necesitan un servicio (el backend local de Amplify en Docker): Lictor no tiene un paso de arranque y parada por verificación. Hay que meterlo en la orden de aceptación con `sh -c`, y entonces `{out}` va como argumento suelto, `without_report` no puede quitarlo y se pierde `agent_select`. Si la verificación muere, el contenedor del clon se queda | Por decidir antes del run de familias | Campos `services.up` / `services.down` (o `acceptance.setup` / `teardown`) con `down` garantizado, fuera de la orden de aceptación |
| F9 | 2026-12-08 | `lictor conventions --reviewed` lee de HEAD y exige un commit: el orden real es `init` → commit → escribir `conventions.text` → otro commit → `--reviewed`. Dos commits de configuración antes de empezar | Hacer los dos commits | Que `init` proponga leer los ficheros de reglas antes del primer commit, o que `--reviewed` acepte el árbol de trabajo |
| F10 | 2026-12-08 | La skill completa (`lictor skill --show`) ocupa 32 KB: al cargarla, Claude Code la deja en un fichero aparte y hay que leerlo entero | Leer el fichero | Una skill más corta por perfil, con el detalle en ficheros que se leen cuando hacen falta |
| F11 | 2026-12-08 | En español, el singular y el plural chocan con la regla de pasos: `es "1" estrella` es el principio de `es "3" estrellas`, y `doctor` avisa de que un patrón casa con el otro. La skill no avisa de la concordancia de número | Elegir valores para que todos los pasos vayan en plural | Que la skill lo nombre en «Lo que funciona», o que el emparejamiento de pasos exija el final de la palabra |
| F12 | 2026-12-08 | Un espacio como valor de una celda de tabla: Gherkin recorta las celdas, así que no se puede escribir tal cual. La skill trata los caracteres invisibles en el texto de los pasos (escapes como `​`), pero no en las tablas | Escribirlo `" "` y decirlo en `hints` | Que la skill cubra las celdas de tabla (convención para espacio y celda vacía), y que `doctor` avise de una celda con comillas si `hints` no la explica |
| F13 | 2026-12-08 | No hay forma de tener escenarios redactados que aún no deben entrar en un run: `features/` es acumulativo y un run los toma todos. Los de familia, que necesitan el SDK y el backend, tienen que vivir fuera (en `docs/`) hasta su run, y para validarlos con `doctor` hubo que copiarlos a `features/` un momento y quitarlos | Borrador en `docs/escenarios-familia.md`; validarlo copiándolo a `features/` y borrándolo | Una etiqueta o carpeta de borradores que `doctor` valida y `run` no toma (`@pendiente`, `features/drafts/`), o `lictor doctor --features <ruta>` |
