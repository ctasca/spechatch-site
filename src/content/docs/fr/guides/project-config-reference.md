---
title: "Référence spechatch.project.yml"
description: "Référence spechatch.project.yml : chemins, compteurs, lanceurs de tests (Python, JS, React, PHP, Rust), hooks, agents, commandes et sécurité."
---
`spechatch.project.yml` est la source de vérité unique pour l'organisation du développement piloté par les spécifications (SDD) d'un dépôt, les compteurs d'identifiants monotones, les exécuteurs de tests, les statuts de cycle de vie, les hooks, les packs d'agents IA, les points d'entrée de commandes canoniques et les scanners de sécurité Layer 2.


---

## Comment `spechatch` localise le fichier de configuration

Par défaut, `spechatch` lit `spechatch.project.yml` dans le répertoire de travail courant. Vous pouvez surcharger son chemin de deux façons (par ordre de priorité décroissante) :

1. Option CLI : `spechatch --config path/to/spechatch.project.yml <command>`
2. Variable d'environnement : `SPECHATCH_CONFIG=path/to/spechatch.project.yml`

Générez un fichier de départ avec `spechatch init` ou remplissez-le automatiquement à partir de la stack détectée dans votre dépôt avec `spechatch init --scan --auto-packs`.

---

## Table des matières

