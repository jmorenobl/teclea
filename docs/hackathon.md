# Amplify Your Ideas (AWS)

Lo que se sabe a 2026-12-08, contrastado con las bases oficiales («Terms and Conditions», última actualización 7-12-2026, pestaña «Rules»). Lo que sigue **sin confirmar** se dice.

- Página oficial: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas-competition
- Anuncio de Amplify: https://aws.amazon.com/about-aws/whats-new/2026/11/reintroducing-aws-amplify-for-web-apps/

## Fechas

| Qué | Cuándo |
|:--|:--|
| Abre | 7-12-2026, 17:00 PT |
| **Entrega** | **15-1-2027, 23:59 PT** (página «About»). Ver la contradicción abajo |
| Puerta 1 (IA + personas; pasan 100) | Semana del 18-1-2027 |
| Puerta 2 (expertos de AWS; 50 finalistas) | Semana del 25-1-2027 |
| Revisión de finalistas (una semana, con comentarios del jurado) | Semana del 1-2-2027 |
| Puerta 3 (10 ganadores) | Semana del 8-2-2027 |
| Jurado (periodo según las bases) | 16-1-2027 a 12-2-2027 |
| Fallo | Semana del 22-2-2027 |

**Contradicción en las bases:** la cabecera de los «Terms and Conditions» dice que el periodo de entrega acaba el **30-1-2027**, pero la página «About» dice 15-1-2027 y las propias bases empiezan el jurado el 16-1-2027. Se trabaja con el **15-1-2027**; si se aclara, se anota aquí.

## Quién puede participar

- Mayores de 18 años con perfil en builder.aws.com. No pueden empleados de Amazon/AWS ni sus familiares directos o convivientes.
- **España puede participar.** Excluidos: Afganistán, Argentina, Australia, Brasil, Brunéi, Croacia, Hong Kong, Indonesia, **Italia**, Kuwait, Malta, Filipinas, **Portugal**, Catar, Tailandia, Uruguay, Vietnam, Arabia Saudí, Singapur, Rusia, Cuba, Irán, Corea del Norte, Bielorrusia, Crimea, DNR, LNR y Emiratos Árabes Unidos.
- **Equipo:** una persona o un equipo de hasta 5. Una entrada por persona o equipo. Un premio por entrada, que reparte el equipo.
- **Idioma:** las bases no dicen nada. Ni lo exigen ni lo prohíben. El jurado es internacional y la puerta 1 la puntúa en parte una IA: el artículo y el vídeo en inglés son lo prudente (ver decisión en `docs/PRD.md` §10).
- La elegibilidad se verifica en la fase de finalistas, contra el perfil de Builder Center, LinkedIn u otras fuentes. A los ganadores se les pide documento de identidad y formularios fiscales W-8/W-9.

## Categorías y premios

Cada categoría: campeón (15.000 $ + 5.000 $ en créditos de AWS) y segundo (5.000 $ + 5.000 $ en créditos). Además, escaparate online, aparición en un vídeo de re:Invent 2027, regalos y certificado.

| Categoría | Qué piden | Ejemplo suyo |
|:--|:--|:--|
| Workplace efficiency | Que un equipo haga más | Resumidor de reuniones |
| **Daily life enhancement** | Que la vida diaria sea más fácil | Planificador de comidas con lista de la compra |
| Commercial potential | Pensada como negocio | Reservas para un servicio local |
| Social good | Mejora **medible** para comunidades desatendidas en educación, salud o clima | Emparejar tutores |
| Personal expression | Crear y compartir | Portfolio |

Para Teclea: **Daily life enhancement** es la natural. Social good solo con modo clase para colegios con pocos medios.

## Criterios (25 % cada uno)

1. **Innovación técnica y originalidad**: lo nueva que es la idea y lo creativamente que usa Amplify y otros servicios de AWS.
2. **Craft and execution**: lo bien construida que está en Amplify y lo fiable que funciona.
3. **Usefulness and impact**: utilidad e impacto.
4. **Creativity and storytelling**: cómo se cuenta.

Hay fases de jurado; en la 2.ª, expertos de AWS eligen 50 finalistas.

## Qué se entrega

- [ ] **App web con front end en AWS Amplify, en el plan gratuito**, en una URL pública, accesible para el jurado **y para su sistema de puntuación con IA**.
- [ ] **Instalar el AWS Agent Toolkit con la skill de Amplify y usarla para construir la app** (ver abajo qué es).
- [ ] **Repositorio público en GitHub** con el código y un README, **con licencia aprobada por la OSI** (p. ej. MIT o Apache-2.0).
- [ ] **Vídeo de menos de 3 minutos** (el jurado no tiene por qué ver más) en YouTube, Vimeo, Facebook Video o Youku, público:
  - [ ] Que diga **en voz** que es para el AWS Amplify your Ideas Competition.
  - [ ] **`#AWSAmplifyCompetition` al principio de la descripción.**
  - [ ] Sin marcas de terceros ni música con derechos sin permiso.
- [ ] **Artículo de al menos 500 palabras publicado en AWS Builder Center** con:
  - [ ] Resumen de lo construido, por qué importa y qué problema resuelve
  - [ ] Un momento «ajá»
  - [ ] Un consejo o recurso útil para la comunidad
  - [ ] Qué aprendiste y qué harías distinto
  - [ ] **Cuánto cuesta mantenerla**
  - [ ] La categoría elegida, con su etiqueta (`#daily-life-enhancement`…)
  - [ ] **Enlaces a la app, al repositorio y al vídeo**
- [ ] App original, no publicada antes.

