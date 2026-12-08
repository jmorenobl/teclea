# Prompt para la primera sesión

Pegar en una sesión de Claude Code abierta en `~/code/teclea`:

---

Vamos a construir Teclea, una web para que mi hija de 9 años aprenda mecanografía en el teclado español jugando, y a presentarla al concurso Amplify Your Ideas de AWS (entrega el 15 de enero de 2027). Lee primero `AGENTS.md`, `docs/PRD.md` y `docs/hackathon.md`.

En esta sesión quiero dejar el proyecto listo para construir, por este orden, y que me consultes cada decisión antes de tomarla:

1. **Bases del concurso.** Abre la pestaña «Rules» de la página oficial y confirma: que España puede participar, si hay límite de equipo o idioma, y qué es exactamente «la skill de Amplify del AWS Agent Toolkit» y cómo se demuestra que se usó. Actualiza `docs/hackathon.md` con lo que encuentres y quita los «sin confirmar» resueltos.
2. **Amplify.** Busca la documentación del nuevo Amplify (relanzado el 30-11-2026): los límites del plan Basic, qué frameworks soporta mejor, cómo se usan Postgres y la autenticación desde el código y en los tests en local. Propónme un framework con su porqué.
3. **Lictor con TypeScript y el arnés.** Lictor tiene el perfil `generic` pero aún no un ejemplo para Node (ver `~/code/lictor/docs/ideas/bootstrapping-a-project.md`, «What changes with other stacks»). Usa la skill de Lictor para preparar el proyecto: Node LTS, TypeScript estricto, un runner que escriba JUnit, ESLint. Antes, prueba en un test desechable lo difícil: un test que hable con Postgres en local. Después lee `docs/arnes-en-lictor.md` y el diseño del arnés en `docs/fuentes/`, y añade como controles de `lictor.json` lo que falta: fronteras de imports (núcleo puro sin DOM, red ni base de datos; los componentes importan el núcleo, nunca la base), código muerto, auditoría de dependencias y los límites del §7 en el linter. Crea `docs/harness-diario.md` y apunta cada paso, cada corrección, lo que me tuviste que preguntar y el tiempo. Dime qué no ve Lictor con este perfil. Si esto pasa de un par de días, para y lo hablamos: el concurso manda.
4. **Primeros escenarios.** Con la skill de Lictor, redacta conmigo los escenarios de la lógica del juego (módulo puro, sin DOM): precisión, estrellas, desbloqueo de niveles y mundos, tecla muerta, repaso de teclas débiles y rachas (PRD §6). Después, la familia y los perfiles. Aún no lances `lictor run`.

No escribas código de la app antes del run: lo que pida un escenario lo hace Lictor. Las pantallas y el juego van aparte, después.

---
