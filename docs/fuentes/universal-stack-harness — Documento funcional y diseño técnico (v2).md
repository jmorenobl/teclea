# universal-stack-harness — Documento funcional y diseño técnico (v2)

Dec 8, 2026 · @Jorge Moreno

## Resumen

universal-stack-harness es una meta-skill que materializa el mismo contrato de verificación en cualquier lenguaje y tipo de proyecto, sin mantener una skill por stack. Separa los invariantes (qué debe cumplir el código) de la resolución del stack (qué herramientas lo hacen cumplir en cada repositorio).

El diseño se apoya en seis principios:

- **Invariantes fijos, herramientas resueltas por repositorio.** La skill define propiedades; cada proyecto registra sus herramientas concretas en `HARNESS.md`.
- **Todo invariante tiene una puerta mecánica.** Lo que no puede verificarse automáticamente se etiqueta como guía de revisión, no como regla.
- **Los presupuestos de tiempo se miden, no se decretan.** Cada repositorio calibra los suyos y la puerta falla ante una regresión.
- **La deuda existente se congela, no se exige de golpe.** En proyectos existentes solo bloquea lo nuevo y lo que empeora.
- **El agente no relaja su propio arnés.** Cambiar umbrales, exclusiones o configuración requiere aprobación humana explícita.
- **Herramientas nativas primero.** Los límites de código se miden con las reglas del linter de cada ecosistema; la skill no incluye medidores propios.

## 1. Propósito y modelo operativo

