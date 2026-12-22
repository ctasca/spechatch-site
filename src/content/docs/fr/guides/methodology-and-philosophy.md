---
title: "Méthodologie & Philosophie"
description: "Pourquoi le développement piloté par les spécifications (specdriven.ai + TDD + BDD) maintient les humains et les agents IA de codage synchronisés."
---
`spechatch` n'est pas qu'une CLI ou une base de données — c'est un workflow d'ingénierie structuré fondé sur la méthodologie Spec-Driven Development (SDD) définie sur **[specdriven.ai](https://specdriven.ai/)**, combinée au **Test-Driven Development (TDD)** et au **Behavior-Driven Development (BDD)** pour les équipes modernes réunissant humains et agents IA.

> **Guides étape par étape :** [Premiers pas](/fr/guides/getting-started/) · [Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/) · [Configuration du serveur Incubator](/fr/guides/incubator-setup/) · [Webhooks & Notifications](/fr/guides/webhooks-and-notifications/) · [Référence CLI](/fr/guides/cli-reference/)

---

## 1. Pourquoi le SDD — Résoudre la synchronisation des équipes et des agents

Les assistants de codage IA ont rendu la génération de code 10x plus rapide — et ont rendu **la dérive, le désalignement et les hypothèses implicites** 10x plus faciles à introduire.

Lorsqu'une équipe s'appuie sur des prompts de chat éphémères :
- Le développeur A et le développeur B (ou deux agents IA en parallèle) prennent sans le savoir des décisions d'architecture contradictoires.
- Les exigences vivent dans des fils Slack ou des sessions de chat disparues plutôt que dans le contrôle de version.
- Personne ne sait quels tests prouvent réellement quelle fonctionnalité, ni quand un refactoring a silencieusement cassé un contrat antérieur.

**`spechatch` résout le problème de synchronisation d'équipe** en faisant des spécifications Markdown versionnées (et optionnellement du registre partagé multi-projets de l'Incubator) la **source de vérité vivante unique** :
- Chaque fonctionnalité, bugfix, hotfix et epic reçoit un identifiant monotone, un périmètre explicite, des critères d'acceptation testables ainsi qu'un suivi des fichiers et des tests associés.
- `specs/ROADMAP.md` et `CHANGELOG.md` sont générés de façon déterministe à partir des spécifications — jamais édités à la main.
- Au sein d'équipes multi-développeurs et multi-agents, l'Incubator coordonne les identifiants atomiques, les baux consultatifs avec TTL (`claim`), les files DAG d'epics (`epic next`) et les notifications temps réel Slack/Discord/Teams.

---

## 2. La réflexion d'ingénierie logicielle au cœur de chaque spécification

Dans `spechatch`, une spécification n'est **pas** de la paperasserie bureaucratique — c'est là où **la véritable ingénierie logicielle se fait avant d'écrire une seule ligne de code** :

- **Cadrage du problème et non-objectifs :** Imposer la clarté sur *pourquoi* on construit quelque chose et *ce qui est explicitement hors périmètre*.
- **Architecture et compromis (`plan.md`) :** Réfléchir en amont aux frontières de modules, contrats de données, concurrence, migrations, périmètres de sécurité et modes de défaillance.
- **Portail zéro ambiguïté (`[NEEDS CLARIFICATION]`) :** `spechatch test` et `spechatch verify` bloquent la promotion tant qu'il subsiste des marqueurs d'ambiguïté non résolus.
- **Exécution atomique (`tasks.md`) :** Découper l'implémentation en petites étapes vérifiables plutôt qu'en diffs gigantesques et impossibles à relire.

Le code devient une dérivation propre et vérifiable d'idées d'ingénierie solides — et non le résultat aléatoire d'un prompt.

---

## 3. Toujours avec l'humain dans la boucle pour les spécifications et le code

