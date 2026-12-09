# Referencias de la skill `aws-amplify`

Copia de las referencias de la skill **`aws-amplify`** (v3) del AWS Agent Toolkit (https://github.com/aws/agent-toolkit-for-aws), instalada el 2026-12-08 con `aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code`. Copiadas el 2026-12-09, sin cambios.

Están aquí porque el agente de Lictor no carga skills (F14 en `docs/harness-diario.md`): `lictor.json` las nombra en `hints`, y la ruta está protegida. Los enlaces a otros ficheros de la skill que no están aquí no funcionan en esta copia.

| Fichero | Para |
|:--|:--|
| `backend-migrations-create.md` | Reglas de las migraciones y la plantilla de una tabla con su grant, RLS y políticas |
| `backend-auth-grants-rls.md` | Grants, RLS y sus fallos (`42501`, `[]`, `409 WRITE_CONFLICT`) |
| `backend-auth-policies.md` | Patrones de políticas y cómo probarlas como dos usuarios y sin sesión |
| `backend-postgres-best-practices.md` | Índices, `(select auth.uid())`, funciones y lo que cambia en el backend |
| `backend-sdk-client.md` | `createClient`, consultas y códigos de error |
| `backend-sdk-auth.md` | Inicio de sesión con el SDK |
| `backend-sdk-admin.md` | `createServerAdmin` y el cliente `service_role` |

No se copia `backend-auth-data-api.md`: su ejemplo de `curl --aws-sigv4 ... --user "local:local"` es un falso positivo de gitleaks (`curl-auth-user`), y lo que el agente necesita de la Data API ya está en `backend-sdk-client.md`.
