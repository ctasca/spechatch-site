---
title: Liaison Externe des Spécifications
description: Connectez vos spécifications à 13 trackers (Jira, GitHub Issues/PRs/Projects, Linear, GitLab, Azure DevOps, etc.) avec frontmatter hors-ligne, recherche inverse REST sur Incubator et webhooks spec.linked.
---

La **Liaison Externe des Spécifications** (`E-0008` : spécifications `000115`, `000116`, `000117`) relie vos spécifications Git-first SpecHatch (`specs/*`, epics, bugfixes, hotfixes) aux trackers de tickets, pull requests, **GitHub Projects**, maquettes, pages de documentation et incidents — **100 % offline-first** dans le frontmatter YAML local, avec synchronisation optionnelle en temps réel vers le **Serveur Incubator**, **recherche inverse par corps JSON** et **notifications webhook signées HMAC-SHA256** (`spec.linked` et `spec.unlinked`).

---

## 1. Architecture

Les liens externes vivent directement dans le frontmatter YAML de chaque spécification (`links:`) comme Source Unique de Vérité dans Git, et peuvent être répliqués dans la table normalisée `spec_links` du Serveur Incubator :

- **Zéro appel API externe en local :** l'analyse des URL, l'autodétection du fournisseur, l'expansion des raccourcis (`PROJ-123`, `ENG-42`, `#42`) et la validation fonctionnent entièrement hors-ligne.
- **Aucune fuite d'identifiants :** `spechatch link` et `spechatch security audit` rejettent les URL contenant des identifiants intégrés (`user:pass@host`) ou des paramètres de requête sensibles (`token`, `api_key`, `secret`, `password`, `jwt`, etc.).
- **Zéro paramètre de requête sur Incubator :** la recherche inverse utilise un corps JSON (`POST /api/spechatch/v1/projects/{slug}/links/query`) afin qu'aucune référence ni URL n'apparaisse dans les journaux HTTP.

---

## 2. Les 13 Fournisseurs Supportés, Types et Relations

### 2.1 Fournisseurs (`LinkProvider`)

| Catégorie | Fournisseur | Type par défaut | Motifs d'URL et Raccourcis |
| :--- | :--- | :--- | :--- |
| **Trackers de Tickets et Code** | `jira` | `issue` | `https://<domain>.atlassian.net/browse/PROJ-123` · raccourci `PROJ-123` |
| | `github` | `issue` | Issues (`/issues/42`), PRs (`/pull/42`, `kind: pr`), **GitHub Projects** (`/orgs/<org>/projects/7`, `/users/<user>/projects/3`, `/owner/repo/projects/2`, `kind: project`) · raccourci `#42` |
| | `gitlab` | `issue` | Issues (`/-/issues/15`), Merge Requests (`/-/merge_requests/15`, `kind: mr`) · raccourci `#15`, `!15` |
| | `linear` | `issue` | `https://linear.app/<team>/issue/ENG-42/...` · raccourci `ENG-42` |
| | `azure-devops` | `issue` | `https://dev.azure.com/<org>/<proj>/_workitems/edit/123` · raccourci `AB#123` |
| | `shortcut` | `issue` | `https://app.shortcut.com/<org>/story/456` · raccourci `sc-456` |
| | `bitbucket` | `issue` | Issues (`/issues/12`), PRs (`/pull-requests/12`, `kind: pr`) · raccourci `#12` |
| | `youtrack` | `issue` | `https://<host>/issue/YT-99` · raccourci `YT-99` |
| **Docs, Design & Ops** | `confluence` | `doc` | `https://<domain>.atlassian.net/wiki/.../pages/<id>` |
| | `notion` | `doc` | `https://www.notion.so/...` / `https://<workspace>.notion.site/...` |
| | `figma` | `design` | `https://www.figma.com/file/...` / `/design/...` |
| | `sentry` | `incident` | `https://sentry.io/organizations/<org>/issues/<id>/` |
| | `pagerduty` | `incident` | `https://<subdomain>.pagerduty.com/incidents/<id>` |
| **Fallback extensible** | `custom` | `custom` | Toute URL `http://` ou `https://` valide |

