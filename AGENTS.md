# AGENTS.md

Guía para agentes y personas que trabajan en **Teclea** (nombre provisional).

## Qué es

Una web para que niñas y niños de 8 a 12 años aprendan mecanografía con todos los dedos **en el teclado español** (ñ, tildes con tecla muerta, ¿ ¡), jugando. Un adulto da de alta la familia, crea el perfil de cada niño y sigue su progreso.

Nace para una usuaria real: la hija de la persona, de 9 años, en 4.º de primaria. Y se presenta al concurso **Amplify Your Ideas** de AWS (entrega: **15 de enero de 2027**).

**Repositorio público** cuando se entregue. No se menciona en él ningún otro proyecto privado de la persona.

## Documentos

| Fichero | Qué es |
|:--|:--|
| `docs/PRD.md` | Qué se construye, para quién, con qué reglas y qué queda fuera |
| `docs/hackathon.md` | Lo que se sabe del concurso: bases, categorías, criterios, qué se entrega, fechas |
| `docs/amplify.md` | El nuevo Amplify: límites del plan Basic, pausa del backend, frameworks, Postgres y autenticación desde el código y en local |
| `docs/escenarios-familia.md` | Borrador de los escenarios de familia, panel y demostración: pasan a `features/` en su propio run |
| `docs/prompt-inicio.md` | El prompt para arrancar la primera sesión de trabajo |
| `docs/prompt-orquestador.md` | El prompt del agente que construye el proyecto con Lictor, de los runs al despliegue en `preview` |
| `docs/arnes-en-lictor.md` | Qué del arnés universal ya hace Lictor, qué falta y cómo se prueba aquí |
| `docs/harness-diario.md` | El diario de montar el arnés (se crea al empezar): materia prima para llevarlo a Lictor |
| `docs/fuentes/` | De dónde salió la idea (la conversación con Gemini) y el diseño del arnés universal |

Teclea es también el **banco de pruebas del arnés universal dentro de Lictor**: el primer proyecto en otro stack que Python. El concurso manda: si el arnés se come más de un par de días, se anota lo que falta y se sigue.

## Cómo se construye

- **Con Lictor** para la lógica: los escenarios Gherkin en `features/` son el contrato. No se cambian para que algo pase; si uno no se puede construir como está, se para y se pregunta a la persona.
- **Las pantallas y el juego, aparte.** Lictor no hace pantallas: un escenario en verde no significa que se vea. El teclado en pantalla, las animaciones y el sonido se hacen y se prueban en el navegador.
- **Con el nuevo AWS Amplify** (relanzado el 30-11-2026): hosting, Postgres gestionado y autenticación en el plan gratuito **Basic**. El concurso exige desplegar en ese plan.

## Lo aprendido trabajando con Lictor

- Actualizar Lictor antes de cada run: `uv tool install lictor@latest`. Un run no se reanuda con otra versión.
- No dejar hecho antes del run lo que pide un escenario: si ya pasa, Lictor para (exit 10). Si de verdad ya está hecho, `lictor register <ID>` con el árbol limpio.
- Las dependencias se añaden antes del run: el agente no toca el manifiesto (`package.json`).
- Probar antes del run el flujo difícil con un test desechable (aquí: la autenticación de Amplify y la conexión a Postgres en los tests).
- Los «Dado» no comprueban nada: si preparan datos, sus helpers no hacen `assert`.
- Pasar la suite entera una vez por fase, en segundo plano: Lictor corre las suites por separado y no ve fallos que dependen del orden.
- `lictor report` se lanza desde el worktree del run.
- Ninguna herramienta escribe en `node_modules` durante la verificación: el entorno es compartido y Lictor lo da por manipulado (`L0-entorno`). knip compila `next.config.ts` con jiti, y por eso `verification.env` lleva `JITI_FS_CACHE=false` (F18).
- Las claves ajenas entre tablas de una familia son compuestas con `owner_id`: la RLS oculta, pero no impide guardar filas que apunten a otra familia.
- Una página que sortea (las palabras de la partida) usa una semilla estable por visita: Next la renderiza más de una vez. Y una acción que se llama al acabar la partida no revalida la propia página.
- knip mira `src/**/*.{ts,tsx}`: con solo `*.ts` no ve los componentes.
- Revisar a mano el driver sellado (que compare con los valores del escenario) y la seguridad de las migraciones antes de integrar: el nivel de prueba de `generic` no lo comprueba.

## Convenciones

- Código, identificadores y mensajes de error en inglés; lo que ve el usuario, en español (y en inglés si se decide, ver `docs/PRD.md`).
- TypeScript estricto.
- Commits con Conventional Commits en español.
- Datos de menores: los mínimos. El niño no tiene correo ni contraseña propia; lo da de alta un adulto.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
