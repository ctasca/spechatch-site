---
title: "Premiers pas (SDD en local)"
description: "Installez spechatch, analysez votre dépôt, rédigez et promouvez des spécifications, synchronisez ROADMAP.md, incrémentez les versions et générez CHANGELOG.md."
---
Ce guide étape par étape vous accompagne dans l'adoption du **développement piloté par les spécifications (SDD)** dans n'importe quel dépôt en utilisant `spechatch` localement — aucune base de données ni aucun serveur requis.

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/setup-wizard.mp4" type="video/mp4" />
</video>

---

## 1. Installer `spechatch`

`spechatch` nécessite **Python 3.11+** et peut être installé avec [uv](https://docs.astral.sh/uv/) (recommandé), `pipx` ou `pip` :

```bash
# Avec uv (recommandé — CLI globale isolée avec toutes les options)
uv tool install "spechatch[incubator,mcp,mysql]"

# Avec pipx (CLI globale isolée)
pipx install "spechatch[incubator,mcp,mysql]"

# Avec pip (dans un environnement virtuel)
pip install "spechatch[incubator,mcp,mysql]"
# Ou uniquement la CLI autonome principale (sans dépendances serveur/MCP) :
pip install spechatch

# Ou l'ajouter comme dépendance de développement dans un dépôt géré par uv
uv add --dev spechatch
```

Vérifiez l'installation :

```bash
spechatch --version
```

### Optionnel : Autocomplétion shell et pages `man` Unix

Profitez de la complétion instantanée par tabulation (pour les commandes, les options et les identifiants de spécifications actifs) ainsi que des pages `man` natives :

```bash
# macOS / Linux (zsh, bash ou fish)
spechatch completion zsh --install
spechatch man --install

# Windows (PowerShell)
spechatch completion powershell --install
```

![Page man Unix générée par spechatch man agents](/images/man-page-agents.png)

---

## 2. Initialiser votre dépôt

Exécutez `--scan` à la racine de votre dépôt afin que `spechatch` détecte vos langages, frameworks, exécuteurs de tests et points d'entrée `Makefile` / `justfile` :

```bash
# 1. Générer spechatch.project.yml (ajoutez --auto-packs pour activer les règles des langages détectés)
spechatch init --scan --auto-packs

# 2. Générer un fichier specs/constitution.md de départ ancré dans votre stack réelle
spechatch constitute --scan

# 3. Optionnel : définir votre identifiant d'auteur par défaut pour les nouvelles spécifications
spechatch secret put AUTHOR your-handle
```

> **Astuce (équipes multilingues) :** Passez `--lang es-ES` (ou `it-IT`, `fr-FR`, `de-DE`, `en-US`) à `spechatch init` ou à n'importe quelle commande pour localiser le texte des spécifications et de `ROADMAP.md` tout en conservant les clés YAML canoniques en anglais dans le frontmatter.

### Optionnel : Démarrer par un blueprint d'architecture

Pour les nouveaux projets ou les initiatives majeures, rédigez un blueprint de haut niveau avant de créer des spécifications individuelles (personnalisable via `--template` ou `.spechatch/templates/blueprint.md`) :

```bash
spechatch create blueprint --name "My Platform"
```

### Optionnel : Ajouter des raccourcis `sh-*` concis

Générez ou ajoutez des cibles gérées `sh-*` à votre `Makefile` (macOS/Linux) ou `justfile` (multiplateforme, y compris Windows) :

```bash
spechatch create makefile --append
# ou en version multiplateforme :
spechatch create justfile --append
```

---

## 3. Rédiger votre première spécification (ou promouvoir un brainstorm)

`spechatch` prend en charge les **specs** multi-artefacts (`specification.md`, `plan.md`, `tasks.md`), les **epics** (`E-*`), ainsi que les documents légers en fichier unique : **brainstorms** (`BS-*`), **nice-to-have** (`NTH-*`), **bugfixes** (`BUG-*`) et **hotfixes** (`HF-*`).

### Création directe de spécification

```bash
# Créer un epic et une spécification enfant
spechatch new epic "User Authentication"
spechatch new spec "JWT Login Flow" --epic E-0001 --version 0.2.0
```

![Exemple de spécification générée par spechatch](/images/spec-example.png)

### Flux Idéation → Promotion

Démarrez vos idées brutes sous forme de brainstorm (`BS-0001`) ou de nice-to-have (`NTH-0001`), puis faites-les évoluer en spécification complète ou en epic avec une traçabilité intégrale `promoted_from` / `promoted_to` :

```bash
spechatch new brainstorm "OAuth2 Device Flow"
# Plus tard, une fois approuvé :
spechatch promote BS-0001 --to spec --version 0.3.0
```

---

## 4. Valider, vérifier les dérives et synchroniser la feuille de route

À mesure que vous cochez les tâches dans `tasks.md` et implémentez le code et les tests :

```bash
# Vérifier l'avancement des tâches dans tasks.md
spechatch step 000001

# Valider le frontmatter, les marqueurs Clarify et les liens vers les tests
spechatch test

# Exécuter les exécuteurs de tests configurés et attribuer les résultats JUnit aux spécifications
spechatch test run

# Régénérer specs/ROADMAP.md de manière déterministe
spechatch roadmap sync

# Contrôle de dérive pre-commit et CI (valide les specs + la propriété des fichiers indexés)
spechatch verify --staged
```

![SPECS-ROADMAP déterministe regroupée par Epics, Specs, Bugfixes et Hotfixes](/images/roadmap-preview.png)

Installez le hook Git `pre-commit` géré pour que `spechatch verify --staged` s'exécute automatiquement avant chaque commit — et générez un workflow GitHub Actions de vérification et de commentaire de PR en une seule commande :

```bash
spechatch install-hooks
spechatch ci init
spechatch ci summary --markdown
```

![Sortie de spechatch ci summary --markdown et spechatch roadmap sync --dry-run](/images/ci-summary.png)

---

## 5. Incrémenter la version et générer `CHANGELOG.md`

Lorsqu'une spécification est terminée, mettez à jour vos manifestes projet (`pyproject.toml` + `uv.lock`, `package.json`, `Cargo.toml`, `VERSION`, badges `README.md`) et régénérez les notes de version au format Keep a Changelog directement à partir des spécifications terminées :

```bash
# Inspecter les manifestes actuellement détectés
spechatch version show

# Incrémenter en SemVer (patch | minor | major | explicite) ou CalVer (--calver)
spechatch version bump minor

# Régénérer CHANGELOG.md à partir des spécifications terminées
spechatch changelog -o CHANGELOG.md
```

---

## 6. Auditer votre espace de travail et l'empreinte de tokens à tout moment

Exécutez `spechatch doctor` pour vérifier la configuration, la constitution, les spécifications, les hooks Git, les miroirs d'agents, les secrets, les complétions shell et l'authentification de la clé API Incubator (`/auth/me`) en une seule passe. Ajoutez `--tokens` (ou `--token-budget N`) pour mesurer l'empreinte statique de tokens de contexte par session :

```bash
spechatch doctor --skip-remote
spechatch doctor --tokens --skip-remote
```

---

## Intégration d'une base de code existante (Brownfield) avec `spechatch hatch`

Vous adoptez SpecHatch sur un dépôt existant sans aucune spécification ? Utilisez `spechatch hatch` pour découvrir de façon déterministe les routes HTTP, commandes CLI, modèles et tests associés en **Python, TypeScript/JavaScript, Go, Rust et PHP** — sans aucun appel LLM :

```bash
# Prévisualiser les modules candidats (lecture seule)
spechatch hatch --dry-run

# Choisir interactivement quels modules convertir en brouillons de spécifications
spechatch hatch -i

# Ou générer directement des brouillons pour un répertoire précis
spechatch hatch src/payments --write
```

Chaque brouillon généré pré-lie `tests.paths` et insère des marqueurs `[NEEDS CLARIFICATION]` ciblés afin que vous puissiez l'affiner immédiatement avec `spechatch clarify <id>`.

---

## Expliquer ce qui a été livré (`spechatch understand`)

Besoin d'expliquer ce qui a été réellement implémenté pour une spécification, une épopée (avec agrégation automatique des specs enfants), un bugfix ou un hotfix ? Exécutez `spechatch understand <ID>` — sans aucun appel LLM :

```bash
# Résumé technique (fichiers, surfaces de code, commits, tests liés)
spechatch understand 000092

# Résumé en langage clair pour les parties prenantes ou PM
spechatch understand E-0006 --audience non-technical

# Bundle JSON structuré (utilisé automatiquement par la compétence core spechatch-understand)
spechatch understand 000092 --format json
```

---

## Étapes suivantes

- **[Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/)** — Synchronisez le catalogue de 35 packs (dont les compétences core `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions` et la compétence optionnelle `spechatch-hatch`) sur Antigravity, Cursor, Claude Code, Codex et Copilot, configurez des sandboxes IDE sans tokens et connectez le serveur MCP natif à 11 outils.
- **[Configuration du serveur Incubator](/fr/guides/incubator-setup/)** — Déployez l'Incubator FastAPI multi-projets avec Neon PostgreSQL / MySQL / SQLite pour des identifiants atomiques, des jalons humains et la coordination d'équipe.
- **[Webhooks & Notifications](/fr/guides/webhooks-and-notifications/)** — Recevez en temps réel les alertes de cycle de vie et de régression des spécifications dans Slack, Discord ou Microsoft Teams.