### 2.2 Types (`LinkKind`) et Relations (`LinkRelation`)

- **Types :** `issue` · `pr` · `mr` · `project` · `doc` · `design` · `incident` · `custom`
- **Relations :** `tracks` (par défaut) · `implements` · `fixes` · `blocks` · `references`

---

## 3. Configuration `trackers:` dans `spechatch.project.yml`

```yaml
trackers:
  jira:
    base_url: "https://acme.atlassian.net/browse/{ref}"
    ref_pattern: "^[A-Z][A-Z0-9_]+-\\d+$"   # optionnel
  linear:
    base_url: "https://linear.app/acme/issue/{ref}"
  github:
    base_url: "https://github.com/acme/webapp/issues/{ref}"
```

`base_url` doit commencer par `http://` ou `https://` et contenir le marqueur `{ref}`.

---

## 4. Commandes CLI (`spechatch link` et `spechatch new --link`)

```bash
# Associer des trackers dès la création d'une spécification
spechatch new spec "OAuth2 Token Refresh" \
  --link PROJ-412 \
  --link https://github.com/orgs/acme/projects/7

# Ajouter, supprimer et lister des liens sur des spécifications existantes
spechatch link add 000042 https://github.com/acme/repo/pull/108 --relation implements
spechatch link add E-0008 https://github.com/orgs/acme/projects/7 --title "Q4 Roadmap" --relation tracks
spechatch link add 000042 PROJ-412 --relation implements
spechatch link remove 000042 PROJ-412

# Liste et recherche inverse locale ou distante (Incubator)
spechatch link list
spechatch link list 000042
spechatch link list --provider github
spechatch link list --ref PROJ-412 --remote --json
```

Utilisez `--local` pour ignorer les appels distants lorsque `incubator.auto_sync` est activé.

---

## 5. Intégration Transversale sur Toutes les Surfaces SDD

- **`specs/ROADMAP.md` :** colonne `Links` avec liens cliquables régénérée par `spechatch roadmap sync`.
- **`spechatch search` :** filtres `--link <ref>` et `--provider <provider>`.
- **`spechatch understand`, `spechatch roadmap summarize`, `spechatch changelog` :** affichent les références externes dans les synthèses et le `CHANGELOG.md`.
- **`spechatch verify` et `spechatch security audit` :** détectent les doublons, schémas non sûrs et fuites d'identifiants dans les URL.
- **`spechatch attest` et MCP (`spechatch_context`) :** incluent `links` dans le Release Truth Bundle et le contexte de l'agent IA.

---

## 6. Serveur Incubator, API REST et Webhooks (`spec.linked` / `spec.unlinked`)

La migration Alembic **`0012_spec_links`** crée la table `spec_links` (compatible PostgreSQL, MySQL `utf8mb4` et SQLite) exposée via 5 endpoints RBAC sous `/api/spechatch/v1/projects/{slug}` :

- `GET /specs/{spec_id}/links` (`viewer`)
- `POST /specs/{spec_id}/links` (`contributor`)
- `DELETE /specs/{spec_id}/links/{link_id}` (`contributor`)
- `GET /links` (`viewer`)
- `POST /links/query` (`viewer` — recherche inverse par corps JSON)

De plus, `POST /roadmap` et `POST /roadmap/bulk` réconcilient atomiquement `spec_links`, `GET /context` renvoie `focus_spec.links`, et le notificateur envoie des webhooks signés HMAC-SHA256 **`spec.linked`** (en ignorant les re-POST idempotents) et **`spec.unlinked`** avec les variables `{{provider}}`, `{{ref}}`, `{{url}}`, `{{relation}}` dans les 4 formats (Generic JSON, Slack, Teams Adaptive Card, Custom Template).

La skill intégrée **`spechatch-link-spec`** (5 langues) guide automatiquement votre agent IA. Voir aussi [Webhooks et Notifications](/fr/guides/webhooks-and-notifications/) et [Référence complète de la CLI](/fr/guides/cli-reference/).
