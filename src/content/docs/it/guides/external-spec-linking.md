---
title: Collegamento Esterno delle Specifiche
description: Collega le specifiche a 13 tracker (Jira, GitHub Issues/PR/Projects, Linear, GitLab, Azure DevOps, ecc.) con frontmatter offline, reverse lookup REST su Incubator e webhook spec.linked.
---

Il **Collegamento Esterno delle Specifiche** (`E-0008`: specifiche `000115`, `000116`, `000117`) connette le specifiche Git-first di SpecHatch (`specs/*`, epic, bugfix, hotfix) a issue tracker esterni, pull request, **GitHub Projects**, file di design, pagine di documentazione e incidenti — **100% offline-first** nel frontmatter YAML locale, con sincronizzazione opzionale in tempo reale sul **Server Incubator**, **reverse lookup con body JSON** e **notifiche webhook firmate HMAC-SHA256** (`spec.linked` e `spec.unlinked`).

---

## 1. Architettura

I collegamenti esterni vivono direttamente nel frontmatter YAML di ogni specifica (`links:`) come Single Source of Truth in Git, e opzionalmente vengono replicati nella tabella normalizzata `spec_links` del Server Incubator:

- **Zero chiamate API esterne in locale:** parsing degli URL, rilevamento automatico del provider, espansione degli shorthand (`PROJ-123`, `ENG-42`, `#42`) e validazione funzionano completamente offline.
- **Nessuna credenziale esposta:** `spechatch link` e `spechatch security audit` rifiutano URL con credenziali incorporate (`user:pass@host`) o query parameter sensibili (`token`, `api_key`, `secret`, `password`, `jwt`, ecc.).
- **Zero query parameter su Incubator:** il reverse lookup usa un body JSON (`POST /api/spechatch/v1/projects/{slug}/links/query`) affinché riferimenti esterni e URL non finiscano mai nei log HTTP.

---

## 2. I 13 Provider Supportati, Tipi e Relazioni

### 2.1 Provider (`LinkProvider`)

| Categoria | Provider | Tipo predefinito | Pattern URL e Shorthand |
| :--- | :--- | :--- | :--- |
| **Issue & Code Tracker** | `jira` | `issue` | `https://<domain>.atlassian.net/browse/PROJ-123` · shorthand `PROJ-123` |
| | `github` | `issue` | Issue (`/issues/42`), PR (`/pull/42`, `kind: pr`), **GitHub Projects** (`/orgs/<org>/projects/7`, `/users/<user>/projects/3`, `/owner/repo/projects/2`, `kind: project`) · shorthand `#42` |
| | `gitlab` | `issue` | Issue (`/-/issues/15`), Merge Request (`/-/merge_requests/15`, `kind: mr`) · shorthand `#15`, `!15` |
| | `linear` | `issue` | `https://linear.app/<team>/issue/ENG-42/...` · shorthand `ENG-42` |
| | `azure-devops` | `issue` | `https://dev.azure.com/<org>/<proj>/_workitems/edit/123` · shorthand `AB#123` |
| | `shortcut` | `issue` | `https://app.shortcut.com/<org>/story/456` · shorthand `sc-456` |
| | `bitbucket` | `issue` | Issue (`/issues/12`), PR (`/pull-requests/12`, `kind: pr`) · shorthand `#12` |
| | `youtrack` | `issue` | `https://<host>/issue/YT-99` · shorthand `YT-99` |
| **Docs, Design & Ops** | `confluence` | `doc` | `https://<domain>.atlassian.net/wiki/.../pages/<id>` |
| | `notion` | `doc` | `https://www.notion.so/...` / `https://<workspace>.notion.site/...` |
| | `figma` | `design` | `https://www.figma.com/file/...` / `/design/...` |
| | `sentry` | `incident` | `https://sentry.io/organizations/<org>/issues/<id>/` |
| | `pagerduty` | `incident` | `https://<subdomain>.pagerduty.com/incidents/<id>` |
| **Fallback estensibile** | `custom` | `custom` | Qualsiasi URL `http://` o `https://` valido |