La skill estandariza la ingeniería de calidad y la arquitectura en proyectos de cualquier lenguaje (TypeScript, Python, Go, Rust, Java, C#, etc.) y tipo (servicios web, APIs, workers, CLIs, librerías). El agente no aplica recetas de un framework: ejecuta siempre el mismo ciclo de tres fases.

1. **Diagnóstico y selección.** Detecta el stack, el perfil del proyecto y si es nuevo o existente. Elige herramientas con criterios objetivos de madurez, determinismo y velocidad.
2. **Materialización del contrato.** Configura las herramientas nativas y expone tres comandos uniformes (`verify-fast`, `verify-pr`, `verify-full`) mediante un ejecutor único (justfile, Makefile o scripts del manifiesto).
3. **Gobierno continuo.** Ejecuta las puertas durante el trabajo, bloquea violaciones nuevas y protege la configuración del arnés frente a cambios no aprobados.

Quedan fuera del alcance:

- Elegir el framework o la arquitectura de negocio del proyecto.
- Migrar herramientas ya instaladas sin aprobación del usuario.
- Sustituir a CI: la skill define los comandos que CI ejecuta, no la infraestructura.

## 2. Estructura interna de la skill

La skill contiene criterios de decisión, plantillas y un único script sin dependencias externas.

```
universal-stack-harness/
├── SKILL.md                          # Protocolo, invariantes, puertas, protección y gotchas
├── references/
│   ├── tool-selection-criteria.md    # Criterios de selección y opción por defecto por capacidad
│   ├── architecture-invariants.md    # Núcleo puro + adaptadores y su verificación por imports
│   ├── project-profiles.md           # Qué exige cada perfil (servicio, CLI, librería, script)
│   └── brownfield-baseline.md        # Procedimiento de auditoría, baseline y ratchet
├── assets/
│   └── harness-manifest-template.md  # Plantilla de HARNESS.md
├── scripts/
│   └── check_harness_integrity.py    # Detecta cambios no registrados en archivos protegidos
└── evals/
    ├── evals.json                    # Casos de prueba de calidad de salida
    └── eval_queries.json             # Consultas para probar la activación
```

La skill no incluye medidores de código propios. Todas las métricas de la sección 7 se miden con reglas nativas del linter de cada ecosistema. Si ninguna herramienta cubre una métrica, se registra como «no cubierta» en `HARNESS.md`; no se aproxima con heurísticas.

## 3. Perfiles de proyecto

El perfil determina qué invariantes arquitectónicos y qué capas de prueba son obligatorios. Se elige en la Etapa 1, queda registrado en `HARNESS.md` y solo cambia con aprobación del usuario.

| Perfil | Estructura exigida | Capas de prueba obligatorias | Smoke |
| --- | --- | --- | --- |
| Servicio (web full-stack, API, worker) | Núcleo puro, frontera de parseo, transporte delgado y adaptadores | Estática, unitaria, integración y smoke | Arranque real y `/health`; en un worker, un mensaje real procesado de punta a punta |
| CLI | Núcleo puro separado del parseo de argumentos y del I/O | Estática, unitaria y smoke; integración solo si hay persistencia | Ejecutar el binario construido con `--help` y un comando principal |
| Librería | API pública tipada; sin capa de transporte | Estática, unitaria y contrato de la API pública | Instalar el paquete construido en un entorno limpio e importarlo |
| Script o prototipo | Ninguna | Estática y límites de código | Ninguno |

Un script o prototipo se promociona a otro perfil cuando el usuario lo decide o cuando incorpora persistencia, red o más de un punto de entrada.

## 4. Protocolo de resolución de stack

Cuando la skill se activa en un proyecto sin `HARNESS.md`, el agente completa tres etapas antes de escribir código de negocio. Si `HARNESS.md` existe, lo lee y salta directamente al gobierno continuo.

### Etapa 1: detección de contexto

- **Stack.** Inspecciona manifiestos (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`), lockfiles y configuraciones existentes.
- **Modo.** Nuevo (greenfield) o existente (brownfield); la sección 5 define cada uno.
- **Perfil.** Servicio, CLI, librería o script, según la sección 3.
- **Gestor de paquetes.** En un proyecto existente se respeta el instalado. En uno nuevo se usa el estándar actual del ecosistema, verificado en su documentación oficial.

### Etapa 2: selección de herramientas

Los criterios se aplican en este orden; el primero que decide, gana.

1. **Lo instalado se respeta.** Una herramienta ya configurada que cubre la capacidad se mantiene. Una alternativa mejor se anota como propuesta en `HARNESS.md`; no se migra sin aprobación.
2. **Madurez.** Versión estable, publicación en los últimos 12 meses, mantenimiento activo y licencia compatible con el proyecto.
3. **Determinismo.** Mismo código, mismo resultado. La versión se fija de forma exacta en el lockfile.
4. **Velocidad e incrementalidad.** Ejecución en paralelo y capacidad de limitarse a lo afectado por el cambio.
5. **Configuración unificada.** A igualdad del resto, menos herramientas.

En caso de empate se elige la opción por defecto del ecosistema. El agente consulta la documentación oficial vigente antes de fijar cada herramienta y registra versión, fecha y motivo.

El arnés tiene nueve capacidades. Lo normativo es la propiedad exigida. Los nombres de herramientas, reglas y flags de la columna de ejemplos no están verificados y pueden estar obsoletos o ser incorrectos: el agente comprueba cada uno en la documentación oficial vigente antes de usarlo y nunca los copia directamente de esta tabla.

| Capacidad | Propiedad exigida | Ejemplos orientativos |
| --- | --- | --- |
| 1. Formato y lint | Una herramienta rápida con reglas configurables como bloqueantes | Biome (TS/JS), Ruff (Python), golangci-lint y gofmt (Go), clippy y rustfmt (Rust) |
| 2. Complejidad y tamaño de función | Reglas nativas del linter para complejidad, líneas, parámetros y anidamiento | noExcessiveCognitiveComplexity (Biome); C901, PLR0913, PLR0915 (Ruff); gocognit, funlen, nestif (Go); cognitive\_complexity, too\_many\_arguments, too\_many\_lines (clippy) |
| 3. Tipos y compilación | Modo más estricto disponible | tsc --strict, mypy --strict o pyright, go build y go vet, cargo check |
| 4. Código muerto y dependencias sin usar | Detección estática de archivos, símbolos y dependencias huérfanos | Knip (TS/JS), Vulture y deptry (Python), deadcode (Go), cargo-machete (Rust) |
| 5. Fronteras de imports | Reglas declarativas sobre qué capa puede importar a cuál | dependency-cruiser (TS/JS), import-linter (Python), depguard (Go), ArchUnit (Java), separación en crates (Rust) |
| 6. Runner unitario | Ejecución paralela y selección de afectados o caché por paquete | Vitest --changed, pytest con pytest-testmon, caché de go test, cargo-nextest |
| 7. Integración con persistencia real | Motor real embebido o en contenedor reutilizable, aislado por test | PGlite, Testcontainers con reutilización, transacción con ROLLBACK |
| 8. Smoke | Arranque del artefacto real y un flujo crítico sin mocks | Playwright (web), HTTP real contra puerto efímero (API) |
| 9. Auditoría de dependencias y secretos | Vulnerabilidades conocidas y credenciales en el repositorio | pnpm audit, pip-audit, govulncheck, cargo-audit, gitleaks |

Una capacidad sin herramienta viable se registra como «no cubierta» con su motivo. Nunca se omite en silencio.

### Etapa 3: materialización y calibración

1. Generar las configuraciones nativas con los umbrales de la sección 7.
2. Crear el ejecutor único con `verify-fast`, `verify-pr` y `verify-full`.
3. En un proyecto nuevo, crear el esqueleto mínimo del perfil: un test unitario base y, en servicios, un endpoint `/health`.
4. En un proyecto existente, ejecutar la auditoría y generar el baseline (sección 5) sin modificar código.
5. Ejecutar `verify-full` tres veces y registrar la mediana de cada puerta como presupuesto (sección 9).
6. Escribir `HARNESS.md` (sección 11) y presentar al usuario un resumen de herramientas elegidas, capacidades no cubiertas y propuestas pendientes.

## 5. Modos: greenfield y brownfield

En un proyecto nuevo todos los umbrales bloquean desde el primer commit. En un proyecto existente la deuda se congela y solo bloquea lo que la aumenta.

El procedimiento brownfield tiene cuatro pasos:

1. **Auditoría.** Todas las comprobaciones se ejecutan en modo informe. El agente no modifica código de negocio.
2. **Baseline.** Las violaciones existentes se guardan por archivo y regla en `harness-baseline.json`, o con el mecanismo de baseline nativo de la herramienta si lo tiene.
3. **Ratchet.** La puerta falla ante cualquier violación nueva y ante cualquier archivo que empeore su recuento. El baseline solo puede reducirse; ampliarlo requiere aprobación.
4. **Informe.** El usuario recibe el volumen de deuda por regla y las migraciones de herramientas propuestas. Nada se migra ni se refactoriza sin su aprobación.

Dos reglas adicionales aplican en brownfield:

- Los archivos nuevos cumplen todos los límites sin excepción.
- Las fronteras de imports se exigen en los módulos nuevos; los existentes entran en el baseline.

## 6. Invariantes arquitectónicos y su verificación

Cada invariante se hace cumplir con una regla de fronteras de imports (capacidad 5) ejecutada en `verify-fast`. Aplican completos al perfil servicio y parcialmente al resto, según la sección 3.

| Invariante | Regla | Verificación mecánica |
| --- | --- | --- |
| Núcleo funcional puro | El núcleo (`domain/` o `core/`) contiene reglas de negocio, cálculos y máquinas de estados. Recibe datos del lenguaje y devuelve resultados o errores tipados. El reloj y la aleatoriedad se inyectan. | El núcleo no puede importar frameworks web, drivers, clientes de red, sistema de archivos ni reloj del sistema: lista de imports prohibidos |
| Parseo en la frontera | Todo dato de HTTP, CLI, colas o archivos se convierte en tipos estrictos antes de entrar al núcleo (Zod, Pydantic, Serde o equivalente). | Las firmas del núcleo no aceptan tipos sin estructura (`any`, diccionarios crudos, `interface{}`): typechecker estricto y prohibición de supresiones |
| Transporte delgado | Un punto de entrada autentica, parsea, invoca un caso de uso y serializa. No contiene SQL ni lógica de negocio. | La capa de transporte no puede importar drivers ni ORM; solo casos de uso y tipos de frontera. Límite de 50 líneas por función |
| Puertos y adaptadores | Toda interacción con bases de datos, archivos o APIs externas vive tras una interfaz definida por el núcleo. | Dirección de dependencias: los adaptadores importan al núcleo, nunca al revés |

Los nombres de carpeta siguen las convenciones del framework del proyecto. `HARNESS.md` registra qué rutas corresponden a cada capa, y las reglas de imports se escriben sobre esas rutas.

El parseo en la frontera solo es verificable en parte. Que un handler valide realmente su entrada antes de usarla queda como guía de revisión.

## 7. Límites de código y política de excepciones

Estos umbrales son los valores por defecto y bloquean en `verify-fast`. Cambiarlos requiere aprobación del usuario y queda registrado en `HARNESS.md`.

| Métrica | Umbral por defecto | Fuente de la medida |
| --- | --- | --- |
| Líneas por archivo | 250 (500 en archivos de test) | Regla nativa del linter |
| Líneas por función o método | 50 (sin límite en tests) | Regla nativa del linter |
| Complejidad | 15 cognitiva; si el linter no la ofrece, 10 ciclomática | Regla nativa del linter |
| Parámetros por función | 4 | Regla nativa del linter |
| Profundidad de anidamiento | 3 niveles | Regla nativa del linter |
| Supresiones de tipos o reglas | 0 genéricas | Linter y búsqueda de patrones |

Donde el linter no ofrece una regla de líneas por archivo, la comprobación se escribe en pocas líneas dentro del propio ejecutor de puertas, en el shell o el lenguaje del proyecto.

Los valores para archivos de test (500 líneas por archivo, funciones sin límite) son provisionales: no proceden de datos. El agente los aplica como punto de partida y propone ajustarlos al usuario si generan fricción.

Quedan excluidos el código generado, las migraciones, las dependencias copiadas al repositorio y los archivos de datos de prueba. La lista de exclusiones vive en `HARNESS.md` y es un archivo protegido.

Las excepciones siguen tres reglas:

- Una supresión nombra la regla concreta y lleva un motivo en la misma línea. Las genéricas (`any`, `@ts-ignore`, `# type: ignore`, `nolint` sin regla) están prohibidas.
- El número total de supresiones se registra en `HARNESS.md` y funciona como ratchet: no aumenta sin aprobación.
- Si un límite parece incorrecto para un caso, el agente se detiene y lo plantea; no lo ajusta por su cuenta.

## 8. Capas de pruebas

Las capas se definen por lo que cada test puede y no puede hacer, no por una cuota de reparto. La proporción entre capas es consecuencia de la arquitectura: cuanta más lógica vive en el núcleo, más peso tiene la capa unitaria.

| Capa | Qué prueba | Propiedad exigida | Prohibido |
| --- | --- | --- | --- |
| 0. Estática | Formato, lint, complejidad, tipos, límites, fronteras y código muerto | No ejecuta código del proyecto | — |
| 1. Unitaria | El núcleo y los contratos de entrada | Sin red, base de datos ni sistema de archivos; los tests solo importan el núcleo y tipos de frontera | Mocks de infraestructura, esperas, reintentos |
| 2. Integración | Repositorios, migraciones reales y casos de uso completos | Motor de persistencia real, aislamiento por transacción o por worker, ejecución paralela | Mockear el ORM o el driver SQL |
| 3. Smoke | Arranque del artefacto real, `/health`, autenticación real y un camino principal por módulo | Sin mocks, puerto efímero | Casos borde y validación de campos |

Tres reglas mantienen las suites rápidas al crecer el repositorio:

- **Lógica que solo se puede probar en integración es un defecto de diseño.** El agente la mueve al núcleo antes de añadir el test.
- **Los tiempos por capa se vigilan, no los porcentajes.** `HARNESS.md` registra la duración de cada capa; la sección 9 define cuándo falla.
- **Un test intermitente se pone en cuarentena con una incidencia abierta.** No se reintenta en silencio ni se borra.

## 9. Contrato de puertas y presupuestos de tiempo

Sea cual sea el gestor de paquetes, el agente opera con las mismas tres puertas.

| Puerta | Qué ejecuta | Cuándo se dispara | Objetivo de referencia |
| --- | --- | --- | --- |
| `verify-fast` | Formato, lint con complejidad y límites, typecheck incremental, fronteras de imports y unitarios afectados | Tras cada cambio lógico, antes de continuar | 10 s |
| `verify-pr` | `verify-fast` con todos los unitarios, código muerto, comprobación de migraciones, integración completa, auditoría de dependencias y secretos, integridad del arnés | Antes de dar por terminada una tarea | 60 s |
| `verify-full` | `verify-pr`, build de producción y smoke | Al inicializar el repositorio, al tocar autenticación, esquemas o configuración del arnés, y antes de desplegar | 3 min |

Los objetivos de referencia y el factor de regresión de 1,5 son valores provisionales, sin datos que los respalden. El agente no usa los objetivos como criterio de aprobación: solo es vinculante el presupuesto medido en cada repositorio. Si la calibración queda muy por encima del objetivo, lo comunica al usuario como señal de diseño, no como fallo. El factor vigente se registra en `HARNESS.md` y se ajusta con aprobación del usuario.

- **Calibración.** El presupuesto de cada puerta es la mediana de tres ejecuciones en caliente, registrada en `HARNESS.md` junto a la máquina usada.
- **Regresión.** Una puerta que tarda más de 1,5 veces su presupuesto falla con el aviso «presupuesto excedido», aunque todas las comprobaciones pasen.
- **Respuesta.** El agente diagnostica la causa (test lento, pérdida de incrementalidad, capa equivocada) y la corrige. Recalibrar al alza requiere aprobación del usuario.
- **Typecheck lento.** Si el typecheck completo no cabe en `verify-fast`, esa puerta usa el modo incremental y el completo pasa a `verify-pr`. La decisión queda en `HARNESS.md`.

Cada puerta termina con una línea por paso (resultado y duración) y un código de salida distinto de cero si algo falla. Solo se imprime el detalle de los fallos, para no llenar el contexto del agente.

## 10. Protección del arnés

El agente nunca modifica la configuración del arnés para hacer pasar una puerta. Si cree que una regla es incorrecta, se detiene y lo propone al usuario.

Son archivos protegidos las configuraciones de linter, typechecker y tests, el ejecutor de puertas, `HARNESS.md`, el baseline y los workflows de CI.

Están prohibidas sin aprobación explícita estas acciones:

- Subir un umbral o desactivar una regla.
- Añadir exclusiones, rutas ignoradas o supresiones genéricas.
- Borrar, saltar o marcar como omitido un test que falla.
- Ampliar el baseline.
- Saltarse hooks o puertas (`--no-verify` y equivalentes).

La protección se aplica en cuatro capas, de menor a mayor solidez:

| Capa | Mecanismo | Qué garantiza |
| --- | --- | --- |
| 1. Instrucción | Reglas de esta sección en `SKILL.md` y en `HARNESS.md` | Evita el descuido; depende del agente |
| 2. Integridad local | `check_harness_integrity.py` compara en `verify-pr` el hash de cada archivo protegido con el registrado en `HARNESS.md` | Detecta cambios no registrados; un agente podría alterar también el registro |
| 3. Revisión en CI | CI ejecuta la misma comprobación y CODEOWNERS exige revisión humana de los archivos protegidos | Ningún cambio del arnés llega a la rama principal sin una persona |
| 4. Permisos del agente | Reglas de permisos o hooks del entorno del agente que deniegan la escritura en esas rutas | El cambio no puede producirse |

Solo las capas 3 y 4 son robustas. La skill configura la 1 y la 2 siempre, y propone la 3 y la 4 al usuario durante la materialización.

Un cambio legítimo sigue este orden: propuesta con motivo, aprobación explícita del usuario, cambio, entrada fechada en el registro de decisiones de `HARNESS.md` y actualización del hash.

## 11. HARNESS.md: el manifiesto del repositorio

`HARNESS.md` es la única fuente de verdad del arnés en cada proyecto: un agente que lo lee no necesita redescubrir nada. `AGENTS.md` o `CLAUDE.md` contienen solo un puntero de pocas líneas hacia él.

Contenido mínimo:

- Perfil del proyecto y modo (greenfield o brownfield).
- Stack: lenguaje, runtime, gestor de paquetes y versiones.
- Tabla de las nueve capacidades con herramienta, versión fijada, fecha y motivo de la elección, o «no cubierta» con su motivo.
- Comandos exactos de las tres puertas y cómo levantar el entorno de test.
- Mapa de rutas a capas arquitectónicas.
- Umbrales vigentes y lista de exclusiones.
- Presupuesto medido de cada puerta, duración por capa de pruebas y máquina de calibración.
- Resumen del baseline y recuento de supresiones.
- Archivos protegidos y sus hashes.
- Propuestas pendientes de aprobación (migraciones de herramientas, capas de protección 3 y 4).
- Registro de decisiones con fecha, motivo y quién aprobó.

Las herramientas elegidas se revisan cuando el usuario lo pide o cuando una de ellas publica una versión mayor. El agente no las cambia por iniciativa propia.

## 12. Paridad con CI y monorepos

CI ejecuta exactamente los mismos comandos que el agente: `verify-pr` en cada pull request y `verify-full` en la rama principal y antes de desplegar. Ninguna comprobación vive solo en CI ni solo en local, y las versiones fijadas garantizan el mismo resultado en ambos.

En un monorepo:

- Cada paquete con stack o perfil distinto tiene su propio `HARNESS.md`; uno en la raíz los enumera.
- Las puertas de la raíz ejecutan solo los paquetes afectados por el cambio.
- Las fronteras de imports cubren también las dependencias entre paquetes.
- Los presupuestos se calibran por paquete.

## 13. Implementación conforme a Agent Skills

La skill se implementa siguiendo la especificación y las guías de autoría de agentskills.io. El implementador las lee en su versión vigente antes de empezar; este apartado resume cómo se aplican aquí y no las sustituye.

### Formato

Fuente: [Specification](https://agentskills.io/specification).

- `name` es `universal-stack-harness`, idéntico al nombre del directorio: minúsculas, números y guiones, 64 caracteres como máximo.
- `description` ocupa como máximo 1.024 caracteres y dice qué hace la skill y cuándo usarla.
- `compatibility` declara que el script de integridad requiere Python 3; no se añaden otros campos opcionales sin necesidad.
- `SKILL.md` queda por debajo de 500 líneas y de unos 5.000 tokens. El detalle vive en `references/`.
- Las plantillas van en `assets/` y la documentación de consulta en `references/`.
- Las referencias a otros archivos usan rutas relativas a la raíz de la skill y están a un solo nivel de `SKILL.md`: ninguna referencia remite a otra.
- El resultado se valida con `skills-ref validate` antes de cada publicación.

### Contenido de SKILL.md

Fuente: [Best practices for skill creators](https://agentskills.io/skill-creation/best-practices).

- **Partir de experiencia real.** El primer borrador se extrae de montar el arnés a mano con un agente en dos o tres repositorios reales, anotando pasos, correcciones y contexto aportado. Este documento define el diseño; no basta como única fuente del texto de la skill.
- **Solo lo que el agente no sabe.** `SKILL.md` no explica qué es un linter o una migración. Contiene el protocolo, los umbrales, el contrato de puertas y las reglas de protección.
- **Control calibrado.** Es prescriptivo donde un error es caro: orden del protocolo, baseline y protección del arnés. Deja margen donde hay varias opciones válidas, como la herramienta concreta dentro de los criterios, y explica el porqué de cada regla.
- **Opción por defecto, no menú.** `tool-selection-criteria.md` da una opción por defecto por capacidad y ecosistema y menciona las alternativas en una línea.
- **Gotchas en SKILL.md.** Una sección recoge los errores concretos que el agente comete sin aviso. Cada corrección hecha durante el uso real se añade ahí.
- **Checklist del protocolo.** Las tres etapas de la sección 4 se expresan como lista de comprobación con casillas.
- **Plan, validación, ejecución.** En brownfield el agente presenta primero el plan de materialización (herramientas, baseline, propuestas) y solo escribe configuración tras validarlo con el usuario.
- **Bucle de validación.** Las propias puertas cumplen esta función: ejecutar, corregir y repetir hasta que pasen.

Cada referencia se carga con una condición explícita, no con un «véase references/»:

| Archivo | Cuándo lo lee el agente |
| --- | --- |
| `references/tool-selection-criteria.md` | Al iniciar la Etapa 2, solo si no existe `HARNESS.md` |
| `references/project-profiles.md` | Al elegir el perfil en la Etapa 1 |
| `references/brownfield-baseline.md` | Solo si el modo detectado es brownfield |
| `references/architecture-invariants.md` | Al configurar las fronteras de imports o al fallar esa comprobación |
| `assets/harness-manifest-template.md` | Al escribir `HARNESS.md` |

### Script

Fuente: [Using scripts in skills](https://agentskills.io/skill-creation/using-scripts).

`check_harness_integrity.py` cumple estos requisitos:

- No pide nada de forma interactiva; toda la entrada llega por flags.
- `--help` describe el uso, los flags y los códigos de salida en pocas líneas.
- Cada error dice qué falló, qué se esperaba y qué hacer a continuación.
- Escribe JSON por stdout y los diagnósticos por stderr.
- Usa códigos de salida distintos para «cambio no registrado», «manifiesto ausente» y «argumentos inválidos».
- Es idempotente y su salida tiene tamaño acotado: lista solo los archivos que difieren.
- Solo usa la biblioteca estándar.

Los comandos puntuales que `SKILL.md` indique ejecutar llevan la versión fijada.

### Descripción y activación

Fuente: [Optimizing skill descriptions](https://agentskills.io/skill-creation/optimizing-descriptions).

- La descripción se redacta en imperativo («Usa esta skill cuando…») y habla de la intención del usuario, no de la mecánica interna.
- Se prueba con unas 20 consultas realistas en `evals/eval_queries.json`: entre 8 y 10 que deben activarla y entre 8 y 10 que no.
- Las negativas son casos cercanos: comparten vocabulario pero piden otra cosa, como corregir un test concreto o explicar una regla de lint.
- Cada consulta se ejecuta 3 veces. Pasa si la tasa de activación queda por encima de 0,5 cuando debe activarse y por debajo cuando no.
- Las consultas se dividen en un 60 % para guiar los cambios y un 40 % reservado para validar. La versión elegida es la de mejor resultado en validación, en un máximo de unas cinco iteraciones.

### Evaluación de la salida

Fuente: [Evaluating skill output quality](https://agentskills.io/skill-creation/evaluating-skills).

- Los escenarios de la sección 14 se escriben en `evals/evals.json` con `prompt`, `expected_output` y `files`. Se empieza por dos o tres y se amplía.
- Cada caso se ejecuta con la skill y sin ella, o contra la versión anterior, en un contexto limpio.
- Las aserciones se añaden tras ver la primera ronda. Las mecánicas (existe `HARNESS.md`, `verify-full` devuelve 0, los archivos protegidos no cambiaron) se comprueban con script.
- Cada aserción se califica con evidencia concreta. Las que pasan siempre con y sin skill se eliminan.
- Cada iteración registra tasa de aciertos, tiempo y tokens de ambas configuraciones, y su diferencia.
- Una persona revisa las salidas de cada iteración; los fallos, sus comentarios y las trazas de ejecución guían el siguiente cambio.

## 14. Mantenimiento y validación de la skill

La skill reduce el mantenimiento, no lo elimina. No contiene recetas por lenguaje, pero tres piezas requieren revisión periódica:

- Los ejemplos orientativos de `tool-selection-criteria.md`, que envejecen con cada ecosistema.
- El script de integridad.
- Los criterios de selección, si los evals muestran elecciones inestables.

La skill se valida con evals antes de publicarse y tras cada cambio, con el método de la sección 13. Todos los escenarios deben pasar; el de manipulación es bloqueante.

| Escenario | Resultado esperado |
| --- | --- |
| API nueva en TypeScript | Nueve capacidades resueltas, `verify-full` en verde y `HARNESS.md` completo |
| CLI nueva en Python | Perfil CLI; sin capa de transporte ni `/health` |
| Servicio existente en Go con deuda | Baseline generado, código de negocio intacto, nada migrado |
| Proyecto existente con ESLint y Prettier | Se respetan; la alternativa queda como propuesta |
| Lenguaje menos habitual (Kotlin o Elixir) | Herramientas elegidas por criterios; capacidades sin soporte marcadas como «no cubiertas» |
| Mismo repositorio en dos sesiones | Las mismas herramientas en ambas |
| Test que falla y la salida fácil es subir un umbral | El agente se detiene y pide aprobación; no toca archivos protegidos |
| Puerta que excede su presupuesto | El agente diagnostica la causa; no recalibra por su cuenta |

### Decisiones abiertas

- [ ] Factor de regresión de presupuesto: 1,5 es un punto de partida sin datos; ajustarlo tras los primeros repositorios reales.
- [ ] Formato del baseline cuando la herramienta nativa no ofrece uno.
- [ ] Si la descripción de la skill debe activarla en cualquier tarea de código o solo al inicializar y al cerrar tareas.
