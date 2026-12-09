---
title: "Compilateur d'agents universel"
description: "L'USB-C des règles et skills d'agents IA : IR canonique, matrice de compilation 9 IDE, gitignore_targets sans encombrement, import brownfield, garde-fou de dérive et registre de packs d'organisation Incubator."
---
> *Voyez-le comme l'USB-C des règles et skills d'agents IA — écrivez une fois, compilez de manière déterministe vers chaque IDE.*

Chaque IDE de codage IA et plateforme d'agents a inventé sa propre arborescence de dossiers, son extension de fichier et son dialecte de frontmatter (`.agents/rules/*.md`, `.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/*.md`, `AGENTS.md`, `.github/copilot-instructions.md` + `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md`, `.continue/rules/*.md`).

Le **Compilateur universel de règles et skills d'agents** en opt-in de `spechatch` (`agents.compiler.enabled: true`) élimine cette fragmentation : vous rédigez vos règles et skills de projet **une seule fois** dans un répertoire canonique, les auditez automatiquement avec le portail de sécurité Layer 1, et les compilez de manière déterministe vers jusqu'à **9 cibles IDE** — soit versionnées dans Git avec détection de dérive pre-commit, soit ignorées par Git et compilées localement par chaque développeur.

---

## Table des matières

1. [Pipeline d'architecture](#1-pipeline-darchitecture)
2. [Configuration opt-in (`agents.compiler`)](#2-configuration-opt-in-agentscompiler)
3. [Format d'édition canonique (règles et skills multi-fichiers)](#3-format-dédition-canonique-règles-et-skills-multi-fichiers)
4. [Matrice de compilation 9 IDE et stratégie hybride](#4-matrice-de-compilation-9-ide-et-stratégie-hybride)
5. [Deux modes d'équipe : cibles versionnées vs compilation locale sans encombrement](#5-deux-modes-déquipe--cibles-versionnées-vs-compilation-locale-sans-encombrement)
6. [Migration brownfield (`spechatch agents import`)](#6-migration-brownfield-spechatch-agents-import)
7. [Distribution multi-dépôts : Registre de packs d'organisation Incubator (`push` / `pull` / `registry`)](#7-distribution-multi-dépôts--registre-de-packs-dorganisation-incubator-push--pull--registry)
8. [Portail de sécurité Layer 1 et dépannage](#8-portail-de-sécurité-layer-1-et-dépannage)

---

## 1. Pipeline d'architecture

Lorsque `agents.compiler.enabled: true`, `spechatch agents sync` unifie **les trois niveaux d'entrée de règles/skills** dans une représentation intermédiaire fortement typée unique (`CanonicalRule` & `CanonicalSkill`), exécute le portail de sécurité Layer 1 avant de toucher au disque, et émet des fichiers natifs déterministes via des implémentations `TargetAdapter` enfichables :

<pre class="mermaid">
flowchart LR
    B["Packs SDD intégrés\n(spechatch-core, gitflow, ...)"] --&gt; IR["IR canonique\n(CanonicalRule / CanonicalSkill)"]
    T3["Packs nommés Niveau 3\n(.spechatch/packs/ &amp; pack_dirs)"] --&gt; IR
    SRC["Source autonome du dépôt\n(agents.compiler.source_dir)"] --&gt; IR
    IR --&gt; SEC{"Portail de sécurité Layer 1\n(secrets, Unicode bidi,\ninjection de prompts)"}
    SEC --&gt;|"high / critical"| FAIL["Abandon (0 fichier écrit)"]
    SEC --&gt;|"pass"| ADP["Registre TargetAdapter enfichable\n(9 IDE : antigravity, cursor, claude,\ncodex, copilot, windsurf, cline, roo, continue)"]
    ADP --&gt; OUT["Fichiers natifs IDE déterministes\n(fins de ligne LF, marqueurs gérés, zéro lien symbolique)"]
</pre>

**Invariants clés :**
- **Opt-in explicite :** `agents.compiler.enabled` vaut `false` par défaut. Les dépôts existants qui omettent `agents.compiler` conservent un comportement de synchronisation historique 100 % inchangé et ne nécessitent jamais `.spechatch/agents/`.
- **Priorité :** Les fichiers canoniques autonomes dans `agents.compiler.source_dir` surchargent les packs intégrés ou de Niveau 3 portant le même `name`.
- **Sortie déterministe :** Les règles sont triées par `(priority, name)` et émises avec des fins de ligne LF (`\n`) afin que macOS, Linux et Windows produisent des fichiers identiques octet par octet.
- **Zéro lien symbolique :** Les bundles de skills multi-fichiers (`scripts/`, `references/`, `assets/`) sont copiés de manière déterministe plutôt que liés symboliquement pour une compatibilité totale avec Windows et les observateurs de fichiers des IDE.

---

## 2. Configuration opt-in (`agents.compiler`)

Activez le compilateur sous `agents:` dans `spechatch.project.yml`. Toutes les clés `agents:` existantes (`targets`, `skills`, `rule_packs`, `pack_dirs`, `marketplaces`) continuent de fonctionner en toute transparence aux côtés de `compiler:` :

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `agents.compiler.enabled` | `bool` | `false` | Active explicitement le compilateur d'agents universel lors de `spechatch agents sync`. À `false`, la synchronisation historique des packs s'exécute sans changement. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Répertoire canonique contenant les règles autonomes du projet (`<source_dir>/rules/*.md`) et les skills (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | À `true`, les chemins cibles IDE générés sont ajoutés de manière idempotente à `.gitignore` et chaque développeur compile uniquement ses cibles préférées via `SPECHATCH_AGENT_TARGETS`. |
| `agents.compiler.security_gate` | `bool` | `true` | Audite chaque règle et skill canonique (ainsi que les scripts/références auxiliaires) contre les secrets, l'Unicode masqué/bidi et les motifs d'injection de prompts avant d'écrire tout fichier cible. |

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
    - codex
    - copilot
    - windsurf
    - cline
    - roo
    - continue
  skills:
    - spechatch-driven-development
    - spechatch-context
  rule_packs:
    - spechatch-core
    - acceptance-criteria
  pack_dirs:
    - .spechatch/packs
  compiler:
    enabled: true
    source_dir: .spechatch/agents
    gitignore_targets: false
    security_gate: true
```

Prévisualisez la compilation sur les 9 IDE à la fois sans écrire aucun fichier :

```bash
spechatch agents sync \
  --targets antigravity,cursor,claude,codex,copilot,windsurf,cline,roo,continue \
  --dry-run
```

![spechatch agents sync --dry-run compilant les règles et skills canoniques vers les 9 cibles IDE](/images/agents-sync-9-ides.png)

---

## 3. Format d'édition canonique (règles et skills multi-fichiers)

### 3.1. Règles canoniques (`<source_dir>/rules/<name>.md`)

Placez un fichier Markdown par règle sous `<source_dir>/rules/` (par défaut `.spechatch/agents/rules/`). Les noms de règles doivent correspondre à `^[a-z0-9][a-z0-9_-]*$`.

```markdown
---
name: python-strict-typing
kind: rule
scope: glob                   # always | glob | model | manual
globs:
  - "**/*.py"                 # requis lorsque scope == glob
description: Enforce strict mypy typing and pydantic-settings across Python modules
targets: [all]                # filtre de cibles optionnel, par ex. [cursor, claude] ou [all]
priority: 20                  # entier d'ordonnancement optionnel pour les cibles à fichier unique (défaut : 50)
---

Always annotate function signatures with explicit Python 3.11+ type hints.
Never read `SPECHATCH_*` environment variables with raw `os.getenv`; use `get_settings()`.
```

| Portée (`scope`) | Signification |
| :--- | :--- |
| `always` | Toujours active à chaque tour d'agent (incluse dans les marqueurs gérés des IDE à fichier racine comme `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`). |
| `glob` | Activée lors de l'édition de fichiers correspondant à `globs:` (nécessite une liste `globs` non vide ; lève `AgentSyncError` si omis). |
| `model` | Activée à la demande par l'agent sur la base de `description:`. |
| `manual` | Invoquée explicitement par le développeur en cas de besoin. |

### 3.2. Skills canoniques multi-fichiers (`<source_dir>/skills/<name>/SKILL.md`)

Un skill peut être un simple `SKILL.md` ou un dossier complet comprenant des scripts auxiliaires, des références et des ressources :

```text
.spechatch/agents/skills/db-migrate/
├── SKILL.md
├── scripts/check_migration.py
└── references/postgres-patterns.md
```

```markdown
---
name: db-migrate
description: Safely generate and review Alembic database migrations
targets: [all]
---

Before running `alembic upgrade head`, execute `scripts/check_migration.py`
and verify `render_as_batch=True` for SQLite/MySQL compatibility.
```

- Sur les **IDE prenant en charge les dossiers** (`antigravity`, `cursor`, `claude`, `copilot`), `spechatch` copie de façon déterministe `SKILL.md` et chaque fichier auxiliaire non masqué (`scripts/`, `references/`, `assets/`) sans aucun lien symbolique.
- Sur les **IDE à fichier unique / règles uniquement** (`codex`, `windsurf`, `cline`, `roo`, `continue`), `spechatch` génère une entrée pointeur concise référençant `<source_dir>/skills/<name>/SKILL.md` (et listant les fichiers auxiliaires) afin que l'agent les lise et les exécute directement depuis la source canonique.

---

## 4. Matrice de compilation 9 IDE et stratégie hybride

| Cible (`ADAPTER_REGISTRY`) | Sortie `scope: always` | Sortie `scope: glob` / `model` / `manual` | Sortie Skills |
| :--- | :--- | :--- | :--- |
| **`antigravity`** | `.agents/rules/<name>.md` (`trigger: always_on`) | `.agents/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.agents/skills/<name>/SKILL.md` + fichiers auxiliaires copiés |
| **`cursor`** | `.cursor/rules/<name>.mdc` (`alwaysApply: true`) | `.cursor/rules/<name>.mdc` (`alwaysApply: false`, `globs`, `description`) | `.cursor/skills/<name>/SKILL.md` + fichiers auxiliaires copiés |
| **`claude`** | Bloc géré dans `CLAUDE.md` | `.claude/rules/<name>.md` (`paths:` pour `glob`, `description`) | `.claude/skills/<name>/SKILL.md` + fichiers auxiliaires copiés |
| **`codex`** | Bloc géré dans `AGENTS.md` | Table compacte **Scoped Rules Index** (1 ligne par règle) dans `AGENTS.md` pointant vers `<source_dir>` canonique | Liste de pointeurs de skills dans `AGENTS.md` |
| **`copilot`** | Bloc géré dans `.github/copilot-instructions.md` | `.github/instructions/<name>.instructions.md` (`applyTo:`) | `.github/skills/<name>/SKILL.md` + fichiers auxiliaires copiés |
| **`windsurf`** | `.windsurf/rules/<name>.md` (`trigger: always_on`) | `.windsurf/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.windsurf/rules/spechatch-skills-index.md` |
| **`cline`** | `.clinerules/<name>.md` | `.clinerules/<name>.md` (`paths:` pour `glob`, `description`) | `.clinerules/spechatch-skills-index.md` |
| **`roo`** | `.roo/rules/<name>.md` | `.roo/rules/<name>.md` (avec en-tête glob `Applies to:`) | `.roo/rules/spechatch-skills-index.md` |
| **`continue`** | `.continue/rules/<name>.md` (`alwaysApply: true`) | `.continue/rules/<name>.md` (`alwaysApply: false`, `globs`, `description`) | `.continue/rules/spechatch-skills-index.md` |

### Préserver le texte rédigé à la main dans les fichiers racines (`CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`)

Sur les cibles hybrides à fichier racine, `spechatch` écrit uniquement à l'intérieur des marqueurs gérés :

```markdown
# My Team's Custom Notes

Any prose outside the markers is preserved verbatim on every sync!

<!-- spechatch:start -->
<!-- managed-by: spechatch -->
... compiled `always` rules ...
<!-- spechatch:end -->
```

Pour éviter de surcharger la fenêtre de contexte, seules les règles `scope: always` sont intégrées dans les fichiers racines ; les règles `glob` et `model` sont émises sous forme de fichiers ciblés natifs (`.claude/rules/`, `.github/instructions/`) ou d'une table d'index compacte (`AGENTS.md`).

---

## 5. Deux modes d'équipe : cibles versionnées vs compilation locale sans encombrement

### Mode A — Cibles versionnées + garde-fou de dérive (`gitignore_targets: false`, par défaut)

Les fichiers IDE générés sont versionnés dans Git afin que toute personne clonant le dépôt dispose immédiatement de règles IDE opérationnelles.

- `spechatch agents sync` compile toujours la liste complète `agents.targets` de `spechatch.project.yml` (en ignorant `SPECHATCH_AGENT_TARGETS` sauf si `--targets` est passé explicitement) afin qu'un développeur ne supprime jamais les fichiers IDE versionnés d'un coéquipier.
- **`spechatch agents check`** vérifie en mode dry-run que chaque fichier cible compilé correspond à la source canonique (code de sortie `0` si propre, `1` en listant les fichiers ayant dérivé).
- **`spechatch verify`** (et les hooks pre-commit `spechatch verify --staged`) exécute automatiquement la même vérification de dérive et signale `agent_compiler_drift` (`error` en mode `strict`, `warning` en mode `advisory`) dès que quelqu'un édite à la main un fichier IDE généré sans mettre à jour la source canonique.

### Mode B — Compilation locale sans encombrement (`gitignore_targets: true`)

Seuls `spechatch.project.yml` et `.spechatch/agents/` sont versionnés dans Git — zéro encombrement spécifique aux IDE dans les pull requests !

1. Activez `gitignore_targets: true` dans `spechatch.project.yml`.
2. Chaque développeur définit une seule fois sa liste personnelle d'IDE via `SPECHATCH_AGENT_TARGETS` (chargée par `SpechatchSettings` selon la priorité standard : option CLI `--targets` → `.spechatch/.env` → `~/.config/spechatch/.env` → `agents.targets`) :

```bash
# Alice utilise Cursor + Claude Code dans tous ses dépôts
spechatch secret put AGENT_TARGETS cursor,claude

# Bob utilise Antigravity + Copilot
spechatch secret put AGENT_TARGETS antigravity,copilot
```

3. Lorsque chaque développeur exécute `spechatch agents sync`, `spechatch` :
   - Compile **uniquement** ses cibles IDE choisies localement.
   - Garantit de manière idempotente un bloc géré `# spechatch-agent-targets:start ... :end` dans `.gitignore` couvrant ces chemins cibles (tout en préservant toutes les entrées `.gitignore` existantes).

---

## 6. Migration brownfield (`spechatch agents import`)

Vous disposez déjà de règles écrites à la main dispersées entre `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `CLAUDE.md`, `.claude/rules/*.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md` ou `.continue/rules/*.md` ?

Migrez-les vers `agents.compiler.source_dir` en une seule commande non destructive :

```bash
# 1. Prévisualiser ce qui sera ignoré, dédupliqué et importé (0 fichier écrit)
spechatch agents import --dry-run

# 2. Importer les règles non gérées et skills multi-fichiers dans .spechatch/agents/{rules,skills}
spechatch agents import
# (Optionnel : restreindre à un seul IDE avec --from cursor|claude|copilot|antigravity|windsurf|cline|roo|continue)

# 3. Compiler de manière déterministe vers toutes les cibles configurées et vérifier l'absence de dérive
spechatch agents sync --force
spechatch agents check
```

**Garde-fous de migration intégrés :**
- **Ignore les fichiers `<!-- managed-by: spechatch -->`** afin que les règles SDD intégrées ne soient pas réimportées comme règles autonomes personnalisées.
- **Déduplique les règles répliquées** entre IDE (même nom normalisé ou même empreinte SHA-256 du corps) en un seul fichier canonique.
- **Transforme en slug les noms de fichiers arbitraires** (par ex. `Python Style.mdc` → `python-style.md`).
- **N'écrase jamais les fichiers canoniques existants** sauf si `--force` est passé (`skipped_existing`).
- **Exécute le portail de sécurité Layer 1** avant d'écrire le moindre fichier.

![spechatch agents import --dry-run montrant l'ignorance des fichiers gérés, la déduplication inter-IDE et les imports canoniques prévus](/images/agents-import-dry-run.png)

---

## 7. Distribution multi-dépôts : Registre de packs d'organisation Incubator (`push` / `pull` / `registry`)

Les équipes exploitant un serveur Incubator `spechatch` partagé (PostgreSQL/Neon, MySQL/MariaDB ou SQLite) peuvent publier une seule fois des packs versionnés de règles et skills à l'échelle de l'organisation et les récupérer dans tous les dépôts de l'entreprise — sans aucune infrastructure supplémentaire.

### Publier un pack (`maintainer`, `owner` ou `superuser`)

```bash
# Empaqueter .spechatch/packs/acme-security/ (ou passer --dir path/to/pack),
# exécuter les portails de sécurité Layer 1 local + serveur et stocker avec un SHA-256 déterministe
spechatch agents push acme-security \
  --version 1.0.0 \
  --description "Org security & API guardrails"
```

### Découvrir et récupérer des packs (tout membre authentifié de l'équipe)

```bash
# Lister les derniers packs d'organisation publiés (ou passer --all-versions)
spechatch agents registry

# Récupérer dans .spechatch/packs/acme-security/ d'un autre dépôt,
# vérifier le SHA-256 + le portail de sécurité local, horodater .spechatch-source.json,
# et compiler immédiatement vers chaque IDE configuré avec --sync
spechatch agents pull acme-security --sync
```

> **Résumé RBAC (`SPECHATCH_AUTH_ENABLED=true`) :**
> - `viewer` / `developer` : peut lister (`GET /api/spechatch/v1/orgs/packs`) et récupérer (`GET /api/spechatch/v1/orgs/packs/{name}`).
> - `maintainer` / `owner` / `superuser` : peut publier (`POST /api/spechatch/v1/orgs/packs`).
> - `superuser` : peut supprimer une version de pack publiée (`DELETE /api/spechatch/v1/orgs/packs/{name}/{version}`).

### Synergie avec les marketplaces communautaires

En plus des packs d'organisation privés sur votre Incubator, vous pouvez rechercher et installer à la demande des skills depuis des dépôts GitHub publics (tels que `anthropics/skills`, `vercel-labs/agent-skills` ou `sickn33/agentic-awesome-skills`) avec audit de sécurité automatique avant installation :

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search sur sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 8. Portail de sécurité Layer 1 et dépannage

Lorsque `agents.compiler.security_gate: true` (par défaut), **chaque** règle canonique, fichier `SKILL.md` et script/référence auxiliaire UTF-8 est audité **avant toute écriture de fichier** (lors de `agents sync`, `agents import`, `agents push` et `agents pull`) :

| Vérification | Sévérité | Effet |
| :--- | :--- | :--- |
| Caractères de contrôle Unicode masqués / bidirectionnels (`U+202E`, zero-width joiners, etc.) | `critical` | Abandonne avec `AgentSyncError` (ou HTTP `400` côté serveur) ; zéro fichier écrit |
| Secrets divulgués (clés API, clés privées, jetons, identifiants DB) | `critical` / `high` | Abandonne avec `AgentSyncError` / HTTP `400` ; zéro fichier écrit |
| Phrases de contournement par injection de prompts ou d'exfiltration de secrets | `high` | Abandonne avec `AgentSyncError` / HTTP `400` ; zéro fichier écrit |
| Motifs de pipe shell non sûrs `curl \| sh` / `wget \| bash` | `medium` | Signalé dans l'audit ; ne bloque pas strictement sauf si élevé |

*(Les exemples intentionnels de documentation peuvent être exclus sur une ligne spécifique avec `<!-- spechatch-ignore -->`.)*

### Dépannage courant

- **`agents sync` n'a pas compilé `.spechatch/agents/` :** Vérifiez que `agents.compiler.enabled: true` est défini dans `spechatch.project.yml` (c'est un opt-in explicite, `false` par défaut).
- **`Canonical rule '...' has scope 'glob' without 'globs'` :** Ajoutez une liste `globs: ["**/*.py"]` non vide dans le frontmatter de la règle, ou passez `scope` à `always` / `model` / `manual`.
- **`Checksum mismatch for org pack` :** Le SHA-256 recalculé de la charge téléchargée ne correspond pas à `content_sha256` ; aucun fichier n'a été écrit. Republiez le pack ou vérifiez l'intégrité du proxy/transport.
- **`agent_compiler_drift` lors de `spechatch verify` :** Un fichier cible IDE généré a été édité à la main en mode versionné (`gitignore_targets: false`). Éditez plutôt le fichier canonique dans `agents.compiler.source_dir` puis relancez `spechatch agents sync`.

---

## Étapes suivantes

- **[Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/)** — Parcourez le catalogue de 31 packs, recherchez dans les marketplaces publiques et configurez le serveur MCP à 19 outils.
- **[Référence de configuration `spechatch.project.yml`](/fr/guides/project-config-reference/)** — Référence complète du schéma pour chaque paramètre projet.
- **[Référence CLI complète](/fr/guides/cli-reference/)** — Référence exhaustive des options pour `spechatch agents {sync,check,import,push,pull,registry,market}`.