- [Métadonnées de base](#1-métadonnées-de-base)
- [`paths` — Emplacements des répertoires et fichiers](#2-paths--emplacements-des-répertoires-et-fichiers)
- [`artifacts` — Agencement des fichiers par type](#3-artifacts--agencement-des-fichiers-par-type)
- [`counters` — Séquences d'identifiants monotones](#4-counters--séquences-didentifiants-monotones)
- [`tests` — Exigences de tests et exécuteurs multi-langages](#5-tests--exigences-de-tests-et-exécuteurs-multi-langages)
  - [Recettes par langage (Python, JavaScript, React, PHP, Rust)](#recettes-par-langage-pour-testsrunners)
  - [Configurer plusieurs `tests.runners` (Polyglotte / Monorepo)](#configurer-plusieurs-testsrunners-polyglotte--monorepo)
- [`statuses` — Cycle de vie des specs et jalons humains](#6-statuses--cycle-de-vie-des-specs-et-jalons-humains)
- [`hooks` — Commandes d'automatisation du cycle de vie](#7-hooks--commandes-dautomatisation-du-cycle-de-vie)
- [`agents` — Skills et packs de règles multi-IDE](#8-agents--skills-et-packs-de-règles-multi-ide)
- [`commands` — Points d'entrée de commandes canoniques](#9-commands--points-dentrée-de-commandes-canoniques)
- [`security` — Scanners de sécurité externes Layer 2](#10-security--scanners-de-sécurité-externes-layer-2)
- [Exemple complet annoté](#11-exemple-complet-annoté)

---

## 1. Métadonnées de base

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `schema_version` | `1` (entier littéral) | `1` | Version du schéma de `spechatch.project.yml`. Doit valoir `1`. |
| `project` | `str` (longueur min 1) | *(requis)* | Slug du projet utilisé dans les feuilles de route, constitutions, URL Incubator et préfixes de secrets dérivés. |
| `secret_prefix` | `str \| null` | Dérivé automatiquement de `project` | Préfixe de variable d'environnement en majuscules (`^[A-Z][A-Z0-9_]*$`) utilisé par `spechatch secret` pour isoler les identifiants par projet (par ex. `SPECHATCH_MYAPP_API_KEY`). |
| `locale` | `str` | `"en-US"` | Locale BCP 47 par défaut pour les modèles de spécifications, la constitution et `ROADMAP.md` (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). Surchargée par `--lang` ou `SPECHATCH_LOCALE`. |
| `mode` | `"advisory" \| "strict"` | `"strict"` | Mode d'application de la gouvernance. En mode `strict`, `spechatch verify` échoue (sortie `1`) en cas de dérive, de liens de tests manquants ou de marqueurs `[NEEDS CLARIFICATION]` non résolus sur les specs `clarified`. En mode `advisory`, les constats sont signalés comme avertissements. |

```yaml
schema_version: 1
project: acme-platform
secret_prefix: ACME_PLATFORM
locale: en-US
mode: strict
```

---

## 2. `paths` — Emplacements des répertoires et fichiers

Contrôle où `spechatch` lit et écrit les spécifications, la constitution, la feuille de route et les surcharges de modèles personnalisés.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `paths.specs_dir` | `str` | `"specs"` | Répertoire racine contenant toutes les spécifications. |
| `paths.decisions_dir` | `str \| null` | `"specs/decisions"` | Répertoire contenant les documents autonomes de décisions d'architecture (`DEC-0001-<slug>.md` ; par défaut `<paths.specs_dir>/decisions`). |
| `paths.lessons_dir` | `str \| null` | `"specs/lessons"` | Répertoire contenant les leçons apprises rétrospectives autonomes (`LL-0001-<slug>.md` ; par défaut `<paths.specs_dir>/lessons`). |
| `paths.constitution_file` | `str` | `"specs/constitution.md"` | Chemin vers la constitution du projet générée par `spechatch constitute` et exposée via `spechatch://constitution`. |
| `paths.roadmap_file` | `str` | `"specs/ROADMAP.md"` | Chemin vers la feuille de route déterministe écrite par `spechatch roadmap sync`. |
| `paths.changelog_file` | `str` | `"CHANGELOG.md"` | Chemin vers le fichier Keep a Changelog écrit par `spechatch changelog` et la synchronisation automatique optionnelle (`changelog.auto_sync`). |
| `paths.templates_dir` | `str` | `".spechatch/templates"` | Répertoire optionnel des surcharges de modèles Markdown personnalisés (vérifié avant les modèles localisés intégrés par `spechatch new` et `spechatch inspect`). |
| `paths.kinds` | `dict[str, str]` | Voir ci-dessous | Associe chaque type (`kind`) de spécification à son sous-dossier relatif à `paths.specs_dir` (`"."` place les specs directement sous `specs_dir`). |

Valeurs par défaut de `paths.kinds` :

```yaml
paths:
  specs_dir: specs
  constitution_file: specs/constitution.md
  roadmap_file: specs/ROADMAP.md
  changelog_file: CHANGELOG.md
  templates_dir: .spechatch/templates
  kinds:
    epic: epics
    spec: .
    bugfix: bugfixes
    hotfix: hotfixes
    brainstorm: brainstorms
    nice-to-have: nice-to-have
    code-review: reviews
```

---

## 3. `artifacts` — Agencement des fichiers par type

Définit si chaque type (`kind`) de spécification est créé comme un **répertoire multi-fichiers** ou un **fichier Markdown unique**.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `artifacts.<kind>` | `list[str]` | Voir ci-dessous | Liste des noms de fichiers à générer dans `<specs_dir>/<kind_dir>/<id>-<slug>/` (par ex. `["specification.md", "plan.md", "tasks.md"]`), ou `["single"]` pour créer un fichier unique `<id>-<slug>.md`. Également vérifié par `spechatch inspect`. |

```yaml
artifacts:
  spec:
    - specification.md
    - plan.md
    - tasks.md
  epic:
    - EPIC.md
  bugfix: [single]
  hotfix: [single]
  brainstorm: [single]
  nice-to-have: [single]
  code-review: [single]
```

---

## 4. `counters` — Séquences d'identifiants monotones

Contrôle la manière dont `spechatch new` (et `spechatch promote`) formate et incrémente les identifiants de spécifications localement et sur l'Incubator.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `counters.<name>.counter` | `str \| null` | `null` | Référence optionnelle vers une autre clé de compteur (par ex. `spec` pointe vers `global` afin que les specs partagent la séquence `000001`). Doit référencer une clé existante dans `counters`. |
| `counters.<name>.prefix` | `str \| null` | `""` / `"E-"` / `"BUG-"` / etc. | Préfixe textuel ajouté devant le numéro formaté (par ex. `BUG-`, `HF-`, `E-`). |
| `counters.<name>.start` | `int \| null` (`>= 0`) | `1` | Valeur entière initiale pour le premier identifiant alloué. |
| `counters.<name>.pad` | `int \| null` (`>= 1`) | `6` (`global`) / `4` (autres) | Largeur de remplissage par zéros (par ex. `pad: 4` avec `prefix: "BUG-"` produit `BUG-0001`). |
| `counters.<name>.step` | `int \| null` (`>= 1`) | `1` | Pas d'incrément entre deux identifiants consécutifs. |

```yaml
counters:
  global:
    prefix: ""
    start: 1
    pad: 6
    step: 1
  spec:
    counter: global
  epic:
    counter: epic
    prefix: E-
    start: 1
    pad: 4
    step: 1
  bugfix:
    counter: bugfix
    prefix: BUG-
    start: 1
    pad: 4
    step: 1
```

---

## 5. `tests` — Exigences de tests et exécuteurs multi-langages

Définit quels types de spécifications exigent des liens de tests automatisés et comment `spechatch test` exécute vos suites de tests pour produire du JUnit XML permettant l'attribution de santé par spécification.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `tests.required` | `list[str]` | `["epic", "spec", "bugfix", "hotfix", "code-review"]` | Types de spécifications devant déclarer `tests.files` (et réussir leurs tests avant de passer à `done` en mode `strict`). |
| `tests.optional` | `list[str]` | `["brainstorm", "nice-to-have"]` | Types de spécifications pour lesquels les tests liés sont optionnels. |
| `tests.runners` | `dict[str, TestRunnerConfig]` | `{}` | Entrées nommées d'exécuteurs de tests lancées par `spechatch test` et `spechatch_test_run`. |
| `tests.runners.<name>.command` | `str` | *(requis par exécuteur)* | Commande shell pour lancer l'exécuteur. Prend en charge deux variables : `{report}` (renseignée automatiquement avec un chemin de fichier JUnit XML temporaire correctement protégé pour l'OS) et `{targets}` (développée lors du ciblage de fichiers de test précis). |

### Fonctionnement de `tests.runners` à l'exécution

Lorsque vous exécutez `spechatch test` (ou l'outil MCP `spechatch_test_run`) :

1. `spechatch` crée un répertoire temporaire et assigne à chaque exécuteur configuré un chemin de fichier JUnit XML dédié (`<tmpdir>/<runner_name>.xml`) substitué dans `{report}`.
2. Il lance chaque exécuteur configuré (ou un seul lorsque vous passez `--runner <name>`).
3. Il analyse tous les rapports JUnit XML générés, fusionne les cas de test et attribue les compteurs de succès/échec à chaque spécification déclarant des chemins correspondants sous `tests.files` (ou `tests.<runner_name>`) dans son frontmatter YAML.
4. Lorsque `--remote` ou `SPECHATCH_INCUBATOR_AUTO_SYNC=true` est actif, il ingère la santé attribuée de chaque spécification (`healthy` / `regressed`) dans l'Incubator.

### Recettes par langage pour `tests.runners`

#### Python (`pytest`)
```yaml
tests:
  runners:
    pytest:
      command: "uv run pytest {targets} --junitxml={report}"
```

#### JavaScript / TypeScript (`vitest` ou `jest`)
```yaml
tests:
  runners:
    # Vitest (rapporteur JUnit intégré — aucun paquet supplémentaire)
    vitest:
      command: "npx vitest run {targets} --reporter=junit --outputFile={report}"

    # Ou Jest (nécessite jest-junit : npm i -D jest-junit)
    jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest {targets} --reporters=default --reporters=jest-junit"
```

#### React (Vitest + React Testing Library, ou Jest + React Testing Library)
```yaml
tests:
  runners:
    # Vite + React + Testing Library (recommandé)
    react-vitest:
      command: "pnpm --filter web exec vitest run {targets} --reporter=junit --outputFile={report}"

    # Ou Create React App / Next.js + Jest + jest-junit
    react-jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest --config apps/web/jest.config.ts {targets} --reporters=jest-junit"
```

#### PHP (`PHPUnit` ou `Pest`)
```yaml
tests:
  runners:
    # PHPUnit (option --log-junit intégrée)
    phpunit:
      command: "vendor/bin/phpunit {targets} --log-junit {report}"

    # Ou Pest PHP (option --log-junit intégrée)
    pest:
      command: "vendor/bin/pest {targets} --log-junit={report}"
```

#### Rust (`cargo-nextest` ou `cargo2junit`)
```yaml
tests:
  runners:
    # cargo-nextest (recommandé — JUnit XML natif via .config/nextest.toml ou --profile ci)
    # À associer à un profil ou copier le fichier JUnit vers {report} :
    rust:
      command: "cargo nextest run --profile ci && cp target/nextest/ci/junit.xml {report}"

    # Ou cargo test standard redirigé vers cargo2junit :
    cargo-junit:
      command: "cargo test -- -Z unstable-options --format json | cargo2junit > {report}"
```

### Configurer plusieurs `tests.runners` (Polyglotte / Monorepo)

Vous pouvez déclarer autant d'exécuteurs que nécessaire sous `tests.runners`. `spechatch test` exécute **tous ces exécuteurs** et fusionne leurs résultats JUnit XML en un seul rapport unifié de santé par spécification — ou vous pouvez isoler une seule suite avec `--runner <name>` :

```yaml
tests:
  required: [epic, spec, bugfix, hotfix, code-review]
  optional: [brainstorm, nice-to-have]
  runners:
    api-pytest:
      command: "uv run pytest services/api/tests {targets} --junitxml={report}"
    web-react:
      command: "pnpm --dir apps/web exec vitest run {targets} --reporter=junit --outputFile={report}"
    billing-php:
      command: "vendor/bin/phpunit services/billing/tests {targets} --log-junit {report}"
    worker-rust:
      command: "cargo nextest run --manifest-path services/worker/Cargo.toml --profile ci && cp services/worker/target/nextest/ci/junit.xml {report}"
```

```bash
# Exécuter LES 4 suites et attribuer les résultats à toutes les specs
spechatch test

# Exécuter uniquement la suite de tests React
spechatch test --runner web-react

# Exécuter uniquement la suite PHP et envoyer les résultats à l'Incubator
spechatch test --runner billing-php --remote
```

Dans le frontmatter YAML de chaque spécification, listez les fichiers de test détenus par cette spécification — `spechatch` les fait correspondre quel que soit l'exécuteur qui les a lancés :

```yaml
tests:
  required: true
  files:
    - services/api/tests/test_checkout.py
    - apps/web/src/components/CheckoutForm.test.tsx
```

---

## 6. `statuses` — Cycle de vie des specs et jalons humains

Définit les statuts valides, leurs catégories, les indicateurs de contrôle, les transitions autorisées et les restrictions par type.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `statuses.default` | `str` | `"draft"` | Statut initial attribué par `spechatch new`. Doit exister dans `statuses.definitions`. |
| `statuses.definitions` | `dict[str, StatusDefinition]` | 9 statuts intégrés | Dictionnaire nom de statut → objet de règles (voir ci-dessous). |
| `statuses.definitions.<name>.category` | `"open" \| "active" \| "complete" \| "closed"` | *(requis)* | Catégorie de cycle de vie utilisée par `spechatch context`, `spechatch roadmap` et `spechatch inspect --active-only` (`complete` et `closed` sont considérés comme terminaux). |
| `statuses.definitions.<name>.requires_test` | `bool` | `false` (`true` sur `done`) | Exige des fichiers de test liés et des tests au vert avant d'atteindre ce statut. |
| `statuses.definitions.<name>.requires_no_ambiguity` | `bool` | `false` (`true` sur `clarified`) | Rejette les marqueurs `[NEEDS CLARIFICATION]` non résolus lors de `spechatch verify` et `spechatch clarify`. |
| `statuses.definitions.<name>.requires_human_approval` | `bool` | `false` (`true` sur `approved`, `done`) | Impose une approbation exclusivement humaine (`spechatch approve`) lorsque le RBAC Incubator est activé. |
| `statuses.transitions` | `dict[str, list[str]]` | `{}` | Liste blanche explicite optionnelle de machine à états (`from_status: [allowed_next_statuses...]`). Vide `{}` autorise toute transition définie. |
| `statuses.by_kind` | `dict[str, list[str]]` | `{}` | Sous-ensemble optionnel de statuts autorisés par type de spécification. Chaque statut listé doit exister dans `statuses.definitions`. |

```yaml
statuses:
  default: draft
  definitions:
    draft:
      category: open
    clarified:
      category: open
      requires_no_ambiguity: true
    approved:
      category: open
      requires_human_approval: true
    in_progress:
      category: active
    in_review:
      category: active
    blocked:
      category: active
    done:
      category: complete
      requires_test: true
      requires_human_approval: true
    deferred:
      category: closed
    abandoned:
      category: closed
  transitions:
    draft: [clarified, abandoned]
    clarified: [approved, draft]
    approved: [in_progress, deferred]
  by_kind:
    brainstorm: [draft, done, deferred, abandoned]
```

---

## 7. `hooks` — Commandes d'automatisation du cycle de vie

Commandes shell exécutées automatiquement avant ou après la génération d'une spécification par `spechatch new` (ignorables avec `--no-hooks`).

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `hooks.before-spec` | `list[HookCommand]` | `[]` | Commandes exécutées **avant** la création d'une nouvelle spécification. Un code de sortie non nul annule la création. |
| `hooks.after-spec` | `list[HookCommand]` | `[]` | Commandes exécutées **après** la création d'une nouvelle spécification. |
| `hooks.<event>[].command` | `str` | *(requis)* | Commande shell à exécuter (reçoit des variables d'environnement de contexte telles que `SPECHATCH_SPEC_ID`, `SPECHATCH_SPEC_KIND`). |
| `hooks.<event>[].kinds` | `list[str] \| null` | `null` (tous les types) | Filtre optionnel restreignant le hook à des types de spécifications précis (par ex. `["spec", "epic"]`). |

```yaml
hooks:
  before-spec:
    - command: "git diff --quiet"
      kinds: [spec, epic]
  after-spec:
    - command: "spechatch roadmap sync"
```

---

## 8. `agents` — Skills et packs de règles multi-IDE

Contrôle quels assistants de codage IA reçoivent les skills et règles synchronisés lors de `spechatch agents sync` (ou `spechatch rules sync` / `spechatch skills sync`).

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `agents.targets` | `list[str]` | `["antigravity", "cursor"]` | Cibles IDE activées : `antigravity`, `cursor`, `claude`, `codex`, `copilot`. |
| `agents.skills` | `list[str]` | `["spechatch-driven-development", "spechatch-context", "spechatch-sync-cursor"]` | Noms des packs de skills intégrés ou personnalisés à installer dans les dossiers de skills cibles. |
| `agents.rule_packs` | `list[str]` | `["spechatch-core"]` | Noms des packs de règles intégrés ou personnalisés à installer dans les dossiers de règles cibles. |
| `agents.pack_dirs` | `list[str]` | `[".spechatch/packs"]` | Répertoires locaux ou partagés explorés pour les skills et packs de règles personnalisés / d'équipe (Niveau 3). |
| `agents.marketplaces` | `list[str]` | `[]` | Dépôts GitHub publics (`"owner/repo"`, `"owner/repo@ref"`) ou URL d'index JSON de marketplaces interrogés par `spechatch agents market search`. |
| `agents.compiler` | `AgentCompilerConfig` | *(voir ci-dessous)* | Paramètres opt-in du Compilateur universel de règles et skills d'agents (`E-0003`). |
| `agents.compiler.enabled` | `bool` | `false` | Active explicitement le Compilateur d'agents universel lors de `spechatch agents sync`. À `false`, le comportement historique de synchronisation des packs reste 100 % inchangé. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Répertoire canonique hébergeant les règles projet autonomes (`<source_dir>/rules/*.md`) et skills (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | À `true`, les répertoires cibles IDE compilés sont destinés à être ignorés par Git et compilés localement par chaque développeur. |
| `agents.compiler.security_gate` | `bool` | `true` | Exécute les vérifications de sécurité Layer 1 (secrets, Unicode masqué, motifs d'injection de prompts) sur les règles et skills canoniques avant d'émettre les fichiers cibles. |

```yaml
agents:
  targets: [antigravity, cursor, claude, codex, copilot]
  skills:
    - spechatch-driven-development
    - spechatch-context
    - spechatch-domain-driven-design
  rule_packs:
    - spechatch-core
    - python-uv
    - domain-driven-design
  pack_dirs:
    - .spechatch/packs
  compiler:
    enabled: true
    source_dir: .spechatch/agents
    gitignore_targets: false
    security_gate: true
```

---

## 9. `commands` — Points d'entrée de commandes canoniques

Déclare les exécuteurs de tâches canoniques de votre dépôt (`Makefile`, `justfile`, scripts `package.json`, etc.) afin que `spechatch constitute` et `spechatch agents sync` génèrent des garde-fous ordonnant aux agents IA d'exécuter les cibles canoniques au lieu des outils bruts sous-jacents.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `commands.strict` | `bool` | `false` | À `true`, les règles d'agents générées interdisent strictement d'invoquer les outils bruts listés dans `forbid_raw`. |
| `commands.entrypoints` | `list[CommandEntrypointConfig]` | `[]` | Liste des points d'entrée de commandes déclarés. |
| `commands.entrypoints[].name` | `str` | *(requis)* | Identifiant du point d'entrée (par ex. `make`, `just`, `npm`). |
| `commands.entrypoints[].file` | `str` | *(requis)* | Chemin vers le manifeste du point d'entrée (par ex. `Makefile`, `justfile`). |
| `commands.entrypoints[].invoke` | `str` | *(requis)* | Préfixe de commande utilisé pour invoquer les cibles (par ex. `make`, `just`, `pnpm run`). |
| `commands.entrypoints[].forbid_raw` | `list[str]` | `[]` | Binaires CLI bruts que les agents ne doivent pas invoquer directement (par ex. `["pytest", "ruff", "mypy"]`). |
| `commands.entrypoints[].targets` | `dict[str, CommandTargetConfig]` | `{}` | Dictionnaire nom de cible → métadonnées. |
| `commands.entrypoints[].targets.<t>.description` | `str` | `""` | Résumé lisible par l'humain de ce que fait la cible. |
| `commands.entrypoints[].targets.<t>.require_confirmation` | `bool` | `false` | Demande aux agents IA de solliciter une confirmation humaine avant d'exécuter cette cible (par ex. `make check` ou `make deploy`). |

```yaml
commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: make
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test:
          description: Run test suite
        lint:
          description: Run linters and format checks
        check:
          description: Run full quality gate (lint, typecheck, test)
          require_confirmation: true
```

---

## 10. `security` — Scanners de sécurité externes Layer 2

Configure les scanners de sécurité externes propres au projet orchestrés par `spechatch security scan` (et l'outil MCP `spechatch_security(mode="scan")`), avec export unifié JSON et SARIF 2.1.0.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `security.fail_on` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Seuil de sévérité minimum par défaut entraînant la sortie `1` de `spechatch security scan` (surchargeable via `--fail-on`). |
| `security.scanners` | `dict[str, SecurityScannerConfig]` | `{}` | Définitions nommées des scanners de sécurité externes. |
| `security.scanners.<name>.command` | `str` (longueur min 1) | *(requis)* | Commande shell exécutée depuis la racine du dépôt. |
| `security.scanners.<name>.format` | `"ruff-json" \| "pip-audit-json" \| "npm-audit-json" \| "bandit-json" \| "sarif" \| "exit-code"` | `"exit-code"` | Analyseur de sortie utilisé pour normaliser les constats en éléments `SecurityFinding`. Utilisez `"exit-code"` pour toute CLI personnalisée (`gitleaks`, `trivy`, `cargo-audit`, etc.). |
| `security.scanners.<name>.severity` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Sévérité de repli attribuée aux échecs `exit-code` ou aux constats dépourvus de champ de sévérité explicite. |
| `security.scanners.<name>.timeout_seconds` | `int` (`>= 1`) | `300` | Délai d'expiration d'exécution par scanner en secondes. |

```yaml
security:
  fail_on: high
  scanners:
    ruff-security:
      command: "uv run ruff check --select S --output-format json"
      format: ruff-json
      severity: medium
      timeout_seconds: 120
    pip-audit:
      command: "uv run pip-audit --format json"
      format: pip-audit-json
      severity: high
    gitleaks:
      command: "gitleaks detect --no-git --exit-code 1"
      format: exit-code
      severity: critical
```

---

## 11. `sandbox` — Politique Canonique de Sandbox IDE

Définit une politique de sandbox optionnelle sans tokens, compilée par `spechatch sandbox compile` vers les fichiers natifs de sandbox et d'exclusion pour `claude-code`, `cursor`, `codex`, `jetbrains` et `vscode`.

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `sandbox.enabled` | `bool` | `false` | Interrupteur optionnel pour `spechatch sandbox compile`. |
| `sandbox.fail_if_unavailable` | `bool` | `true` | Exige un échec strict si les primitives sandbox OS sont indisponibles (utilisé par Claude Code). |
| `sandbox.writable_paths` | `list[str]` | `["."]` | Chemins accessibles en écriture dans la sandbox. |
| `sandbox.deny_read` | `list[str]` | `["~/.config/spechatch/.env", ".spechatch/.env", ".env", ".env.*", "~/.ssh", "~/.aws"]` | Chemins/globs interdits en lecture aux agents (compilés dans `.claude/settings.json` et `.aiignore`). |
| `sandbox.deny_write` | `list[str]` | `[]` | Chemins/globs explicitement interdits en écriture. |
| `sandbox.network.mode` | `"none" \| "allowlist" \| "full"` | `"none"` | Politique réseau sortante pour les commandes shell en sandbox. |
| `sandbox.network.allowed_domains` | `list[str]` | `[]` | Domaines autorisés lorsque `sandbox.network.mode` vaut `"allowlist"`. |
| `sandbox.deny_env_vars` | `list[str]` | `[]` | Variables d'environnement sensibles masquées dans les shells sandbox. |
| `sandbox.allowed_executables` | `list[str]` | `[]` | Commandes pré-approuvées pour les listes blanches de terminal (VS Code et liste `--global` Junie). |
| `sandbox.targets` | `list[str]` | `[]` | Cibles IDE activées : `claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`. |

```yaml
sandbox:
  enabled: true
  fail_if_unavailable: true
  writable_paths: ["."]
  deny_read:
    - "~/.config/spechatch/.env"
    - ".spechatch/.env"
    - ".env"
    - ".env.*"
    - "~/.ssh"
    - "~/.aws"
  network:
    mode: allowlist
    allowed_domains: [pypi.org, github.com]
  targets: [claude-code, cursor, codex, jetbrains, vscode]
```

---

## 11b. `changelog` — Synchronisation automatique optionnelle de `CHANGELOG.md`

Contrôle si `spechatch roadmap sync` et `spechatch version bump` (ainsi que les outils MCP `spechatch_roadmap_sync` et `spechatch_version`) régénèrent automatiquement `paths.changelog_file` et si `spechatch verify` signale la dérive du changelog (`changelog_drift`).

| Clé | Type | Défaut | Description |
| :--- | :--- | :--- | :--- |
| `changelog.auto_sync` | `bool` | `false` | Lorsque `true`, `roadmap sync` et `version bump` régénèrent `paths.changelog_file` (surchargeable par invocation via `--changelog` / `--no-changelog`) et `spechatch verify` signale les changelogs obsolètes (`changelog_drift`). |

```yaml
changelog:
  auto_sync: true
```

---

## 12. Exemple complet annoté

```yaml
schema_version: 1
project: acme-platform
secret_prefix: ACME_PLATFORM
locale: en-US
mode: strict

paths:
  specs_dir: specs
  constitution_file: specs/constitution.md
  roadmap_file: specs/ROADMAP.md
  changelog_file: CHANGELOG.md
  templates_dir: .spechatch/templates
  kinds:
    epic: epics
    spec: .
    bugfix: bugfixes
    hotfix: hotfixes
    brainstorm: brainstorms
    nice-to-have: nice-to-have
    code-review: reviews

artifacts:
  spec: [specification.md, plan.md, tasks.md]
  epic: [EPIC.md]
  bugfix: [single]
  hotfix: [single]
  brainstorm: [single]
  nice-to-have: [single]
  code-review: [single]

counters:
  global: { prefix: "", start: 1, pad: 6, step: 1 }
  epic: { counter: epic, prefix: "E-", start: 1, pad: 4, step: 1 }
  spec: { counter: global }
  bugfix: { counter: bugfix, prefix: "BUG-", start: 1, pad: 4, step: 1 }
  hotfix: { counter: hotfix, prefix: "HF-", start: 1, pad: 4, step: 1 }
  brainstorm: { counter: brainstorm, prefix: "BS-", start: 1, pad: 4, step: 1 }
  nice-to-have: { counter: nice-to-have, prefix: "NTH-", start: 1, pad: 4, step: 1 }
  code-review: { counter: code-review, prefix: "CR-", start: 1, pad: 4, step: 1 }

tests:
  required: [epic, spec, bugfix, hotfix, code-review]
  optional: [brainstorm, nice-to-have]
  runners:
    pytest:
      command: "uv run pytest {targets} --junitxml={report}"
    web-vitest:
      command: "pnpm --dir apps/web exec vitest run {targets} --reporter=junit --outputFile={report}"

statuses:
  default: draft
  definitions:
    draft: { category: open }
    clarified: { category: open, requires_no_ambiguity: true }
    approved: { category: open, requires_human_approval: true }
    in_progress: { category: active }
    in_review: { category: active }
    blocked: { category: active }
    done: { category: complete, requires_test: true, requires_human_approval: true }
    deferred: { category: closed }
    abandoned: { category: closed }
    wont_fix: { category: closed }

hooks:
  after-spec:
    - command: "spechatch roadmap sync"

agents:
  targets: [antigravity, cursor, claude, codex, copilot]
  skills: [spechatch-driven-development, spechatch-context, spechatch-sync-cursor]
  rule_packs: [spechatch-core, python-uv]
  pack_dirs: [.spechatch/packs]

commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: make
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test: { description: "Run test suite" }
        check: { description: "Run full quality gate", require_confirmation: true }

security:
  fail_on: high
  scanners:
    ruff-security:
      command: "uv run ruff check --select S --output-format json"
      format: ruff-json
      severity: medium
      timeout_seconds: 120

verify:
  live_spec_drift: false   # contrôles opt-in living_spec_drift et spec_scope_creep (défaut : false)
  strict_scope: false      # élève les avertissements spec_scope_creep en erreurs (défaut : false)
  lint_tests: false        # linting statique polyglotte anti-fake-green des tests (Python, JS/TS, Go, Rust, PHP)
  invalidation_depth: direct  # profondeur d'invalidation amont depends_on : 'direct' (par défaut) ou 'transitive'
  block_stale_done: false  # bloque le passage en 'done' des specs stale jusqu'à `spechatch revalidate` (par défaut : false)
  max_attempts: 5          # tentatives max de la boucle de réparation avant verdict='exhausted' (par défaut : 5)
  stall_threshold: 2       # tentatives bloquées consécutives avant verdict='blocked' / needs_human (par défaut : 2)
  coverage: "off"          # détecteur de couverture de code orphelin/sans spec : 'off' (défaut), 'warn' ou 'strict'
  coverage_ignore:         # globs polyglottes exclus des contrôles de couverture de code orphelin
    - specs/**
    - docs/**
    - "*.md"
    - uv.lock
    - package-lock.json
    - yarn.lock
    - pnpm-lock.yaml
    - Cargo.lock
    - go.sum
    - composer.lock
    - .github/**
    - .agents/**
    - .cursor/**
    - .claude/**
    - .gitignore
    - LICENSE
```

---

## Variables d'environnement (`SPECHATCH_*`)

Toute la configuration d'exécution est chargée via `SpechatchSettings` (`pydantic-settings` dans `src/spechatch/settings.py`) selon une priorité stricte par couche :

1. **Variables d'environnement du processus** (priorité la plus élevée — CI/CD, Docker)
2. **`.spechatch/.env` local au dépôt** (`spechatch secret ... --local`, automatiquement ignoré par Git)
3. **`.env` à la racine du dépôt**
4. **`~/.config/spechatch/.env` global utilisateur** (par défaut pour `spechatch secret ...`)

Dans chaque couche, la variable préfixée par projet `SPECHATCH_<SECRET_PREFIX>_<KEY>` surcharge la variable partagée `SPECHATCH_<KEY>`. Lorsqu'il est exécuté dans un répertoire de projet, `load_settings()` détecte automatiquement `secret_prefix` depuis `spechatch.project.yml`.

Voir [.env.example](https://github.com/ctasca/spechatch/blob/main/.env.example) pour un modèle prêt à copier.

| Variable | Défaut | Description |
| :--- | :--- | :--- |
| `SPECHATCH_URL` | `http://127.0.0.1:8787` | URL de base du serveur Incubator utilisée par les commandes CLI. |
| `SPECHATCH_TIMEOUT` | `30.0` | Délai d'expiration HTTP en secondes pour les appels vers l'Incubator (à augmenter pour le réveil des bases cloud scale-to-zero ou les ingestions massives de tests ; surchargé par `--timeout`). |
| `SPECHATCH_CONFIG` | `spechatch.project.yml` | Chemin par défaut du fichier de configuration du projet. |
| `SPECHATCH_LOCALE` | *(non défini ; repli sur `locale` du projet / `en-US`)* | Surcharge de locale BCP 47 pour les modèles et la feuille de route générés (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). |
| `SPECHATCH_AUTHOR` | *(non défini)* | Identifiant d'auteur par défaut prérempli dans `authors:` du frontmatter par `spechatch new` et `spechatch_new_spec` (surchargé par `--author`). |
| `SPECHATCH_AGENT_TARGETS` | *(non défini)* | Liste personnelle séparée par des virgules de cibles IDE (ex. `cursor,claude,windsurf`) utilisée par `spechatch agents sync` lorsque `agents.compiler.gitignore_targets: true` (surchargé par `--targets`). |
| `SPECHATCH_INCUBATOR_AUTO_SYNC` | `false` | Définir sur `true` afin que les commandes CLI (`new`, `promote`, `roadmap sync`, `step`, `test run`/`ingest`, `version` ; passer `--local` pour désactiver) et les outils MCP se synchronisent automatiquement avec l'Incubator (avertit et continue localement s'il est injoignable). |
| `SPECHATCH_MCP_PROFILE` | `full` | Profil d'exposition des outils MCP pour `spechatch mcp` : `full` (défaut, les 11 outils) ou `core` (5 outils essentiels du cycle de vie pour réduire l'empreinte des schémas dans le prompt ; surchargé par `--profile`). |
| `SPECHATCH_NO_SPINNER` | `false` | Définir sur `true` pour désactiver les indicateurs de progression interactifs CLI sur `stderr` (également désactivés automatiquement en CI, pipes et flux non-TTY). |
| `SPECHATCH_NO_UPDATE_CHECK` | `false` | Définir sur `true` pour désactiver les vérifications de mise à jour PyPI dans `spechatch doctor`, `spechatch status` et `spechatch_context`. |
| `SPECHATCH_API_KEY` | *(non défini)* | Clé API Bearer (`shk_...`) pour s'authentifier auprès de l'Incubator. |
| `SPECHATCH_API_TOKEN` | *(non défini)* | Alias hérité pour `SPECHATCH_API_KEY`. |
| `SPECHATCH_DATABASE_URL` | `sqlite:///spechatch.db` | PostgreSQL/Neon (`postgres://`/`postgresql://` → `postgresql+psycopg://`), MySQL/MariaDB (`mysql://`/`mariadb://` → `mysql+pymysql://`, requiert l'extra `[mysql]`), ou repli local SQLite. |
| `SPECHATCH_TABLE_PREFIX` | `spechatch_` | Préfixe de nom de table appliqué à toutes les tables SQLModel ainsi qu'à la table `alembic_version` d'Alembic pour une isolation sûre en base partagée. |
| `SPECHATCH_AUTH_ENABLED` | `true` | Impose les clés API Bearer, le RBAC par projet et les approbations de jalons réservées à `human` (défaut `true`) ; définir sur `false` ou passer `--allow-insecure-open-mode` pour le mode ouvert local individuel. |
| `SPECHATCH_ADMIN_USERNAME` | *(non défini)* | Nom d'utilisateur du superuser initial créé au démarrage du serveur. |
| `SPECHATCH_ADMIN_PASSWORD` | *(non défini)* | Mot de passe du superuser initial (haché avec Argon2id au démarrage). |
| `SPECHATCH_BOOTSTRAP_API_KEY` | *(non défini)* | Clé API initiale déterministe optionnelle `shk_...` pour le superuser créé au démarrage. |
| `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` | `3` | Regroupe `> N` webhooks `spec.regressed` / `spec.recovered` issus d'une même ingestion JUnit en une seule carte de synthèse (`0` désactive le regroupement). |
| `SPECHATCH_BOARD_SESSION_TTL_SECONDS` | `28800` | TTL par défaut du cookie de session Live Spec Board en secondes (`300`–`86400`, défaut 8h) lorsque `--ttl` n'est pas spécifié. |
| `SPECHATCH_BOARD_SESSION_SLIDING` | `true` | Active le renouvellement glissant (sliding) régulé lorsque le TTL restant du Live Spec Board passe sous 50 %. |
| `SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS` | `604800` | Durée de vie maximale absolue en secondes (`300`–`2592000`, défaut 7 jours) pour les sessions glissantes du Live Spec Board. |
