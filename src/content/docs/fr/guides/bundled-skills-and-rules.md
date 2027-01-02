---
title: "Guide des Skills et Règles IA intégrés"
description: "Référence complète des 34 skills IA et 20 rule packs intégrés à SpecHatch : rôle de chacun, installation, synchronisation multi-IDE et usage quotidien."
---

SpecHatch embarque **34 skills IA** et **20 rule packs** prêts à l'emploi — traduits en **5 langues** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100 % offline-first et synchronisés dans tous vos IDE IA (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, etc.) depuis un seul fichier `spechatch.project.yml`.

Plutôt que de copier-coller des modèles de prompts fragiles d'un dépôt à l'autre, vous déclarez les skills et rule packs utilisés par votre équipe et laissez `spechatch agents sync` maintenir tous vos éditeurs alignés.

![Catalogue des skills et rule packs SpecHatch](/images/agents-catalog.webp)

## Comment installer, lister et synchroniser

### 1. Parcourir le catalogue intégré

```bash
# Lister tous les skills et rule packs disponibles
spechatch skills list
spechatch rules list

# Filtrer par niveau (core, methodology, tooling)
spechatch skills list --tier methodology
spechatch rules list --tier tooling
```

### 2. Ajouter ou retirer des skills et rule packs

```bash
# Ajouter des skills de méthodologie optionnels (ex. Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Ajouter des rule packs de méthodologie et langage
spechatch rules add conventional-commits tdd-first python-uv

# Retirer un pack dont vous n'avez plus besoin
spechatch skills remove spechatch-bdd-testing

# Installer un skill globalement dans le répertoire utilisateur de votre IDE (sans spechatch.project.yml)
spechatch skills add spechatch-setup-wizard --global --ide auto
```

Chaque commande `add` / `remove` met à jour `spechatch.project.yml` et synchronise automatiquement les fichiers générés dans vos cibles IDE configurées.

### 3. Synchroniser manuellement sur tous les IDE configurés

```bash
# Matérialiser les skills et règles gérés sur toutes les cibles configurées
spechatch agents sync
```

![Synchronisation des skills et règles sur plusieurs IDE IA](/images/agents-sync-9-ides.webp)

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
  skills:
    - spechatch-driven-development
    - spechatch-checkpoint
    - spechatch-pull-request
    - spechatch-planning-poker
  rule_packs:
    - spechatch-core
    - acceptance-criteria
    - python-uv