### 2.2 Tipi (`LinkKind`) e Relazioni (`LinkRelation`)

- **Tipi:** `issue` · `pr` · `mr` · `project` · `doc` · `design` · `incident` · `custom`
- **Relazioni:** `tracks` (predefinita) · `implements` · `fixes` · `blocks` · `references`

---

## 3. Configurazione `trackers:` in `spechatch.project.yml`

```yaml
trackers:
  jira:
    base_url: "https://acme.atlassian.net/browse/{ref}"
    ref_pattern: "^[A-Z][A-Z0-9_]+-\\d+$"   # opzionale
  linear:
    base_url: "https://linear.app/acme/issue/{ref}"
  github:
    base_url: "https://github.com/acme/webapp/issues/{ref}"
```

`base_url` deve iniziare con `http://` o `https://` e contenere il segnaposto `{ref}`.

---

## 4. Comandi CLI (`spechatch link` e `spechatch new --link`)

```bash
# Collega tracker già in fase di creazione della specifica
spechatch new spec "OAuth2 Token Refresh" \
  --link PROJ-412 \
  --link https://github.com/orgs/acme/projects/7

# Aggiungi, rimuovi e interroga link su specifiche esistenti
spechatch link add 000042 https://github.com/acme/repo/pull/108 --relation implements
spechatch link add E-0008 https://github.com/orgs/acme/projects/7 --title "Q4 Roadmap" --relation tracks
spechatch link add 000042 PROJ-412 --relation implements
spechatch link remove 000042 PROJ-412

# Lista e reverse lookup locale o remoto (Incubator)
spechatch link list
spechatch link list 000042
spechatch link list --provider github
spechatch link list --ref PROJ-412 --remote --json
```

Usa `--local` per forzare la modalità offline quando `incubator.auto_sync` è attivo.

---

## 5. Integrazione su Tutte le Superfici SDD

- **`specs/ROADMAP.md`:** colonna `Links` con collegamenti cliccabili generata da `spechatch roadmap sync`.
- **`spechatch search`:** filtri `--link <ref>` e `--provider <provider>`.
- **`spechatch understand`, `spechatch roadmap summarize`, `spechatch changelog`:** includono i riferimenti esterni nei riepiloghi e nel `CHANGELOG.md`.
- **`spechatch verify` & `spechatch security audit`:** controllano duplicati, schemi non sicuri e perdite di credenziali negli URL.
- **`spechatch attest` & MCP (`spechatch_context`):** includono `links` nel Release Truth Bundle e nel contesto per gli agenti AI.

---

## 6. Server Incubator, API REST e Webhook (`spec.linked` / `spec.unlinked`)

La migrazione Alembic **`0012_spec_links`** crea la tabella `spec_links` compatibile con PostgreSQL, MySQL `utf8mb4` e SQLite, esposta da 5 endpoint RBAC sotto `/api/spechatch/v1/projects/{slug}`:

- `GET /specs/{spec_id}/links` (`viewer`)
- `POST /specs/{spec_id}/links` (`contributor`)
- `DELETE /specs/{spec_id}/links/{link_id}` (`contributor`)
- `GET /links` (`viewer`)
- `POST /links/query` (`viewer` — reverse lookup tramite body JSON)

Inoltre, `POST /roadmap` e `POST /roadmap/bulk` riconciliano atomicamente `spec_links`, `GET /context` restituisce `focus_spec.links`, e il notifier invia webhook firmati HMAC-SHA256 **`spec.linked`** (senza duplicati su re-POST idempotenti) e **`spec.unlinked`** con i segnaposto `{{provider}}`, `{{ref}}`, `{{url}}`, `{{relation}}` su tutti e 4 i formati (Generic JSON, Slack, Teams Adaptive Card, Custom Template).

La skill core inclusa **`spechatch-link-spec`** (5 lingue) guida automaticamente il tuo agente AI nell'aggiunta e nel reverse lookup dei collegamenti. Consulta anche [Webhook e Notifiche](/it/guides/webhooks-and-notifications/) e [Riferimento completo CLI](/it/guides/cli-reference/).
