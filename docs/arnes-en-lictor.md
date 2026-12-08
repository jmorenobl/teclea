# El arnés universal en Lictor: qué hay y qué falta

Notas de 2026-12-08 para usar Teclea como banco de pruebas. El diseño está en `docs/fuentes/universal-stack-harness — Documento funcional y diseño técnico (v2).md`. La idea de la persona: **que el arnés no sea una skill aparte, sino parte del proceso de Lictor.** Lictor ya cubre buena parte; Teclea (TypeScript, perfil `generic`) es el primer proyecto en otro stack y sirve para medir el resto.

Lo de Lictor sale de su repositorio (`~/code/lictor`, versión instalada 0.30.0): `docs/internals/controls.md`, las ADR 0013, 0014, 0017 y 0020, y la idea en estudio `docs/ideas/bootstrapping-a-project.md`. «No visto» quiere decir que no lo encontré en esa lectura, no que no exista: comprobarlo.

## Qué cubre ya Lictor

| Del arnés | En Lictor |
|:--|:--|
| Perfiles por stack, herramientas resueltas por proyecto | Perfiles `python-uv` y `generic` (ADR-0020); `lictor.json` guarda lo que decide la persona |
| Etapas 1 a 3: detectar, elegir con criterios y versiones actuales, materializar | La idea **«Bootstrapping a project»** (en estudio): una skill que elige con la versión vigente de cada ecosistema y el binario que verifica. Tiene ya la columna «TypeScript with Node (`generic`)» |
| Capacidades 1 a 3 (formato, lint, tipos) | Controles L1–L5 del perfil, con `agent_fix` y `agent_run` |
| Capacidad 2 (complejidad) | Control de complejidad que impide empeorar (ADR-0013) |
| Duplicación (no está en el arnés) | Control de duplicación (ADR-0014) |
| Capacidad 6 (unitarios con selección) | `acceptance.agent_select` estrecha al escenario en el bucle del agente |
| Cobertura y mutación | Controles con `min_score` |
| Puertas `verify-fast` / `verify-pr` / `verify-full` | `stage: attempt` (cada intento) y `stage: check` (`lictor check`); `lictor doctor` antes del run |
| Duración de cada puerta | «Duración de los controles» en `report.md`: mediana, p95 y la más lenta (S14). **Mide; no falla** |
| §10, el agente no relaja su arnés | `paths.protected`, el driver sellado, `L0-rutas`, `L0-supresiones`, `L0-estado`, `IntegritySnapshot`. Más sólido que los hashes del §10 capa 2: lo comprueba Lictor, fuera del agente |
| §7, supresiones genéricas prohibidas | `L0-supresiones` y `banned_patterns` |
| API pública | Control de API frente a una base (ADR-0017), solo en Python |
| `HARNESS.md` | Repartido entre `lictor.json` (`conventions`, `hints`, `blind_spots`) y `report.md` |

## Qué falta (o no he visto)

| Del arnés | Nota |
|:--|:--|
| Capacidad 5, fronteras de imports (núcleo puro, puertos y adaptadores) | No visto como control. Con `generic`, un control de dependency-cruiser o similar declarado en `lictor.json` |
| Capacidad 4, código muerto | No visto. Knip como control `measure` |
| Capacidad 7, integración con Postgres real y aislada | Depende del proyecto; en Teclea, la base de Amplify en local |
| Capacidad 9, dependencias y secretos | Lictor tiene `secrets` en su propio `lictor.json`; no visto en los perfiles |
| §7, límites de líneas, parámetros, anidamiento | Reglas del linter dentro del control de lint |
| §5, brownfield: baseline por fichero y regla, y ratchet | No visto en general (sí «no empeorar» en complejidad y duplicación, y `api.accepted`) |
| §9, presupuesto que **falla** al pasarse 1,5× | Lictor mide las duraciones pero no falla por ellas |
| `HARNESS.md` como documento único | Decidir si hace falta o si basta `lictor.json` + `report.md` |
| Perfil frontend | El arnés no lo tiene. Teclea lo necesita: componentes que importan el núcleo y nunca la base |
| `node_modules` en la copia del agente | Hueco conocido de `generic`: el agente trabaja a ciegas con dependencias y no puede correr sus comprobaciones |

## Cómo se prueba con Teclea

1. Preparar Teclea con la skill de Lictor y el perfil `generic`, siguiendo «Bootstrapping a project», columna TypeScript.
2. Añadir en `lictor.json`, como controles, las capacidades que faltan (fronteras de imports, código muerto, auditoría) y los límites del §7 en el linter.
3. Llevar un **diario** (`docs/harness-diario.md`): cada paso, cada corrección, lo que hubo que explicar al agente y el tiempo que llevó. Es la «experiencia real» que pide el §13 del diseño y la evidencia (como E1–E6 de «Bootstrapping a project») para una ADR en Lictor.
4. Al acabar el concurso: proponer en Lictor qué parte del arnés entra en el binario (lo determinista: controles, presupuestos que fallan, ratchet) y cuál en la skill de bootstrap (elegir herramientas).

Límite: el concurso manda. Si el arnés pasa de un par de días, se anota en el diario lo que falta y se sigue con el juego.
