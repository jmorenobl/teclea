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

## 2026-12-09 — Fase 0: completar el arnés

Lo que pedía el prompt de inicio y faltaba. Herramientas elegidas con los criterios del §4 del diseño (madurez, determinismo con versión exacta, velocidad, menos herramientas), cada una con su versión vigente en npm el 2026-12-09.

| Capacidad (§4) | Herramienta | Control de `lictor.json` | Cuándo |
|:--|:--|:--|:--|
| 1. Lint | ESLint 10 + typescript-eslint (`strictTypeChecked`) | `lint` (`driver: false`) | Cada intento |
| 2. Complejidad y tamaño (§7) | Reglas nativas de ESLint: `max-lines` 250 (500 en `*.spec.ts`), `max-lines-per-function` 50 (sin límite en tests), `max-params` 4, `max-depth` 3; complejidad cognitiva 15 con `eslint-plugin-sonarjs` 4.2.3 (ESLint solo trae la ciclomática) | `lint` | Cada intento |
| 3. Tipos | `tsc --strict` y más | `types` | Cada intento |
| 4. Código muerto y dependencias sin usar | knip 6.54.0 | `deadcode` (`driver: false`: los stubs pueden dejar tipos exportados sin usar) | Cada intento |
| 5. Fronteras de imports (§6) | dependency-cruiser 18.9.1: `src/game/` no importa nada de fuera (salvo sus `*.spec.ts`, que importan `node:test`); `src/ui/` no importa `src/server/` ni el SDK; sin ciclos ni imports sin resolver | `boundaries` | Cada intento |
| 6. Unitarios | `node:test` (`*.spec.ts`) | `unit` | Cada intento |
| 7. Integración con Postgres real | Backend local de Amplify en Docker | Fase 2 | — |
| 8. Smoke | Playwright | Fase 3 | — |
| 9. Auditoría y secretos | `npm audit --audit-level=high`; gitleaks 8.30.1 (binario de la máquina) | `audit`, `secrets` | `lictor check` (el agente no puede cambiar dependencias) |

Además, en `src/game/` ESLint prohíbe `Date.now`, `new Date()`, `Math.random` y los globales del entorno (`window`, `fetch`, `process`…): el reloj y el azar no se importan en JS, son globales, y dependency-cruiser no los ve.

Decisiones y cosas que no encajan con el diseño:

- **`acceptance/` queda fuera de los límites de tamaño.** Es el driver, código que escribe y sella Lictor (el §7 excluye el código generado). Si el driver pasara de 500 líneas, `lint` fallaría en cada intento y el agente no puede tocarlo.
- **dependency-cruiser se lanza sobre `.`, no sobre `src`:** sin `src/` en `HEAD` (aún no hay código) falla con «Can't open 'src'», como el TS18003 de F2. Excluye `node_modules`, `.lictor`, `.next`, `.amplify`, `dist` y los informes.
- **Sin `HARNESS.md` ni `verify-fast/pr/full`:** las puertas son `stage: attempt` (cada intento) y `lictor check`; el manifiesto se reparte entre `lictor.json`, este diario y los scripts `check:*` de `package.json`, como ya apuntaba `docs/arnes-en-lictor.md`. Presupuestos de tiempo: no calibrados (Lictor mide la duración pero no falla por ella). En `HEAD` vacío, `lictor check`: 0,4 s `types`, 0,7 s `lint`, 0,3 s `boundaries`, 0,2 s `deadcode`, 0,4 s `audit`, 0,3 s `secrets`.
- **Capa 4 de la protección (§10):** `paths.protected` incluye ahora `knip.json` y `.dependency-cruiser.json`.

Criterio de salida: `lictor doctor` sin ✗ y `lictor check` en verde en `HEAD` (1b07dc2). Hubo que añadir JSDoc `@type {import('eslint').Linter.RulesRecord}` a las reglas de `eslint.config.js`, porque `checkJs` lo tipa. Y un tercer commit para `lictor conventions --reviewed` (F9).

## 2026-12-09 — Fase 1: el núcleo del juego

Tercer run (`--new --replace` desde `juego-base`, con F16 y F17 resueltos): **58 de 58 en verde, 0 cuarentenas**, sin intervenir. 27 escenarios implementados y 31 verdes colaterales; seis necesitaron un segundo intento, todos por el lint (el agente recibió el error y lo arregló). Los dos primeros runs se tiraron enteros (F16, F17).

Revisión antes de integrar:

- **Driver sellado:** cada test compara con los valores literales del escenario (`assert.equal`/`deepEqual`); los de las tablas (TEC, RES-002, PRO-009) recorren las filas dentro del mismo test y nombran la fila en el mensaje. Los helpers de `acceptance/steps.ts` solo interpretan valores, no comprueban nada.
- **Núcleo:** puro (sin reloj ni azar: `pickWords` recibe `random`, las fechas son texto y `previousDay` hace el calendario a mano). La pulsación se reconstruye desde la lista entera (`typeKeys` es un `reduce`): sencillo y sin estado oculto, de sobra rápido para textos de partida.
- **Lo que no prueba el nivel «resultado leído»:** que un test compare con el valor del escenario se ha revisado a mano (arriba).

Integrado en main con `--no-ff` (c3e2b97); `lictor.json` se queda con la versión de main. `lictor check` en main en verde con los 9 controles, después de F18.

## 2026-12-09 — Fase 2: familia, panel y demostración

Run `familia` (`--new` desde main con el juego integrado): Lictor vio los 58 escenarios del juego ya en verde y construyó los 24 nuevos de `features/08` a `10`: **82 de 82, 0 cuarentenas**, todos al primer intento y sin intervenir. Primer run del arnés con base de datos real: cada intento levanta el backend local (F15), y la verificación se llevó casi un tercio del tiempo.

Lo que escribió el agente: 4 migraciones (perfiles y partidas con RLS y una política por operación sobre `owner_id`; alias, avatar y consentimiento con su versión como restricciones; como mucho 6 perfiles con un trigger que corre como quien llama, sin `SECURITY DEFINER`; cuentas por carácter de cada partida), los casos de uso en `src/server/` (delgados, reutilizan el núcleo) y lo que se calcula sin la base en `src/game/` (validar el perfil, minutos por día, semanas).

Revisión antes de integrar:

- **Driver sellado:** compara con los valores del escenario; los «Dado» preparan datos sin comprobar y los helpers `assert*` son los «Entonces». Usuarios únicos por test, en paralelo.
- **Demostración:** usuario fijo en `demo@teclea.invalid`, contraseña aleatoria nueva en cada entrada, nada secreto guardado; `serviceClient` y `adminClient` solo tocan las filas de ese usuario.
- **Hueco encontrado:** las claves ajenas de `games` y `game_tallies` solo exigían que el perfil existiera, no que fuera de la misma familia: un adulto podía guardar filas suyas apuntando al perfil de otra familia. No filtraba nada (RLS las ocultaba), pero se guardaban. Migración a mano con claves ajenas compuestas (`profile_id, owner_id`) y comprobado con un test desechable contra el backend local: ahora la base las rechaza. Ningún escenario lo pedía: queda como lección para los hints («las claves ajenas entre tablas de la familia, compuestas con `owner_id`»).

Integrado en main (bc373af) y la migración después (6428770); `lictor check` en verde con los 9 controles.

## 2026-12-09 — Fase 3: pantallas y juego, a mano

Lo que no construye Lictor: teclado ISO-ES en SVG con un color y un nombre por dedo (los dedos de cada tecla salen de `strokesFor`, no de una segunda tabla), la partida, el sonido con Web Audio (desactivable, guardado solo en el navegador), el personaje provisional, los niveles de los mundos 1 a 3 como datos, la familia, el mapa, el panel y la entrada a la demostración. e2e con Playwright en Chromium y Firefox, con axe (WCAG 2.2 AA) en cada pantalla: 15 tests.

Lo que salió al probar en el navegador, que ningún escenario veía:

- **knip no leía los `.tsx`.** `project` en `knip.json` decía `src/**/*.ts`: los componentes quedaban fuera y lo que importaban parecía sin usar (o al revés: código muerto en un `.tsx` no se habría visto). Desde la fase 0. Ahora `src/**/*.{ts,tsx}`.
- **El texto de la partida cambiaba mientras se escribía.** La página elegía las palabras con `Math.random()` y Next la renderiza más de una vez por visita (y otra al guardar, por el `revalidatePath`): la partida terminada volvía a parecer a medias con otras palabras. Ahora las palabras salen de una semilla (perfil, nivel y partidas jugadas), el guardado no revalida nada y la partida se queda con el texto con que empezó.
- **Build sin las variables del backend:** Next prerenderizaba `/familia` porque se leía la configuración antes que las cookies. Primero las cookies.
- **El Firefox de Playwright se cae** (`Page crashed`) si se busca una sección por rol y nombre y después pasa axe. Solo en el navegador de pruebas; los tests buscan los mundos por su encabezado y queda una comprobación a mano con Orca en `docs/pendientes.md`.
- **La demostración es una sola familia:** dos navegadores que entran a la vez se borran lo jugado. En los e2e corre en uno; para el jurado, apuntado en pendientes.

