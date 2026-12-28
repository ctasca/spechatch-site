---
title: "SpecHatch vs GitHub Spec Kit : comparatif"
description: "Comparatif technique entre SpecHatch et GitHub Spec Kit : vérification offline, serveurs MCP, attribution JUnit, compilateur 9 IDE et migration."
---

> **Transparence et mise à jour :** Ce comparatif est publié par l'équipe SpecHatch. Tous les éléments concernant GitHub Spec Kit ont été vérifiés à partir de sa documentation publique ([github.com/github/spec-kit](https://github.com/github/spec-kit) et [speckit.org](https://speckit.org)) en **décembre 2026**. Les deux projets sont gratuits et open source sous licence MIT.

**SpecHatch** et **GitHub Spec Kit** reposent sur le même principe : sortir du codage improvisé dans un chat et versionner des spécifications Markdown dans Git avant qu'un agent IA n'écrive du code de production.

Ils se distinguent par **ce qui se passe après la rédaction de la spec**. GitHub Spec Kit (`specify`) est un kit de démarrage léger piloté par commandes slash et accompagné d'un serveur MCP local (`specify mcp`). SpecHatch (`spechatch`) ajoute un moteur déterministe de vérification pre-commit et CI : linting AST anti-faux-vert des tests, attribution JUnit par spec, Décisions d'Architecture (`DEC-*`), Leçons Apprises (`LL-*`) reliées aux erreurs de tests, compilateur multi-IDE (9 éditeurs) et serveur Incubator auto-hébergé optionnel pour les équipes en parallèle.

## Verdict rapide

- **Choisissez [GitHub Spec Kit](https://github.com/github/spec-kit)** si vous cherchez le kit MIT le plus léger possible avec des commandes slash familières (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`), l'écosystème GitHub et un workflow guidé par prompts.
- **Choisissez [SpecHatch](/fr/guides/getting-started/)** si vous voulez des **garde-fous déterministes sans clé API LLM** identiques en local et en CI : blocage des `[NEEDS CLARIFICATION]`, linting anti-faux-vert (`verify --lint-tests`), attribution JUnit par spec, commandes canoniques `Makefile`/`justfile`, compilateur 9 IDE et **Live Spec Board** optionnel pour développeurs et agents en parallèle.

---

## Matrice comparative

| Capacité | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) |
| :--- | :---: | :---: |
| **Licence et prix** *(décembre 2026)* | MIT — Gratuit et open source (cœur 100 % local ; Incubator auto-hébergé optionnel) | MIT — Gratuit et open source |
| **Runtime et installation** | Python 3.11+ (`uv tool install spechatch` / `pip`) | Python (`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`) |
| **Specs dans Git** | `specs/<id>-<slug>/` (`specification.md`, `plan.md`, `tasks.md`) + frontmatter YAML strict | Modèles Markdown dans `.specify/` (`constitution`, `spec`, `plan`, `tasks`) |
| **Vérification CLI sans clé LLM** | **Oui** — Tous les contrôles (`clarify`, `inspect`, `verify`, `test run`, `attest`) sont déterministes | Partiel — Le scaffolding CLI est local ; les contrôles de phase reposent sur le LLM de l'IDE |
| **Serveur MCP natif** | **Oui** — Serveur stdio 11 outils (`full`) / 5 outils (`core`) (`spechatch mcp`) | **Oui** — Serveur stdio local (`specify mcp`) exposant artefacts et commandes |
| **Porte anti-ambiguïté** | **Oui** — Blocage déterministe sur `[NEEDS CLARIFICATION]` (`clarify` + `verify`) | Partiel — Workflow `/speckit.clarify` guidé par LLM |
| **Linting anti-faux-vert** | **Oui** — Linter AST polyglotte (`verify --lint-tests` : Python, JS/TS, Go, Rust, PHP) | Non |
| **Attribution JUnit par spec** | **Oui** — Relie les résultats réels de tests à chaque spec (`spechatch test run`) | None |
| **Détection de dérive live** | **Oui** — `verify --staged` / `--diff` signale les modifications sur des specs terminées | None |
| **Décisions d'Architecture (`DEC-*`)** | **Oui** — Ciblées par globs de fichiers, alertes pre-commit, injection MCP des décisions actives | Partiel — Fichier unique de constitution (`.specify/memory/constitution.md`) |
| **Leçons Apprises (`LL-*`) et Retro** | **Oui** — Correspondance automatique sur les traces d'erreurs + `spechatch retro` | Non |
| **Compilateur multi-IDE** | **Oui** — Compile une source canonique vers 9 IDE avec portail de sécurité anti prompt-injection | Partiel — Génère les modèles d'assistant lors de `specify init` |
| **Commandes canoniques** | **Oui** — Impose `Makefile` / `justfile` et interdit les binaires bruts | Non |
| **Coordination d'équipe et Board** | **Oui** — `spechatch board --local` + Incubator FastAPI optionnel (IDs atomiques, baux TTL, SSE, RBAC, webhooks) | Partiel — Branches et pull requests Git uniquement |
| **Attestation cryptographique** | **Oui** — Release Truth Bundle SHA-256 (`spechatch attest`) | None |

