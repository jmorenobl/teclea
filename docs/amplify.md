# El nuevo AWS Amplify (Gen 3) para Teclea

Lo que dice la documentación oficial a 2026-12-08. Enlaces al final.

## Qué es

Amplify relanzado el 30-11-2026 («Gen 3» en la documentación): hosting con SSR, un backend con **PostgreSQL 17**, autenticación (**Better Auth** gestionado) y una **Data API compatible con PostgREST**, en un solo plan. Se maneja con la AWS CLI v2: `aws amplifygen3 …`. La configuración va en `amplify.jsonc` (se sube al repositorio) y las tablas, en `migrations/*.sql` (también).

No tiene nada que ver con Amplify Gen 2 (`defineAuth`, `defineData`, AppSync, DynamoDB): la documentación y las skills de Gen 2 que circulan no sirven.

## Plan Basic (0 $/mes)

| Recurso | Límite |
|:--|:--|
| Apps / entornos por app | 25 / 2 (`preview` y `production`) |
| Backends / ramas de backend a la vez | 2 / 10 |
| Cómputo de la web (incluye builds) | 5 vCPU-hora y 400 GB-hora al mes |
| Cómputo del backend | 100 BCU-hora al mes por backend; la base escala hasta 1 BCU |
| Almacenamiento de la base | 1 GB-mes por backend |
| Peticiones CDN / transferencia | 1 millón / 100 GB al mes |
| Copias a un punto en el tiempo | No |
| Excesos | No existen: Amplify no cobra nunca en Basic. Lo que se agota **se para hasta el mes siguiente** (las páginas estáticas en caché siguen sirviéndose; el SSR y la base devuelven errores) |

Usuarios de autenticación (MAU) e invocaciones: la página de precios no da límite.

### Sueño y pausa del backend

- **Sueño:** sin tráfico 5 minutos, el backend duerme; la siguiente petición lo despierta «en segundos». No consume.
- **Pausa (solo plan gratuito):** si **ninguna rama** del backend se usa en **7 días**, o si se agotan las BCU-hora del mes, o si una rama llega al límite de almacenamiento. Una petición **no** lo despierta; se reanuda con `aws amplifygen3 backend resume --app <app>`.
- **Riesgo para el concurso:** la app tiene que responder del 16-1 al 12-2-2027 (puerta de entrega, sin excepciones). Hace falta **una petición programada cada 2–3 días** (p. ej. GitHub Actions) que toque el backend, y vigilar las BCU-hora consumidas (`aws amplifygen3 app get`). Puede ser la misma tarea que reinicia la familia de demostración.

## Frameworks

- Con adaptador SSR: **Next.js** (≥ 15.5.15; recomendado ≥ 16.2), **Nuxt 4**, **Astro** (≥ 5; ISR con 7), **SvelteKit** (2 y 3).
- Sin SSR (solo estático): Vite, React Router, Vue, Angular, SolidStart, TanStack Start… se detectan solos.
- El servidor corre en **Node.js 24**. Todo el SSR va en una sola función. No hay edge runtime en las rutas.
- Lo que Amplify soporta por framework:

| | Next.js | Nuxt | Astro | SvelteKit |
|:--|:-:|:-:|:-:|:-:|
| SSR, streaming, SSG | Sí | Sí | Sí | Sí |
| ISR / revalidación | Sí | ISR | Astro 7 | No |
| Middleware | Sí (función aparte) | En el servidor | Sí | — |
| Optimizar imágenes | Sí | Sí | Sí | No |
| Redirecciones y cabeceras de la config | Sí | Sí | Parcial | No |
| **i18n y rutas por idioma** | **Sí** | **Sí** | **Sí** | **No** |

- La documentación de sesiones en servidor (`createServerAuth`, cookies, `proxy.ts`) está escrita con ejemplos de **Next.js**.

## Base de datos y autenticación desde el código

