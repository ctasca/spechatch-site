---
title: "Agents IA & MCP natif"
description: "Synchronisez 47 packs de skills et règles sur Antigravity, Cursor, Claude Code, Codex et Copilot, créez vos packs et connectez le serveur MCP natif."
---
`spechatch` traite les agents de codage IA comme des coéquipiers à part entière en combinant des **skills et packs de règles versionnés** (synchronisés sur 5 IDE) avec un **serveur natif Model Context Protocol (MCP)** exposant 11 outils SDD et 3 ressources en direct.


---

## 1. Parcourir et activer le catalogue d'agents à 3 niveaux

`spechatch` embarque **47 packs intégrés** (28 skills + 19 packs de règles) localisés en 5 langues (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`) :

- **Core :** Skills de workflow SDD (`spechatch-driven-development`, `spechatch-context`, `spechatch-checkpoint`, `spechatch-sync-cursor`, `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions`, `spechatch-lessons`, `spechatch-retro`, `spechatch-ask`, `spechatch-search`, `spechatch-link-spec`, `spechatch-release`, `spechatch-review`, `spechatch-security`, `spechatch-triage`, `spechatch-onboard`) et garde-fous (`spechatch-core`, `gitflow`, `quality-gate`, `release`).
- **Niveau 1 — Méthodologie :** `spechatch-code-review`, `spechatch-bug-triage`, `spechatch-safe-refactor`, `spechatch-security-review`, `spechatch-semver`, `spechatch-architecture-design`, `spechatch-accessibility-audit`, `spechatch-bdd-testing`, `spechatch-domain-driven-design`, `spechatch-hatch`, ainsi que les packs de règles (`conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `acceptance-criteria`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`).
- **Niveau 2 — Outillage :** Packs détectés selon la stack (`python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`).
- **Niveau 3 — Personnalisé / Équipe :** Dossier local `.spechatch/packs/` ou répertoires partagés d'équipe configurés dans `agents.pack_dirs`.

```bash
# Parcourir le catalogue complet (ou filtrer avec --tier core|methodology|tooling|custom)
spechatch agents catalog

# Activer des packs dans spechatch.project.yml et synchroniser immédiatement
spechatch agents add spechatch-code-review acceptance-criteria clean-code python-uv --sync

# Prévisualiser les diffs avant écriture
spechatch agents sync --diff
```

![Sortie de spechatch agents catalog présentant les 29 skills et packs de règles intégrés](/images/agents-catalog.png)

### Cibles IDE / Agents prises en charge

Configurez `agents.targets` dans `spechatch.project.yml` pour répliquer automatiquement les fichiers gérés vers n'importe quelle combinaison de :

| Cible | Chemins générés |
| :--- | :--- |
| `antigravity` | `.agents/skills/*/SKILL.md`, `.agents/rules/*.md` |
| `cursor` | `.cursor/rules/*.mdc` |
| `claude` | `.claude/skills/*/SKILL.md`, bloc géré dans `CLAUDE.md` |
| `codex` | Bloc géré dans `AGENTS.md` |
| `copilot` | `.github/skills/*/SKILL.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` |

> **Non destructif par conception :** `spechatch` met uniquement à jour les fichiers contenant `<!-- managed-by: spechatch -->` et n'écrase jamais vos règles écrites à la main sauf si vous passez `--force`.

---

## 2. Créer des packs personnalisés / d'équipe (Niveau 3)

Déposez les skills et règles personnalisés de votre organisation dans `.spechatch/packs/` (ou tout répertoire listé dans `agents.pack_dirs`) :

```text
.spechatch/packs/
├── skills/
│   └── api-design/
│       └── SKILL.md
└── rules/
    └── logging-standards.md
```

Les packs personnalisés prennent en charge les variables `{{project}}`, `{{specs_dir}}` et `{{locale}}`, peuvent surcharger les packs intégrés et sont automatiquement répliqués vers toutes les cibles `agents.targets` configurées lors de l'exécution de `spechatch agents sync`.

### Installer des skills depuis des dépôts GitHub publics et des marketplaces (`spechatch agents market`)

Découvrez et installez des paquets `SKILL.md` communautaires ou maintenus par votre organisation directement dans `.spechatch/packs/skills/<name>/` avec **analyse de sécurité Layer 1 automatique avant installation** (bloque les caractères Unicode masqués « Rules File Backdoor » et les secrets divulgués avant d'écrire quoi que ce soit sur le disque) et suivi de provenance `.spechatch-source.json` :

```bash
# Lister les skills d'un dépôt GitHub public (téléchargement d'archive — évite les limites de taux de l'API REST)
spechatch agents market list anthropics/skills

# Rechercher dans les agents.marketplaces configurés (ou des dépôts --source / index JSON ponctuels)
spechatch agents market search "pdf" --source anthropics/skills

# Analyser la sécurité, installer dans .spechatch/packs/skills/, activer dans la config et synchroniser vers tous les IDE
spechatch agents market install anthropics/skills pdf --sync

# Récupérer à nouveau et réanalyser les skills marketplace installés
spechatch agents market update --sync
```

![Sortie de spechatch agents market search affichant les skills correspondants avec commandes d'installation prêtes à copier](/images/agents-market-search.png)

---

## 3. Surcharges de modèles spécifiques au projet (`.spechatch/templates/`)

Les commandes CLI (`spechatch new`, `spechatch constitute`, `spechatch create blueprint`) comme les agents IA appelant MCP (`spechatch_new_spec`) utilisent automatiquement les **modèles Markdown spécifiques au projet** dès que vous placez des fichiers de surcharge sous `paths.templates_dir` (par défaut : `.spechatch/templates/`).

> **Compatible Git par conception :** `.spechatch/.gitignore` ignore automatiquement `.spechatch/.env` (secrets locaux) tout en laissant `.spechatch/templates/` et `.spechatch/packs/` versionnables afin que toute votre équipe et chaque agent IA partagent exactement les mêmes modèles.

### Organisation des dossiers et résolution des surcharges

```text
.spechatch/templates/
├── constitution.md              # Surcharge `spechatch constitute`
├── blueprint.md                 # Surcharge `spechatch create blueprint`
├── bugfix.md                    # Surcharge le type fichier unique `bugfix`
├── hotfix.md                    # Surcharge le type fichier unique `hotfix`
├── brainstorm.md                # Surcharge le type fichier unique `brainstorm`
├── epic/
│   └── EPIC.md                  # Surcharge le type multi-artefacts `epic`
└── spec/
    ├── specification.md         # Surcharge `spec` -> specification.md
    ├── plan.md                  # Surcharge `spec` -> plan.md
    └── tasks.md                 # Surcharge `spec` -> tasks.md
```

Tout fichier omis retombe proprement sur le modèle localisé intégré de `spechatch` — vous pouvez donc surcharger uniquement `.spechatch/templates/spec/specification.md` sans maintenir de copies de `plan.md` ou `tasks.md`.

### Variables de substitution sécurisées

`spechatch` utilise une substitution de chaînes sécurisée (`{{token}}` et `{token}` fonctionnent tous deux, tandis que les accolades JSON/code restent intactes) :

| Type de modèle | Variables prises en charge |
| :--- | :--- |
| **Specs, Epics & types fichier unique** (`spec/`, `epic/`, `<kind>.md`) | `{{id}}`, `{{kind}}`, `{{title}}`, `{{status}}`, `{{created}}`, `{{updated}}`, `{{epic_id}}`, `{{version}}` |
| **Constitution** (`constitution.md`) | `{{project}}`, `{{languages}}`, `{{frameworks}}`, `{{mode}}`, `{{date}}` |
| **Blueprint** (`blueprint.md`) | `{{name}}`, `{{slug}}`, `{{project}}`, `{{date}}` |

Exemple de fichier personnalisé `.spechatch/templates/bugfix.md` :

```markdown
# {{id}} — {{title}}

## 1. Reproduction Steps
- [ ] Minimal failing test added

## 2. Root Cause Analysis
[NEEDS CLARIFICATION: describe root cause]

## 3. Acceptance Criteria
- [ ] **AC-1:** **GIVEN** ..., **WHEN** ..., **THEN** ...
```

*(Le frontmatter YAML est généré et géré automatiquement par `spechatch` — rédigez uniquement le corps Markdown dans votre modèle de surcharge.)*

---

## 4. Connecter le serveur MCP natif (extra `[mcp]`)

Le serveur MCP natif permet aux agents de générer des spécifications, vérifier les dérives, synchroniser la feuille de route, exécuter les tests, incrémenter les versions et se coordonner avec l'Incubator via du JSON structuré — sans analyse fragile de sorties shell.

### Ressources (3) et Outils (11 en `full` / 5 en `core`)

- **Ressources :** `spechatch://constitution`, `spechatch://roadmap`, `spechatch://config`
- **Profil `full` (par défaut, 11 outils — tous fonctionnent en local) :** `spechatch_context` *(contexte + `list_only` & priorité `touched_files`)*, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify` *(`verify` / `inspect` / `all`)*, `spechatch_roadmap_sync`, `spechatch_spec_lifecycle` *(`step` / `claim` / `release` / `revise` / `promote`)*, `spechatch_epic` *(`status` / `next` — suivi local et disponibilité `depends_on` ; les baux multi-agents nécessitent Incubator)*, `spechatch_doctor` *(diagnostic workspace + healthcheck `remote_only`)*, `spechatch_security` *(`audit` / `scan` / `all`)*, `spechatch_test_run`, `spechatch_version` *(`show` / `bump`)*
- **Profil `core` optionnel (`--profile core` ou `SPECHATCH_MCP_PROFILE=core`, 5 outils) :** Expose uniquement les 5 outils SDD essentiels (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify`, `spechatch_roadmap_sync`) ainsi que les 3 ressources afin de réduire l'empreinte de tokens des schémas sur les modèles plus petits ou plus rapides. Passez `"args": ["mcp", "--profile", "core"]` dans la configuration MCP de votre IDE pour l'activer.
- **Priorisation des décisions par fichier (`touched_files`) :** Les agents peuvent passer `touched_files: ["src/billing/invoice.py"]` à `spechatch_context` (avec ou sans `spec_id`) afin que les décisions architecturales actives correspondantes soient annotées `matches_spec_scope: true` et triées en premier.


### Exemples de configuration client

Installez une seule fois la CLI globale avec l'extra MCP via `uv tool install "spechatch[mcp]"` (afin que le binaire `spechatch` soit dans votre `PATH`), puis configurez votre IDE pour lancer `spechatch mcp` directement :

#### Local au projet — Cursor (`.cursor/mcp.json`) & Claude Code (`.mcp.json`)

```json
{
  "mcpServers": {
    "spechatch": {
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### VS Code / GitHub Copilot (`.vscode/mcp.json`)

```json
{
  "servers": {
    "spechatch": {
      "type": "stdio",
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### Plugin d'espace de travail Antigravity (`.agents/plugins/spechatch/`)

Créez `plugin.json` (`{"name": "spechatch"}`) et `mcp_config.json` :

```json
{
  "mcpServers": {
    "spechatch": {
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### Codex CLI (`.codex/config.toml`)

```toml
[mcp_servers.spechatch]
command = "spechatch"
args = ["mcp"]
```

> **Astuce (macOS / IDE graphiques) :** Les applications de bureau n'héritent souvent pas de votre `PATH` shell. Utilisez le chemin absolu renvoyé par `which spechatch` (ex. `/Users/<you>/.local/bin/spechatch`) dans les configurations MCP globales. Si vous développez dans un virtualenv local sans installation globale, vous pouvez alternativement utiliser `"command": "uv"` avec `"args": ["run", "--extra", "mcp", "spechatch", "mcp"]`.

---

## 5. Activer la synchronisation automatique Incubator (`SPECHATCH_INCUBATOR_AUTO_SYNC`)

Lorsque vous utilisez un serveur Incubator, activez une fois la synchronisation automatique afin que les commandes CLI et les outils MCP restent synchronisés avec votre registre distant (avec bascule transparente en mode local si vous êtes hors ligne) :

```bash
spechatch secret put INCUBATOR_AUTO_SYNC true
```

En pratique, votre agent IA exécute désormais toute la boucle SDD de bout en bout — vérification des spécifications, régénération de `CHANGELOG.md`, synchronisation de `ROADMAP.md` vers Neon, exécution des tests via `spechatch_test_run` et arrêt aux jalons d'approbation humaine :

![Agent IA exécutant de bout en bout le workflow SDD de vérification, synchronisation de feuille de route et attribution des tests](/images/agent-sdd-workflow.png)

---

## 6. Compilateur d'agents universel (`agents.compiler`, opt-in)

*Voyez-le comme l'USB-C des règles et skills d'agents IA — écrivez une fois, compilez de manière déterministe vers chaque IDE.*

> **Guide approfondi complet :** Consultez le **[Compilateur universel de règles et skills d'agents](/fr/guides/universal-agent-compiler/)** pour le diagramme d'architecture du pipeline, la référence du frontmatter canonique, la matrice complète de compilation 9 IDE, les modes versionné vs zéro encombrement `gitignore_targets: true`, l'import brownfield, le RBAC du registre de packs d'organisation Incubator et le dépannage du portail de sécurité.

Lorsque vous souhaitez un répertoire d'édition canonique unique (`.spechatch/agents/{rules,skills}`) compilé vers jusqu'à **9 cibles IDE** (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, `windsurf`, `cline`, `roo`, `continue`), activez `agents.compiler` dans `spechatch.project.yml` :

```yaml
agents:
  targets: [antigravity, cursor, claude, codex, copilot, windsurf, cline, roo, continue]
  compiler:
    enabled: true                   # opt-in explicite (par défaut : false)
    source_dir: .spechatch/agents   # dossier canonique {rules,skills}
    gitignore_targets: false        # true = zéro encombrement IDE dans Git (chaque dev définit SPECHATCH_AGENT_TARGETS)
    security_gate: true             # portail Layer 1 secrets / Unicode masqué / injection de prompts
```

### Importer des règles existantes sur un projet brownfield (`spechatch agents import`)

Migrer un dépôt qui contient déjà des fichiers écrits à la main `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `.claude/rules/*.md`, `.github/instructions/*.instructions.md` ou `.windsurf/rules/*.md` ne prend qu'une seule commande. `spechatch agents import` ignore automatiquement les fichiers `<!-- managed-by: spechatch -->`, déduplique les règles répliquées entre IDE et exécute le portail de sécurité Layer 1 avant d'écrire :

```bash
# Prévisualiser ce qui sera ignoré, dédupliqué et importé
spechatch agents import --dry-run

# Importer dans .spechatch/agents/{rules,skills}
spechatch agents import

# Compiler de façon déterministe vers chaque IDE configuré et vérifier l'absence de dérive
spechatch agents sync
spechatch agents check
```

![spechatch agents import --dry-run montrant l'ignorance des fichiers gérés, la déduplication inter-IDE et les imports canoniques prévus](/images/agents-import-dry-run.png)

### Partager des packs entre dépôts (`spechatch agents push` / `pull` / `registry`)

Les équipes exploitant un serveur Incubator partagé peuvent publier une fois des packs versionnés à l'échelle de l'organisation (`maintainer+`/`superuser`) et les récupérer dans n'importe quel dépôt avec vérification de somme de contrôle SHA-256 + sécurité Layer 1 :

```bash
# Publier un pack canonique depuis .spechatch/packs/acme-security/ vers l'Incubator
spechatch agents push acme-security --version 1.0.0 --description "Org security rules"

# Lister les packs d'organisation publiés sur l'Incubator
spechatch agents registry

# Récupérer dans un autre dépôt et compiler immédiatement vers tous les IDE configurés
spechatch agents pull acme-security --sync
```

### Rechercher dans les marketplaces communautaires (par ex. `sickn33/agentic-awesome-skills`)

Vous pouvez aussi rechercher à la demande dans n'importe quel dépôt GitHub public de skills via `--source` (sans alourdir votre recherche par défaut) :

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search sur sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 6. Sandboxes OS Sans Tokens & Pont MCP (`E-0007`)

Les règles de prompt comme *"ne lis jamais `~/.ssh` ou `.env`"* consomment des tokens de contexte à chaque tour et ne sont appliquées que de manière souple. SpecHatch vous permet de déplacer ces frontières vers des **fichiers de sandbox sans tokens appliqués par l'OS et l'IDE**, tout en conservant `spechatch mcp` comme pont côté hôte pour la synchronisation Incubator :

```bash
# 1. Configurer la politique de sandbox canonique en CLI (avec autocomplétion shell)
spechatch config set sandbox.enabled true
spechatch config add sandbox.targets claude-code cursor codex jetbrains vscode
spechatch config set sandbox.network.mode allowlist
spechatch config add sandbox.network.allowed_domains pypi.org github.com

# 2. Prévisualiser les diffs et compiler les fichiers sandbox/ignore natifs des IDE (zéro token de prompt)
spechatch sandbox compile --dry-run
spechatch sandbox compile

# 3. Vérifier l'absence de dérive, les prérequis OS et la sûreté des configurations sandbox
spechatch sandbox compile --check
spechatch security audit --category workspace
spechatch doctor --skip-remote
```

- **Cibles locales au dépôt :** `.claude/settings.json` (`claude-code`), `.cursor/sandbox.json` (`cursor`), `.codex/config.toml` (`codex`), `.aiignore` (`jetbrains` — plus `--global` optionnel `~/.junie/allowlist.json`) et `.vscode/settings.json` (`vscode`).
- **Google Antigravity :** Antigravity conserve volontairement sa sandbox de terminal hors du dépôt afin qu'un dépôt non fiable ne puisse pas l'affaiblir. Configurez-la globalement dans `~/.gemini/antigravity-cli/settings.json` (`enableTerminalSandbox: true`) ou par projet dans l'interface Antigravity sous **Settings > Projects**, tout en continuant d'utiliser `spechatch mcp` pour synchroniser Incubator même depuis un terminal sandbox sans réseau.

---

## Étapes suivantes

- **[Configuration du serveur Incubator](/fr/guides/incubator-setup/)** — Déployez le serveur Incubator multi-projets partagé avec RBAC et identifiants atomiques.
- **[Webhooks & Notifications](/fr/guides/webhooks-and-notifications/)** — Acheminez en temps réel les événements de cycle de vie des agents et spécifications vers Slack, Discord ou Teams.
