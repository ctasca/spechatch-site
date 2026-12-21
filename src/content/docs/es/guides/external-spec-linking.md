---
title: Enlace Externo de Especificaciones
description: Conecta especificaciones a 13 trackers (Jira, GitHub Issues/PRs/Projects, Linear, GitLab, Azure DevOps, etc.) con frontmatter offline, búsqueda inversa REST en Incubator y webhooks spec.linked.
---

El **Enlace Externo de Especificaciones** (`E-0008`: especificaciones `000115`, `000116`, `000117`) conecta tus especificaciones Git-first de SpecHatch (`specs/*`, épicas, bugfixes, hotfixes) con gestores de incidencias, pull requests, **GitHub Projects**, diseños, documentación e incidentes — **100% offline-first** en el frontmatter YAML local, con sincronización opcional en tiempo real con el **Servidor Incubator**, **búsqueda inversa por cuerpo JSON** y **webhooks firmados HMAC-SHA256** (`spec.linked` y `spec.unlinked`).

---

## 1. Arquitectura

Los enlaces viven en el frontmatter YAML de cada especificación (`links:`) como Fuente Única de Verdad en Git y opcionalmente se replican en la tabla normalizada `spec_links` del Servidor Incubator:

- **Cero llamadas a APIs externas en local:** el análisis de URLs, la autodetección de proveedor, la expansión de abreviaturas (`PROJ-123`, `ENG-42`, `#42`) y la validación funcionan 100% sin conexión.
- **Sin fuga de credenciales:** `spechatch link` y `spechatch security audit` rechazan URLs con credenciales embebidas (`user:pass@host`) o parámetros sensibles (`token`, `api_key`, `secret`, `password`, `jwt`, etc.).
- **Cero query parameters en Incubator:** la búsqueda inversa usa un cuerpo JSON (`POST /api/spechatch/v1/projects/{slug}/links/query`) para no exponer referencias ni URLs en los registros HTTP.

---

## 2. Los 13 Proveedores Soportados, Tipos y Relaciones

### 2.1 Proveedores (`LinkProvider`)

| Categoría | Proveedor | Tipo por defecto | Patrones URL y Abreviaturas |
| :--- | :--- | :--- | :--- |
| **Trackers de Issues y Código** | `jira` | `issue` | `https://<domain>.atlassian.net/browse/PROJ-123` · abreviatura `PROJ-123` |
| | `github` | `issue` | Issues (`/issues/42`), PRs (`/pull/42`, `kind: pr`), **GitHub Projects** (`/orgs/<org>/projects/7`, `/users/<user>/projects/3`, `/owner/repo/projects/2`, `kind: project`) · abreviatura `#42` |
| | `gitlab` | `issue` | Issues (`/-/issues/15`), Merge Requests (`/-/merge_requests/15`, `kind: mr`) · abreviatura `#15`, `!15` |
| | `linear` | `issue` | `https://linear.app/<team>/issue/ENG-42/...` · abreviatura `ENG-42` |
| | `azure-devops` | `issue` | `https://dev.azure.com/<org>/<proj>/_workitems/edit/123` · abreviatura `AB#123` |
| | `shortcut` | `issue` | `https://app.shortcut.com/<org>/story/456` · abreviatura `sc-456` |
| | `bitbucket` | `issue` | Issues (`/issues/12`), PRs (`/pull-requests/12`, `kind: pr`) · abreviatura `#12` |
| | `youtrack` | `issue` | `https://<host>/issue/YT-99` · abreviatura `YT-99` |
| **Docs, Diseño y Ops** | `confluence` | `doc` | `https://<domain>.atlassian.net/wiki/.../pages/<id>` |
| | `notion` | `doc` | `https://www.notion.so/...` / `https://<workspace>.notion.site/...` |
| | `figma` | `design` | `https://www.figma.com/file/...` / `/design/...` |
| | `sentry` | `incident` | `https://sentry.io/organizations/<org>/issues/<id>/` |
| | `pagerduty` | `incident` | `https://<subdomain>.pagerduty.com/incidents/<id>` |
| **Alternativa extensible** | `custom` | `custom` | Cualquier URL `http://` o `https://` válida |