- **Cliente:** `@aws-amplifygen3/backend-client-js` (Node ≥ 22.12). `createClient(url, publishableKey)`; en servidor, `createClientFromEnv()` lee `AMPLIFY_BACKEND_URL` y `AMPLIFY_BACKEND_PUBLISHABLE_KEY`. Datos con estilo PostgREST: `backend.from('profiles').select('*')`, `rpc(...)`. Respuestas `{ data, error }`.
- **Tipos:** `aws amplifygen3 local gen-types --output-file src/db.types.ts` y `createClient<Database>(…)`.
- **Autenticación:** correo y contraseña por defecto (con verificación por correo), social, passkeys, sin contraseña. **No hay inicio de sesión anónimo** (el SDK lanza `AuthPluginNotEnabledError`). Ajustes en el bloque `backend.auth` de `amplify.jsonc`.
- **En servidor:** `createServerAuth` de `@aws-amplifygen3/auth-js/server`, con la sesión en cookie (`sessionStore: 'cookie'`). La autorización se comprueba donde se leen los datos, no en el middleware.
- **Autorización:** cada petición de la Data API corre en Postgres **como el usuario** que ha iniciado sesión (roles `anon` y `authenticated`); las reglas son *grants* y políticas **RLS** escritas en las migraciones. El código de servidor con credenciales de AWS (IAM) actúa como `service_role` y ve todo.
- **Conexión directa:** psql, Drizzle o Prisma con la URL de `amplify_admin`, que **se salta RLS**. Sirve para migraciones y administración, no para comprobar permisos.
- **Para Teclea:** el adulto es el único usuario de autenticación. Los perfiles de los niños son filas con `family_id`/`owner_id` del adulto, protegidas por RLS. Encaja sin trucos.

## En local y en los tests

- `aws amplifygen3 local init --type fullstack` (o `local backend add`) y `aws amplifygen3 local run`: Postgres, autenticación y Data API en **Docker** (o Finch), más una consola local y **Mailpit** para los correos de verificación. **No necesita cuenta ni credenciales de AWS.**
- La clave pública local es siempre `hpk_v1.local`. La URL sale de `aws amplifygen3 local status --output text --query data.endpoint` (también en `amplify.local.json`).
- Usuarios de prueba: `aws amplifygen3 local backend user create --email … ` (contraseña por la entrada estándar); se borran con `user delete`.
- Reiniciar: `aws amplifygen3 local reset --yes [--seed]` borra el esquema `public`, los usuarios y los correos, y vuelve a aplicar las migraciones.
- **Comprobar RLS solo se puede por la Data API**, como el dueño, como otro usuario y sin sesión. Por SQL directo (`amplify_admin`) no.
- `aws amplifygen3 local db lint --level error --fail-on error` detecta tablas sin RLS; vale para CI.
- Diferencias con el desplegado: faltan algunas extensiones (plv8, postgis) y el orden de texto es `C.UTF-8`.

## Lo que falta en esta máquina

- **AWS CLI v2** (≥ 2.35 para `agent-toolkit`; la última para `amplifygen3`). No está instalada.
- Node local: 26. Amplify corre en **24** y el SDK pide ≥ 22.12.
- Docker: está (29.10).

## Fuentes

- https://aws.amazon.com/amplify/pricing/
- https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.md
- https://docs.aws.amazon.com/amplify/latest/userguide/deploy-backend.md
- https://docs.aws.amazon.com/amplify/latest/userguide/backend-capacity.md
- https://docs.aws.amazon.com/amplify/latest/userguide/backend-local.md
- https://docs.aws.amazon.com/amplify/latest/userguide/backend-local-database.md
- https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth.md
- https://docs.aws.amazon.com/amplify/latest/userguide/backend-auth-server-side.md
- https://docs.aws.amazon.com/amplify/latest/userguide/server-side-rendering-amplify.md
- https://docs.aws.amazon.com/amplify/latest/userguide/ssr-supported-features.md
- https://github.com/aws-amplifygen3/amplifygen3/blob/main/packages/client-sdk/js/README.md