```

---

## Skills Core (22)

Les skills Core pilotent le Spec-Driven Development au quotidien : vérification, mémoire institutionnelle et préparation des livraisons. Invoquez-les via des commandes slash (ex. `/spechatch-checkpoint`, `/spechatch-review`, `/spechatch-pull-request`) ou en demandant directement à votre agent IA.

| Skill | Ce qu'il fait | Ancré dans |
| :--- | :--- | :--- |
| `spechatch-driven-development` | Workflow SDD complet : constitution, décisions, spécification, clarification, inspection, plan, tâches, vérification et synchronisation. | `spechatch new`, `clarify`, `verify`, `roadmap sync` |
| `spechatch-context` | Orientation SDD de début de session : charge la constitution, les specs actives, `DEC-*`, `LL-*` et l'état de la branche Git. | `spechatch_context` / `spechatch status` |
| `spechatch-checkpoint` | Contrôle global de préparation : contexte SDD, alignement du workflow, santé MCP + Incubator et vérification de branche Git. | `spechatch_context`, `spechatch_doctor` |
| `spechatch-understand` | Explique ce qui a été réellement implémenté pour toute spec, épopée, bugfix ou hotfix (angle technique ou non technique). | `spechatch understand <ID>` |
| `spechatch-roadmap-summarize` | Génère des synthèses sprint, release ou direction adaptées à l'audience (avec envoi webhook optionnel). | `spechatch roadmap summarize` |
| `spechatch-decisions` | Interroge, enregistre, remplace ou déprécie les Décisions Architecturales (`DEC-*`) et les alternatives rejetées. | `spechatch decisions` |
| `spechatch-lessons` | Capture, interroge, retire et promeut des Leçons Apprises (`LL-*`) ciblées par chemin de fichier. | `spechatch lessons` |
| `spechatch-retro` | Conduit des rétrospectives factuelles (sprint, release ou épopée) et transforme les constats en `LL-*` ou `DEC-*`. | `spechatch retro` |
| `spechatch-pull-request` | Génère des titres de PR déterministes et des descriptions Markdown prêtes à coller depuis votre modèle. | `spechatch git pr` |
| `spechatch-ask` | Répond aux questions sur la CLI, la configuration et les workflows SpecHatch depuis les guides officiels `spechatch.dev/guides`. | `spechatch ask` |
| `spechatch-search` | Recherche BM25 déterministe dans les specs locales, épopées, bugfixes, décisions et leçons. | `spechatch search` |
| `spechatch-link-spec` | Relie les specs à Jira, GitHub, GitLab, Linear, Notion et plus de 13 fournisseurs avec recherche inversée. | `spechatch link` |
| `spechatch-release` | Exécute le portail de livraison TDLE complet : `verify --lint-tests`, attribution de tests, audit sécurité, SemVer et `attest`. | `spechatch attest`, `verify`, `version` |
| `spechatch-review` | Réalise une revue PR/diff ancrée dans la spec : critères BDD `AC-*`, `DEC-*` actives et contrôle anti-faux-vert. | `spechatch verify --diff --lint-tests` |
| `spechatch-security` | Lance l'audit de sécurité en profondeur, les scans SARIF, l'aperçu sandbox IDE et les contrôles d'hygiène de jetons. | `spechatch security audit/scan`, `sandbox` |
| `spechatch-triage` | Workflow discipliné bugfix/hotfix : recherche du contexte antérieur, test de régression en échec d'abord, correctif et attribution. | `spechatch new bugfix/hotfix`, `test run` |
| `spechatch-onboard` | Offre une visite guidée SDD en lecture seule de 5 minutes pour un nouveau membre ou un dépôt brownfield. | `spechatch setup summarize`, `hatch --dry-run` |
| `spechatch-setup-wizard` | Assistant interactif sans CLI pour dépôts neufs ou brownfield : analyse la stack, génère la constitution, synchronise les skills/règles IDE, amorce des specs/CI optionnels et lance `doctor`. | `spechatch init --scan`, `constitute`, `agents sync`, `doctor` |
| `spechatch-workspace` | Gestionnaire d'espace de travail et de packs sans CLI : édite `spechatch.project.yml`, gère/importe les skills & règles, lance `spechatch board`, installe les hooks et génère `Makefile`/`justfile`. | `spechatch config`, `agents`, `board`, `install-hooks` |
| `spechatch-spec-ops` | Maintenance et reprise des specs sans CLI : promeut `BS-*`/`NTH-*`, ouvre des révisions vivantes, lève `needs_revalidation`, résout les conflits ID/ROADMAP et synchronise les `DRAFT-*` hors ligne. | `spechatch promote`, `revise`, `revalidate`, `resolve`, `sync` |
| `spechatch-incubator-ops` | Opérations opt-in Team Incubator : installation auto-hébergée, RBAC et administration, webhooks actionnables et inspection masquée sûre des secrets. | `spechatch incubator`, `admin`, `webhook`, `secret list` |
| `spechatch-sync-cursor` | Maintient `.agents/rules/*.md` synchronisé avec les miroirs `.cursor/rules/*.mdc`. | `spechatch rules sync` |

![Utilisation de /spechatch-ask pour distinguer les Leçons Apprises des Décisions Architecturales](/images/skill-spechatch-ask.webp)

![Utilisation de /spechatch-understand pour vérifier la gouvernance DEC-0001 avant implémentation](/images/skill-spechatch-understand.webp)

---

## Skills de Méthodologie Optionnels (12)

Installez uniquement les skills de méthodologie qui correspondent aux pratiques de votre équipe (`spechatch skills add <nom>`) :

| Skill | Ce qu'il fait |
| :--- | :--- |
| `spechatch-planning-poker` | Planning Poker Agile Humain-IA en Fibonacci strict (`1, 2, 3, 5, 8, 13, 21, ?`) avec révélation à l'aveugle, débat des écarts et sauvegarde via `spechatch estimate`. |
| `spechatch-bdd-testing` | Workflow BDD/Gherkin agnostique traduisant les critères `AC-*` en fichiers `.feature` réutilisables et définitions d'étapes composables. |
| `spechatch-domain-driven-design` | DDD stratégique et tactique : Event Storming, Langage Ubiquitaire, Bounded Contexts, Agrégats, Objets Valeur et Événements Domaine. |
| `spechatch-architecture-design` | Évalue les compromis d'architecture (style ADR), les frontières de modules et les patrons pragmatiques dans `plan.md`. |
| `spechatch-hatch` | Onboarding SDD brownfield : découvre les surfaces de code avec `spechatch hatch --dry-run`, génère des brouillons de specs et clarifie. |
| `spechatch-blueprint` | Blueprinting d'architecture greenfield et initiatives majeures via `spechatch create blueprint` et découpage Épopée/Spec. |
| `spechatch-code-review` | Checklist structurée de revue de code spec-vers-diff (exactitude, cas limites, contrats, couverture). |
| `spechatch-bug-triage` | Workflow d'analyse de cause racine (reproduire, isoler l'invariant, test de régression en échec, correctif minimal). |
| `spechatch-safe-refactor` | Refactoring à comportement constant avec tests de caractérisation et étapes vérifiées réduites. |
| `spechatch-security-review` | Checklist de revue sécurité couvrant secrets, authentification/autorisation, validation des entrées et dépendances. |
| `spechatch-semver` | Workflow d'incrémentation Semantic Versioning (`PATCH` / `MINOR` / `MAJOR`) et mise à jour synchronisée des manifestes. |
| `spechatch-accessibility-audit` | Checklist d'audit WCAG 2.1 AA (sémantique HTML, focus clavier, ARIA, contraste, réduction des animations). |

---

## Rule Packs intégrés (20)

Les rule packs sont des garde-fous persistants injectés dans `.agents/rules/` et compilés vers Cursor, Claude Code, Copilot, Windsurf, Codex et les autres IDE pris en charge.

### Rule Packs Core (4)
- **`spechatch-core`** — Workflow spec-first, enregistrement dans la feuille de route et respect du cycle de vie Incubator.
- **`gitflow`** — Interdiction d'implémenter directement sur les branches protégées ; travail sur branche GitFlow et Conventional Commits.
- **`quality-gate`** — Impose l'exécution des cibles canoniques de lint, typage et tests avant tout commit.
- **`release`** — Synchronise les montées de version SemVer sur tous les manifestes du projet avant les commits de release.

### Rule Packs Méthodologie (12)
- **`acceptance-criteria`** — Exige des critères BDD `GIVEN / WHEN / THEN` numérotés `AC-*` dans chaque spec, épopée, bugfix et hotfix.
- **`conventional-commits`** — Commits atomiques au format Conventional Commits avec marqueurs explicites de rupture (`BREAKING CHANGE`).
- **`tdd-first`** — Écrire d'abord des tests automatisés en échec avant le code de production ; ne jamais supprimer ni affaiblir d'assertions.
- **`security-hygiene`** — Zéro secret en dur, requêtes paramétrées, validation des entrées et masquage des jetons sensibles.
- **`sql-migrations`** — Migrations de base de données forward-only ou réversibles ; ne jamais modifier une migration déjà appliquée.
- **`docs-sync`** — Maintenir `README.md`, `.env.example` et la documentation CLI/API synchronisés dans la même PR.
- **`always-bump-semver`** — Déclenche `spechatch-semver` avant chaque commit pour garder les manifestes synchronisés.
- **`clean-code`** — Fonctions courtes à responsabilité unique, clauses de garde, nommage explicite et zéro code mort.
- **`design-patterns`** — Principes SOLID, composition plutôt qu'héritage et pragmatisme KISS/YAGNI.
- **`accessibility`** — Garde-fous UI WCAG 2.1 AA (HTML sémantique, focus clavier, libellés, contrastes, ARIA valide).
- **`domain-driven-design`** — Langage Ubiquitaire, Bounded Contexts/ACL, petits Agrégats référencés par ID et Objets Valeur immuables.
- **`typed-config`** — Centralise les variables d'environnement dans des réglages typés (aucun `os.getenv`/`process.env` dispersé) et maintient `.env.example` et la documentation synchronisés.

### Rule Packs Langages & Outillage (4)
- **`python-uv`** — Discipline Python moderne + `uv` (`uv run` / `uv add`, typage strict, `ruff` / `mypy`).
- **`typescript-strict`** — TypeScript strict (`noImplicitAny`, `strictNullChecks`, types métier explicites, hygiène du lockfile).
- **`go-standard`** — Go idiomatique (`gofmt`, `go vet`, chaînage d'erreurs `%w`, tests orientés tables).
- **`rust-cargo`** — Rust idiomatique (`cargo fmt`, `clippy -D warnings`, propagation `?` plutôt que `.unwrap()`).

---

## Utilisation quotidienne recommandée

Une session SpecHatch type repose sur 4 commandes slash :

1. **Début de session :** `/spechatch-checkpoint` — charge la constitution, les specs actives, `DEC-*`, `LL-*`, la santé MCP et la branche Git.
2. **Avant de coder :** `/spechatch-planning-poker` — lance un tour rapide Fibonacci à révélation aveugle pour identifier les contraintes cachées.
3. **Implémentation :** `/spechatch-driven-development` — enchaîne Specify → Clarify → Plan → Tasks → Implement → Verify avec jalons humains.
4. **Avant PR et fin de sprint :** `/spechatch-pull-request` génère une description PR prête à coller depuis votre modèle, et `/spechatch-retro` transforme les frictions en leçons `LL-*` durables.

Voir aussi : [Guide Rétrospectives et Planning Poker IA](/fr/guides/retrospectives-and-planning-poker/) · [Compilateur Universel d'Agents](/fr/guides/universal-agent-compiler/)