### 2.2 Tipos (`LinkKind`) y Relaciones (`LinkRelation`)

- **Tipos:** `issue` · `pr` · `mr` · `project` · `doc` · `design` · `incident` · `custom`
- **Relaciones:** `tracks` (por defecto) · `implements` · `fixes` · `blocks` · `references`

---

## 3. Configuración `trackers:` en `spechatch.project.yml`

```yaml
trackers:
  jira:
    base_url: "https://acme.atlassian.net/browse/{ref}"
    ref_pattern: "^[A-Z][A-Z0-9_]+-\\d+$"   # opcional
  linear:
    base_url: "https://linear.app/acme/issue/{ref}"
  github:
    base_url: "https://github.com/acme/webapp/issues/{ref}"
```

`base_url` debe comenzar con `http://` o `https://` e incluir el marcador `{ref}`.

---

## 4. Comandos CLI (`spechatch link` y `spechatch new --link`)

```bash
# Adjunta enlaces al crear una nueva especificación
spechatch new spec "OAuth2 Token Refresh" \
  --link PROJ-412 \
  --link https://github.com/orgs/acme/projects/7

# Añadir, eliminar y listar enlaces en especificaciones existentes
spechatch link add 000042 https://github.com/acme/repo/pull/108 --relation implements
spechatch link add E-0008 https://github.com/orgs/acme/projects/7 --title "Q4 Roadmap" --relation tracks
spechatch link add 000042 PROJ-412 --relation implements
spechatch link remove 000042 PROJ-412

# Listar y búsqueda inversa local o remota (Incubator)
spechatch link list
spechatch link list 000042
spechatch link list --provider github
spechatch link list --ref PROJ-412 --remote --json
```

Usa `--local` para omitir llamadas remotas cuando `incubator.auto_sync` esté activado.

---

## 5. Integración Transversal en Todas las Superficies SDD

- **`specs/ROADMAP.md`:** columna `Links` con enlaces clicables generados por `spechatch roadmap sync`.
- **`spechatch search`:** filtros `--link <ref>` y `--provider <provider>`.
- **`spechatch understand`, `spechatch roadmap summarize`, `spechatch changelog`:** incluyen las referencias externas en resúmenes y `CHANGELOG.md`.
- **`spechatch verify` y `spechatch security audit`:** detectan duplicados, esquemas inseguros y credenciales en URLs.
- **`spechatch attest` y MCP (`spechatch_context`):** incluyen `links` en el Release Truth Bundle y en el contexto del agente IA.

---

## 6. Servidor Incubator, API REST y Webhooks (`spec.linked` / `spec.unlinked`)

La migración Alembic **`0012_spec_links`** crea la tabla `spec_links` (compatible con PostgreSQL, MySQL `utf8mb4` y SQLite) y expone 5 endpoints RBAC bajo `/api/spechatch/v1/projects/{slug}`:

- `GET /specs/{spec_id}/links` (`viewer`)
- `POST /specs/{spec_id}/links` (`contributor`)
- `DELETE /specs/{spec_id}/links/{link_id}` (`contributor`)
- `GET /links` (`viewer`)
- `POST /links/query` (`viewer` — búsqueda inversa con cuerpo JSON)

Además, `POST /roadmap` y `POST /roadmap/bulk` reconcilian atómicamente `spec_links`, `GET /context` devuelve `focus_spec.links`, y el notificador envía webhooks firmados HMAC-SHA256 **`spec.linked`** (suprimiendo re-POSTs idempotentes) y **`spec.unlinked`** con los marcadores `{{provider}}`, `{{ref}}`, `{{url}}`, `{{relation}}` en los 4 formatos (Generic JSON, Slack, Teams Adaptive Card, Custom Template).

La skill core incluida **`spechatch-link-spec`** (5 idiomas) enseña a tu agente IA a enlazar y resolver búsquedas inversas automáticamente. Consulta también [Webhooks y Notificaciones](/es/guides/webhooks-and-notifications/) y [Referencia completa de CLI](/es/guides/cli-reference/).