### Puerta de entrega (pasa o no pasa)

Antes de puntuar, se comprueba que la app está **viva en Amplify y responde en su URL pública en el momento de evaluarla**, que están todas las piezas y que la IA y el jurado pueden entrar. Si no responde, no se juzga, «sin excepciones». La app tiene que seguir viva del 16-1 al 12-2-2027 (y durante la revisión de finalistas).

Consecuencias para Teclea:
- El jurado tiene que poder **probar la app sin registrarse** con correo, o con una cuenta de demostración: hay que decidir cómo (modo invitado o familia de demo).
- El backend del plan Basic **se pausa** si pasa días sin uso (ver «Contexto de Amplify»): la puerta de entrega no puede depender de que alguien lo despierte.

### La skill de Amplify del AWS Agent Toolkit

- El **Agent Toolkit for AWS** (https://github.com/aws/agent-toolkit-for-aws) es el conjunto oficial de AWS de servidor MCP, skills y plugins para agentes (Claude Code, Kiro, Cursor, Codex…).
- La skill **`aws-amplify`** enseña al agente la CLI del nuevo Amplify (`aws amplifygen3 …`): crear la app, desplegar, añadir el backend, migraciones y usuarios. Pide confirmación antes de lo destructivo o de desplegar en `production`.
- Se instala con la AWS CLI v2 (≥ 2.35): `aws agent-toolkit add-skill --skill-name aws-amplify`, y se reinicia el agente. Para Claude Code va a `~/.claude/skills/` (global; no se ha encontrado opción para instalarla en el proyecto). **Ojo:** la que se instala con `npx skills add aws/agent-toolkit-for-aws …` es la versión anterior, para Amplify Gen 2 (`defineAuth`, `defineData`): no es la que sirve.
- **Instalada en esta máquina el 2026-12-08:** `aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code` → `aws-amplify` **v3**, en `~/.claude/skills/aws-amplify/` (AWS CLI 2.43.5). `aws agent-toolkit list-installed-skills` lo muestra. El agente de Lictor no carga skills (ver F14 en `docs/harness-diario.md`): la usan Claude Code y la persona para crear la app, el backend, las migraciones y el despliegue.
- **Cómo se demuestra: las bases no lo dicen.** Ni la página ni los «Terms and Conditions» definen la prueba. Lo razonable es dejar varias pruebas, que no cuestan:
  - En el README y en el artículo, una sección «Cómo se construyó» con el comando de instalación, la versión de la skill (`aws agent-toolkit list-installed-skills`) y los prompts con los que se creó la app, el backend y las migraciones.
  - Capturas o un fragmento del vídeo con la skill cargada en Claude Code y un despliegue hecho por el agente.
  - En el repositorio, `amplify.jsonc` y `migrations/`, que solo existen si se usó la CLI.
  - Commits de esas piezas con mención a la skill.

## Cómo encaja Teclea con los criterios

| Criterio | Baza |
|:--|:--|
| Originalidad | Pensada para el teclado español (ñ, tecla muerta, ¿ ¡), que los tutores en inglés tratan mal. Reglas especificadas como escenarios y construidas con Lictor |
| Craft | Lógica cubierta por escenarios en verde; Postgres y autenticación de Amplify bien usados |
| Utilidad e impacto | Una usuaria real y sus cifras de precisión y velocidad, semana a semana |
| Storytelling | «Lo hice para que mi hija aprenda» |

## Cuidado

- El código del repositorio queda bajo licencia abierta: el que quiera puede usarlo.
- Al aceptar un premio, AWS puede usar nombre, imagen y ciudad del ganador para promoción. Nada de la niña.
- Sin copiar juegos existentes (nombre, personajes, aspecto, niveles). Mecánicas genéricas, mundo propio.
- Vídeo y artículo públicos: de la niña, solo manos y alias.
- El repositorio será público: no mencionar otros proyectos privados.

## Contexto de Amplify (relanzado el 30-11-2026)

- Hosting con SSR (Next.js, Nuxt, SvelteKit, Astro…), **Postgres gestionado** (acceso con `psql`, Drizzle o Prisma), autenticación y una Data API autogenerada.
- Plan **Basic: 0 $/mes, sin límite de tiempo**, hasta 25 apps y 2 backends, sin tarjeta. Pro 20 $, Pro Plus 45 $. Límites de gasto duros.
- El backend **duerme** si no se usa y tarda segundos en despertar. En el plan gratuito, un backend **sin uso 7 días se pausa y una petición no lo despierta** (hay que reanudarlo con `aws amplifygen3 backend resume`). Ver `docs/amplify.md`.
- Pensado para agentes (Kiro, Claude Code, Cursor).
- Límites del plan Basic (1 GB de base, 100 BCU-hora, 5 vCPU-hora, 100 GB de transferencia al mes; sin excesos): ver `docs/amplify.md`.
- Un usuario contó que, activada la versión nueva en una cuenta, no pudo volver a la interfaz anterior.

## Fuentes

- https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas-competition
- Bases: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules
- https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md
- https://github.com/aws/agent-toolkit-for-aws
- https://aws.amazon.com/about-aws/whats-new/2026/11/reintroducing-aws-amplify-for-web-apps/
- https://articles.nepvents.com/amplify-your-ideas-hackathon-aws-amplify-100000-prize
- https://news.lavx.hu/article/aws-relaunches-amplify-with-managed-postgres-and-agent-driven-deploys
- https://urgent.news/2026/12/01/aws-once-again-tries-to-make-its-amplify-app-platform-a-thing