Les agents IA sont d'extraordinaires multiplicateurs de force pour rédiger des spécifications, explorer des bases de code, écrire des tests et implémenter des tâches atomiques — **mais les humains restent toujours responsables de l'intention architecturale, de la sécurité et des décisions de mise en production.**

`spechatch` applique le principe **Human-in-the-Loop** techniquement, et pas seulement par convention :

1. **Jalons humains explicites :** Les skills d'agents (`spechatch-driven-development`) marquent une pause pour revue humaine après la rédaction/clarification d'une spécification et avant la finalisation des commits ou merges.
2. **Distinction cryptographique des acteurs (`human` vs `agent` / `ci`) :** Dans les déploiements Incubator authentifiés (`SPECHATCH_AUTH_ENABLED=true`), l'enregistrement d'une approbation de jalon immuable (`spechatch approve` / `POST /approvals`) **exige une clé API `human`**. Toute tentative d'approbation avec une clé `agent` ou `ci` est rejetée avec `403 Forbidden`.
3. **Statuts soumis à validation humaine et cibles avec confirmation :** Les transitions vers `approved` et `done` sont soumises à approbation humaine, et les cibles de commandes lourdes ou sensibles (comme `make check` ou l'installation de paquets) peuvent exiger une confirmation humaine explicite (`require_confirmation: true`).

![Agent IA marquant une pause à un jalon humain pour obtenir une approbation explicite avant d'implémenter une spécification](/images/human-checkpoint.png)

---

## 4. L'importance du Blueprint (`spechatch create blueprint`)

Avant d'écrire vos dix premières spécifications, les équipes ont besoin d'une **carte de haut niveau** partagée du système. Commencer par un **Blueprint d'architecture** évite des optimisations locales qui entrent en conflit trois sprints plus tard.

`spechatch` inclut un générateur dédié qui fonctionne même avant `spechatch init` :

```bash
# Générer <slug>-blueprint.md à l'aide du modèle d'architecture intégré
spechatch create blueprint --name "Payments Platform"

# Ou écrire vers un chemin personnalisé
spechatch create blueprint --name "Payments Platform" --output docs/architecture-blueprint.md
```

Le blueprint intégré guide votre équipe sur :
- Le résumé exécutif, les objectifs et les non-objectifs
- L'architecture et les compromis de stack technique
- Les modèles de données, contrats d'API et garde-fous sécurité/ops
- L'organisation proposée du dépôt, la feuille de route par phases et les questions ouvertes

### Personnaliser le modèle de Blueprint

Chaque organisation possède son propre style de RFC ou d'Architecture Decision Record (ADR). `spechatch create blueprint` résout les modèles selon un ordre de priorité strict :

1. **Option explicite :** `--template path/to/custom-blueprint.md`
2. **Surcharge locale au dépôt :** `.spechatch/templates/blueprint.md` (versionnée dans Git pour que toute l'équipe partage exactement la même structure)
3. **Modèle par défaut intégré**

Tous les modèles personnalisés prennent automatiquement en charge la substitution sécurisée des variables `{{name}}`, `{{slug}}`, `{{project}}` et `{{date}}`.

---

## 5. Documentation vivante avec des critères d'acceptation BDD `GIVEN / WHEN / THEN`

Tout comme les **fichiers `.feature` Gherkin en BDD**, `spechatch` rédige les critères d'acceptation sous forme de cases à cocher structurées **`GIVEN / WHEN / THEN`** :

```markdown
- [ ] **AC-1:** **GIVEN** an authenticated developer calling `POST /projects/{slug}/ids` with an `Idempotency-Key`,
  **WHEN** the same request is retried after a network timeout,
  **THEN** the server returns the exact same allocated spec ID without advancing the counter.
```

Pourquoi ce format fonctionne si bien à la fois pour les humains et pour les agents IA :
- **Documentation vivante :** N'importe qui (product managers, QA, nouveaux ingénieurs) peut relire une spécification six mois plus tard et comprendre immédiatement le comportement exact du système sans décoder le code d'implémentation.
- **Contrat de test sans ambiguïté :** Chaque `AC-*` correspond 1:1 à des tests automatisés unitaires, d'intégration ou BDD/Gherkin — et `spechatch` interdit de marquer une spécification `done` tant que toutes les cases `AC-*` ne sont pas vérifiées.
- **Support BDD intégré :** Activez le pack de règles `acceptance-criteria` et le skill `spechatch-bdd-testing` intégrés (`spechatch agents add acceptance-criteria spechatch-bdd-testing --sync`) pour imposer `GIVEN / WHEN / THEN` dans chaque spécification et traduire proprement les critères en fichiers `.feature` et définitions d'étapes réutilisables.

---

## 6. Reposant sur des fondations éprouvées : `specdriven.ai`, TDD & BDD

`spechatch` synthétise trois disciplines d'ingénierie éprouvées en un workflow cohérent :

- **Cycle de vie [specdriven.ai](https://specdriven.ai/) :** **Constitute** (`spechatch constitute`) → **Specify** (`spechatch new`) → **Clarify** (résoudre `[NEEDS CLARIFICATION]`) → **Plan** (`plan.md`) → **Tasks** (`tasks.md`) → **Implement** → **Verify** (`spechatch verify` & `spechatch test run`).
- **Test-Driven Development (TDD) :** Renforcé par le pack de règles intégré `tdd-first` et appliqué mécaniquement par le **portail d'exécution JUnit non vide** de `spechatch` (`executed_count > 0`) — une spécification n'est jamais marquée `healthy` tant que de vrais tests liés ne se sont pas exécutés avec succès.
- **Behavior-Driven Development (BDD) :** Exprimé via des critères d'acceptation `GIVEN / WHEN / THEN` lisibles par l'humain (pack de règles `acceptance-criteria` + skill `spechatch-bdd-testing`) afin que les spécifications servent aussi de documentation vivante exécutable.

---

## 7. Points d'entrée de commandes canoniques (`Makefile` / `justfile`) — Aucune commande d'agent non maîtrisée

L'un des garde-fous à plus fort levier dans `spechatch` consiste à **déclarer les points d'entrée de commandes canoniques** dans `spechatch.project.yml` :

```yaml
commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: "make {target}"
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test:  { description: "Run test suite", require_confirmation: false }
        lint:  { description: "Run linters and format checks", require_confirmation: false }
        check: { description: "Run full quality gate", require_confirmation: true }
```

### Pourquoi c'est essentiel
Sans gouvernance explicite des commandes, les agents IA improvisent régulièrement des commandes shell — lançant `pytest` brut hors de votre virtualenv, sautant le typechecking ou les linters, utilisant des options incohérentes d'une session à l'autre, ou exécutant des commandes lourdes/destructrices sans demander.

Lorsque vous exécutez `spechatch init --scan` et `spechatch agents sync` :
1. `spechatch` détecte automatiquement vos cibles `Makefile` ou `justfile` multiplateformes.
2. Il génère la règle gérée **`spechatch-command-entrypoints`** dans Antigravity, Cursor, Claude Code, Codex et Copilot, indiquant aux agents d'utiliser **exclusivement** vos points d'entrée canoniques et de **ne jamais** invoquer directement les commandes brutes interdites.
3. Les cibles marquées `require_confirmation: true` obligent les agents à demander l'accord d'un humain avant de les exécuter.

Besoin de raccourcis `sh-*` concis dans votre projet ? Générez-les en une commande :

```bash
spechatch create makefile --append   # macOS / Linux
spechatch create justfile --append   # Multiplateforme (macOS / Linux / Windows)
```

---

## 8. Truth-Driven Lifecycle Engineering (TDLE)

Le **Truth-Driven Lifecycle Engineering (TDLE)** étend le Spec-Driven Development avec une gouvernance stricte et déterministe sur l'ensemble du cycle de vie logiciel : il traite les spécifications et décisions versionnées dans Git comme l'unique **Single Source of Truth (SSOT)**, gouverne plusieurs environnements d'agents IA depuis une source canonique unique, bloque la dérive des specs comme les tests « fake-green » et produit des attestations de release infalsifiables.

### Comment SpecHatch couvre chaque pilier TDLE

| Pilier TDLE | Capacité SpecHatch |
| :--- | :--- |
| **Single Source of Truth (SSOT) Git-First** | `spechatch.project.yml`, `specs/constitution.md` haché en SHA-256, validation Pydantic stricte du frontmatter, Mémoire de Décisions Architecturales `DEC-*` (avec alternatives rejetées) et `specs/ROADMAP.md` auto-générée. |
| **Gouvernance Multi-Harness** | Compilateur universel 9 IDE (`spechatch agents sync` / `compile`), points d'entrée canoniques (`forbid_raw` + `require_confirmation`), politiques sandbox IDE et serveur MCP compact de 11 outils (`full`) / 5 outils (`core`). |
| **Garde-fous Anti-Dérive et Périmètre** | `spechatch clarify`, `spechatch inspect` et `spechatch verify --staged` / `--diff <base>` détectant `[NEEDS CLARIFICATION]`, dérive de modèles/feuille de route, `tests.paths` cassés, fichiers gouvernés par `DEC-*` et `verify.live_spec_drift` / `spec_scope_creep`. |
| **Linting Statique Polyglotte Anti-« Fake-Green »** | Analyseur statique sans dépendance (`verify.lint_tests: true` ou `spechatch verify --lint-tests`) sur **Python (`ast`), JavaScript/TypeScript, Go, Rust et PHP** détectant les tests vides, assertions triviales (`assert True`, `expect(true).toBe(true)`), skips inconditionnels et tests sans assertion. |
| **Portes de Vérification et Cycle de Vie** | Points de validation humains (`approved`, `done`), révisions post-merge (`spechatch revise`) et attribution JUnit XML + suivi des régressions via `spechatch test run` dans l'Incubator. |
| **Release Truth Bundle Attestation** | `spechatch attest` émet et vérifie des manifestes JSON déterministes hachés en SHA-256 (métadonnées Git, hash de constitution, hachages des specs et décisions, compteurs d'AC, vérification et résumés optionnels JUnit/SARIF). |

### Linting Polyglotte Anti-« Fake-Green » (`--lint-tests`)

Activez le linting statique des tests dans `spechatch.project.yml` ou passez `--lint-tests` :

```yaml
verify:
  lint_tests: true
```

```bash
# Audit complet de tous les tests liés dans le dépôt
spechatch verify --lint-tests

# Sûr en équipe (pre-commit / PR CI) : limite automatiquement le linting aux tests modifiés
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

Pour les smoke tests intentionnels ou quarantaines temporaires documentées, ajoutez `# spechatch: allow-no-assert` / `# spechatch: allow-fake-green` (Python) ou `// spechatch: allow-no-assert` / `// spechatch: allow-fake-green` (JS/TS, Go, Rust, PHP).

### Release Truth Bundle Attestation (`spechatch attest`)

Générez un Truth Bundle JSON (`schema_version: 1`) en CI lors de la release et vérifiez-le contre toute altération ou dérive :

```bash
spechatch attest -o release-truth.json \
  --junit reports/junit.xml \
  --sarif reports/security.sarif \
  --lint-tests

spechatch attest --verify release-truth.json
```

**Bonne pratique d'équipe :** traitez `release-truth.json` comme un artefact CI / tag de release (joint aux GitHub Releases) plutôt que de le commiter sur des branches de fonctionnalités parallèles.

---

## Prêt à démarrer ?

- **[Premiers pas (SDD en local)](/fr/guides/getting-started/)** — Initialisez votre premier dépôt en 5 minutes.
- **[Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/)** — Synchronisez le catalogue de 43 packs et connectez le serveur MCP à 11 outils.