Lo provisional (personaje, mundo, palabras, avatares, texto del consentimiento) y las comprobaciones a mano (tecla muerta real en Chromium y Firefox, foco, sonido, movimiento reducido, PWA) están en `docs/pendientes.md`.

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
| F14 | 2026-12-08 | El agente de Lictor no puede usar skills: se lanza con `--setting-sources ""` y una lista cerrada de herramientas sin la de skills (`adapters/agents/claude_cli.py`). Es a propósito (que el run no dependa de la máquina), pero un proyecto que se apoya en una skill de terceros (aquí, `aws-amplify` para migraciones, RLS y el SDK) tiene que pasar ese conocimiento a mano a `hints` o a un fichero protegido del repositorio. La skill de Lictor no lo dice | Para el run del juego no hace falta. Para el de familia: copiar al repositorio, en una ruta protegida, las referencias de la skill que hagan falta y nombrarlas en `hints` | Que la skill de Lictor lo diga al preparar el proyecto, o un campo `reference_files` que Lictor copie en la copia del agente, sellado |
| F15 | 2026-12-09 | Con F8 resuelto en un script, cada orden que necesita el servicio arranca el suyo: en cada intento, la aceptación levanta un backend (≈20 s) y el control `db` (`local db lint` y tipos generados al día) otro (≈33 s), porque Lictor ejecuta la aceptación y cada control como órdenes separadas en el mismo clon, sin un momento común de arranque y parada | `scripts/with-backend.sh` reutiliza el backend si ya está en marcha, pero ningún paso lo deja arrancado entre órdenes | Los `services.up` / `services.down` de F8 a nivel de verificación (una vez por clon, para la aceptación y todos los controles), con `down` garantizado |
| F16 | 2026-12-09 | Los stubs del driver se quedan en el árbol hasta que se implementa su escenario, y los controles de cada intento corren sobre todo el árbol: con un lint que marca parámetros sin usar (`strictTypeChecked`), **ningún** escenario pasa hasta que estén todos hechos. `"driver": false` (F4) solo libra el commit del driver. Primer run: 7 cuarentenas, 21 verificaciones caídas solo por el lint (860 `no-unused-vars`) | Aprobado por la persona: los parámetros de los stubs empiezan por `_` (`driver_hints`) y ESLint ignora solo esos (`argsIgnorePattern: '^_'`, con `reportUsedIgnorePattern` para que un `_x` usado se renombre). Run relanzado con `--new --replace` | Que el driver escriba stubs que no disparen las reglas habituales (parámetros con `_` en la receta de Node/TS), o que `doctor` pase los controles de cada intento sobre un driver de prueba y avise de los que fallarán en el primer escenario, no solo en el commit del driver |
| F17 | 2026-12-09 | `"driver": false` en un control que corre sobre todo el árbol esconde al driver sus propios fallos, que luego bloquean cada intento sin que el agente pueda arreglarlos (el driver está sellado): un `...` sobre un string en `acceptance/06-rachas.test.ts` (`no-misused-spread`) tumbó los 8 primeros escenarios del segundo run. El agente intentó cambiar `eslint.config.js` y `L0-rutas` lo descartó, bien | Quitar `"driver": false` del lint (con F16 resuelto, los stubs ya lo pasan) y avisar en `driver_hints` de las dos reglas que tropezó; run relanzado con `--new --replace` | Que `doctor` avise: un control con `"driver": false` que lee las rutas del driver no puede fallar por el driver en el commit sellado, pero sí en cada intento siguiente. O que Lictor pase esos controles sobre el driver antes de sellarlo y se los devuelva al agente del driver |
| F18 | 2026-12-09 | `lictor check` en main, ya con Next.js, acababa en `L0-entorno` («el entorno de verificación cambió») con todos los controles en verde, y con un hash distinto cada vez. Era knip: su plugin de Next carga `next.config.ts` (y el de Playwright `playwright.config.ts`) con jiti, que guarda la compilación en `node_modules/.cache/jiti/`, dentro del `node_modules` compartido. Lictor solo dice que cambió y enseña un diff de otro fichero, no qué fichero apareció | Repetir los controles uno a uno sobre un `node_modules` recién instalado y buscar ficheros nuevos (`find -newer`). `"JITI_FS_CACHE": "false"` en `verification.env`, que llega a los controles y al agente | Que `L0-entorno` diga qué rutas se añadieron o cambiaron y qué control corría; y en la receta de Node, `JITI_FS_CACHE=false` (y otras cachés de herramientas que escriben en `node_modules/.cache`) |