---

## Les 5 différences architecturales majeures

### 1. Workflow guidé par prompts vs contrôle déterministe

GitHub Spec Kit structure clairement le travail de l'assistant via ses commandes slash (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`). En revanche, le respect du processus reste tributaire du modèle : aucun moteur déterministe en pre-commit ou CI ne bloque une assertion vide (`assert True`), une modification non revue sur une spec terminée ou une ambiguïté ouverte.

SpecHatch transforme vos spécifications Markdown en **contrats vérifiables mécaniquement**. `spechatch verify --staged --lint-tests` s'exécute en quelques millisecondes sans appel LLM et échoue de manière déterministe si un marqueur `[NEEDS CLARIFICATION]` subsiste, si un test lié est vide ou ignoré, ou si un fichier de règles IDE a dérivé.

### 2. Serveurs MCP natifs (`specify mcp` vs `spechatch mcp`)

Les deux projets fournissent un serveur MCP stdio local. `specify mcp` expose les artefacts et commandes du répertoire `.specify/`. `spechatch mcp` propose 11 outils de cycle de vie (ou profil compact `core` à 5 outils) pour allouer des IDs atomiques, lever les ambiguïtés, exécuter et attribuer les suites JUnit, vérifier les dérives et synchroniser le Live Spec Board tout en préservant des validations strictement humaines.

### 3. Règles multi-IDE et sécurité

Dans une équipe utilisant Cursor, Claude Code, GitHub Copilot, Codex, Windsurf et Antigravity, maintenir séparément les fichiers de règles finit toujours par diverger. Le **Compilateur Universel d'Agents** de SpecHatch compile une source canonique vers 9 IDE, prend en charge `gitignore_targets: true` pour des PR propres et analyse chaque règle contre les injections de prompts et fuites de secrets avant écriture sur disque.

### 4. Mémoire institutionnelle (`DEC-*` et `LL-*`)

Au-delà de `specs/constitution.md`, SpecHatch gère des **Décisions d'Architecture (`DEC-*`)** associées à des globs de fichiers et des **Leçons Apprises (`LL-*`)** mises en correspondance automatiquement avec les erreurs de tests (`error_signature`) afin d'éviter la répétition d'incidents résolus.

### 5. Du dépôt solo à l'équipe en parallèle

Les deux fonctionnent 100 % en local dans Git. Lorsque plusieurs développeurs et agents travaillent simultanément, le serveur FastAPI Incubator optionnel de SpecHatch apporte des IDs atomiques inter-branches, des baux TTL pour éviter les collisions, des clés API distinctes (`human`, `agent`, `ci`) et des alertes Slack, Discord ou Teams.

---

## Migrer de GitHub Spec Kit (`.specify/`) vers SpecHatch

La migration prend quelques minutes sans modifier le code applicatif :

```bash
spechatch init --scan
spechatch constitute --scan
spechatch agents import --dry-run
spechatch agents import
spechatch hatch --dry-run
spechatch install-hooks
```

Copiez vos principes de `.specify/memory/constitution.md` dans `specs/constitution.md`, importez vos règles d'éditeurs existantes puis utilisez `spechatch hatch` pour amorcer les specs de vos modules existants.

### Quand SpecHatch est surdimensionné (compromis)

SpecHatch est un projet open-source indépendant avec une communauté plus restreinte que le toolkit officiel de GitHub, et son frontmatter YAML strict ainsi que ses contrôles de vérification ajoutent une vraie structure. Si vous construisez un prototype rapide, un script ponctuel ou un petit dépôt personnel où de simples modèles Markdown sans configuration suffisent, **GitHub Spec Kit est plus simple et plus rapide à adopter**.

## Pour aller plus loin

- [Démarrage rapide (SDD local)](/fr/guides/getting-started/) — Installez SpecHatch et vérifiez votre première spec en 5 minutes.
- [Outils SDD : Spec Kit, Kiro et OpenSpec](/fr/guides/spec-driven-development-tools-compared/) — Comparatif complet de 4 outils.
- [Éviter la dérive des agents IA dans Git](/fr/guides/prevent-ai-coding-agent-drift/) — Fonctionnement de `verify --staged --lint-tests`.
