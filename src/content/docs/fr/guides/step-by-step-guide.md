---
title: "Guide complet étape par étape"
description: "Parcours linéaire en 8 étapes : de l'installation initiale, l'autocomplétion shell (macOS/Linux/Windows), les blueprints, spechatch config, les skills/règles de base et MCP jusqu'à une fonctionnalité vérifiée et livrée."
---
> **À qui s'adresse ce guide :** Aux ingénieurs et équipes adoptant le développement piloté par les spécifications (SDD) avec des agents de codage IA (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo Code, Continue) qui souhaitent un parcours linéaire clair depuis une installation vierge jusqu'à une version vérifiée et livrée.

> **Références associées :** [Premiers pas](/fr/guides/getting-started/) · [Compilateur d'agents universel](/fr/guides/universal-agent-compiler/) · [Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/) · [Référence `spechatch.project.yml`](/fr/guides/project-config-reference/) · [Configuration du serveur Incubator](/fr/guides/incubator-setup/) · [Référence CLI](/fr/guides/cli-reference/)

---

## La boucle en 8 étapes en un coup d'œil

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/step-by-step-walkthrough.mp4" type="video/mp4" />
</video>

Tout au long de ce guide, nous allons mener une fonctionnalité réaliste — **Add API Rate Limiting** — d'une configuration vide jusqu'à une release vérifiée et versionnée. Chaque étape s'appuie directement sur la précédente et **aucune base de données ni aucun serveur n'est requis** (les étapes 1 à 8 fonctionnent 100 % en local dans Git ; le passage à l'échelle en équipe avec l'Incubator est un ajout optionnel à la fin).

<pre class="mermaid">
flowchart LR
    S1["1. Installer &amp; Initialiser\n(init, constitute, blueprint)"] --&gt; S2["2. Configurer via CLI\n(spechatch config)"]
    S2 --&gt; S3["3. Installer Skills/Règles\n&amp; Connecter MCP"]
    S3 --&gt; S4["4. Rédiger la Spec\n(new spec + AC BDD)"]
    S4 --&gt; S5["5. Clarifier &amp; Approuver\n(clarify, inspect, jalon humain)"]
    S5 --&gt; S6["6. Implémenter avec l'Agent\n(contexte MCP + step)"]
    S6 --&gt; S7["7. Vérifier &amp; Sécuriser\n(hooks, verify, security, test)"]
    S7 --&gt; S8["8. Livrer &amp; Passer à l'échelle\n(version, roadmap, changelog)"]
</pre>

---

## Étape 1 — Installer, activer l'autocomplétion shell et initialiser le dépôt

### 1.1. Installer `spechatch`

`spechatch` nécessite **Python 3.11+**. L'installation avec `[mcp]` vous fournit la CLI autonome ainsi que le serveur MCP local à 19 outils (ajoutez `incubator,mysql` si vous prévoyez aussi de lancer plus tard le serveur Incubator FastAPI optionnel) :

```bash
# Recommandé : CLI globale isolée via uv
uv tool install "spechatch[mcp]"

# Ou avec toutes les options facultatives (serveur Incubator + MCP + MySQL)
uv tool install "spechatch[incubator,mcp,mysql]"

# Vérifier l'installation
spechatch --version
```

### 1.2. Configurer l'autocomplétion shell et les pages `man` (macOS, Linux, Windows)

La mise en place de la complétion native par tabulation prend 10 secondes et complète chaque sous-commande, option, valeur d'énumération (`--lang`, `--phase`, `--transport`) ainsi que les **identifiants de specs/epics actifs** de votre dossier `specs/`.

#### macOS (`zsh` par défaut, ou `bash` / `fish`)

```bash
# zsh (par défaut sur macOS) — installe ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Assurez-vous que ~/.zsh/completions est dans votre fpath (à ajouter une fois dans ~/.zshrc) :
#   fpath=(~/.zsh/completions $fpath)
#   autoload -Uz compinit && compinit
# Ou activez dynamiquement sans fichiers :
#   eval "$(spechatch completion zsh)"

# Optionnel : installer les pages man Unix natives (pour que `man spechatch` et `man spechatch-config` fonctionnent)
spechatch man --install
```

#### Linux (`bash` / `zsh` / `fish`)

```bash
# bash — installe ~/.local/share/bash-completion/completions/spechatch
spechatch completion bash --install

# fish — installe ~/.config/fish/completions/spechatch.fish
spechatch completion fish --install

# zsh — installe ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Optionnel : installer les pages man Unix natives
spechatch man --install
```

#### Windows (`PowerShell`)

```powershell
# Installe le script de complétion et affiche la ligne d'import pour $PROFILE
spechatch completion powershell --install
```

Redémarrez votre terminal (ou exécutez `source ~/.zshrc` / `source ~/.bashrc`) et appuyez sur `Tab` après `spechatch ` pour vérifier.

### 1.3. Optionnel (projets greenfield / initiatives majeures) : Rédiger un blueprint d'architecture

Avant de créer des spécifications individuelles pour un nouveau système ou un changement d'architecture majeur, capturez la vision d'ensemble, les frontières de domaines, les exigences non fonctionnelles et les compromis système dans un **Blueprint**.

> **Pourquoi les blueprints comptent :** Les spécifications sont volontairement cadrées sur des tranches verticales livrables (quelques heures à quelques jours). Un blueprint se situe *au-dessus* des epics et des spécifications — il donne aux humains et aux agents IA un contexte architectural partagé avant de découper le travail en `E-0001` et `000001`, évitant ainsi des conceptions contradictoires entre spécifications. `spechatch create blueprint` fonctionne même **avant** `spechatch init`.

```bash
# Génère ./api-gateway-blueprint.md à l'aide du modèle intégré
spechatch create blueprint --name "API Gateway"

# Optionnel : chemin de sortie personnalisé ou locale
spechatch create blueprint --name "API Gateway" --output docs/architecture-blueprint.md
spechatch --lang it-IT create blueprint --name "API Gateway"
```

#### Surcharger le modèle de Blueprint

`spechatch create blueprint` résout les modèles selon un ordre de priorité strict :

1. **Option CLI explicite :** `--template path/to/custom-blueprint.md`
2. **Surcharge locale au projet :** `.spechatch/templates/blueprint.md` (ou `<paths.templates_dir>/blueprint.md`)
3. **Modèle localisé intégré :** blueprint intégré `en-US`, `it-IT`, `es-ES`, `fr-FR` ou `de-DE`

Tout modèle personnalisé peut utiliser quatre variables de substitution intégrées :

| Variable | Valeur substituée |
| :--- | :--- |
| `{{name}}` | La valeur de `--name` (par ex. `API Gateway`) |
| `{{slug}}` | Slug compatible URL/nom de fichier (par ex. `api-gateway`) |
| `{{project}}` | Slug du projet issu de `spechatch.project.yml` (ou nom du répertoire) |
| `{{date}}` | Date ISO du jour (`YYYY-MM-DD`) |

```bash
# Utiliser un modèle personnalisé ponctuel (passez --force pour écraser un fichier existant)
spechatch create blueprint --name "API Gateway" \
  --template .spechatch/templates/rfc-blueprint.md \
  --force
```

### 1.4. Initialiser votre dépôt et générer la constitution

Exécutez `--scan` à la racine de votre dépôt afin que `spechatch` détecte votre stack, vos exécuteurs de tests et vos points d'entrée `Makefile`/`justfile` :

```bash
# 1. Créer spechatch.project.yml (ajoutez --auto-packs pour activer automatiquement les packs de règles des langages détectés)
spechatch init --scan --auto-packs

# 2. Créer les garde-fous d'ingénierie Phase 0 ancrés dans votre véritable base de code
spechatch constitute --scan

# 3. Définir votre identifiant d'auteur par défaut pour les nouvelles specs (stocké en sécurité dans ~/.config/spechatch/.env, chmod 0600)
spechatch secret put AUTHOR your-handle

# 4. Vérifier la santé de l'espace de travail hors ligne
spechatch doctor --skip-remote
```

> **Pourquoi `specs/constitution.md` est essentiel :** Chaque agent IA lit votre constitution *avant* d'écrire du code. Inscrivez ici une seule fois vos règles non négociables (par ex. « utiliser `uv run`, jamais `python` brut », « toujours lire les variables d'environnement via `pydantic-settings` ») pour ne plus jamais avoir à les répéter dans vos prompts.

---

## Étape 2 — Configurer en toute sécurité via la CLI (`spechatch config`)

Plutôt que d'éditer `spechatch.project.yml` à la main au risque d'introduire des fautes de frappe ou des erreurs de schéma, utilisez **`spechatch config`** — chaque modification est validée contre le schéma Pydantic complet `ProjectConfig` (y compris la détection stricte des clés inconnues) **avant de toucher au disque**.

```bash
# Activer le compilateur universel de règles et skills d'agents (opt-in)
spechatch config set agents.compiler.enabled true

# Choisir les IDE IA utilisés par votre équipe (déduplique automatiquement)
spechatch config add agents.targets cursor claude copilot

# Prévisualiser une modification sans écrire sur le disque
spechatch config set mode strict --dry-run

# Inspecter un sous-arbre spécifique en YAML ou JSON
spechatch config show --section agents.compiler
spechatch config get agents.targets --json

# Valider l'intégralité du fichier (signale les erreurs de schéma ET les clés mal orthographiées)
spechatch config validate
```

> **Astuce :** Besoin de modifier une entrée de map dynamique comme un exécuteur de tests ? Utilisez `spechatch config set tests.runners.pytest.command "uv run pytest {targets} --junitxml={report}"`, et supprimez-la à tout moment avec `spechatch config unset tests.runners.pytest`.

---

## Étape 3 — Installer les skills et règles SpecHatch de base, compiler vers vos IDE et connecter MCP

C'est l'étape qui apprend à vos agents de codage IA **comment suivre le développement piloté par les spécifications** dans votre dépôt.

### 3.1. Découvrir et activer les skills et règles SDD de base SpecHatch

`spechatch` inclut des skills SDD intégrés (`spechatch-driven-development`, `spechatch-context`, `spechatch-sync-cursor`) ainsi que des packs de règles (`spechatch-core`, `acceptance-criteria`, `gitflow`, plus les packs de langages).

```bash
# 1. Lister tous les skills intégrés, packs de règles et cibles IDE disponibles
spechatch agents list

# 2. Activer les packs de règles SDD de base dans spechatch.project.yml
spechatch config add agents.rule_packs spechatch-core acceptance-criteria gitflow
```

### 3.2. Optionnel : Ajouter des règles projet personnalisées une seule fois (format canonique)

Avec `agents.compiler.enabled: true`, placez vos règles spécifiques au dépôt une seule fois sous `.spechatch/agents/rules/` (par ex. `.spechatch/agents/rules/api-conventions.md`) :

```markdown
---
name: api-conventions
kind: rule
scope: glob
globs:
  - "src/api/**/*.py"
description: Enforce FastAPI router conventions and typed Pydantic response schemas
priority: 20
---

Every API endpoint must declare an explicit `response_model` and return structured JSON errors.
```

### 3.3. Compiler et installer les skills/règles dans vos IDE

Exécutez `spechatch agents sync` pour lancer le **portail de sécurité Layer 1** (qui bloque les secrets divulgués, l'Unicode bidirectionnel et l'injection de prompts) et compiler tous les packs SDD intégrés + règles canoniques personnalisées vers chaque cible IDE configurée (`.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/`, `AGENTS.md`, `.github/copilot-instructions.md`, `.windsurf/rules/`, `.clinerules/`, `.roo/rules/`, `.continue/rules/`, `.agents/rules/`) :

```bash
# Prévisualiser ce qui sera écrit (0 fichier modifié)
spechatch agents sync --dry-run

# Compiler et installer dans toutes les cibles IDE configurées
spechatch agents sync
```

*(Si vous préférez le mode historique sans compilateur, `spechatch skills sync` et `spechatch rules sync` installent directement les skills et règles de base.)*

### 3.4. Connecter le serveur MCP natif à 19 outils (`spechatch mcp`)

> **Ai-je besoin d'un serveur Incubator avant de configurer MCP ?**
> **Non — configurez `spechatch mcp` dès maintenant.** Le serveur MCP est **100 % autonome par défaut** : il s'exécute localement sur `stdio` directement sur votre dépôt Git sans base de données ni serveur requis. Tous les outils SDD locaux (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_inspect`, `spechatch_step`, `spechatch_verify`, `spechatch_roadmap_sync`, `spechatch_promote`, `spechatch_doctor`, `spechatch_version`, `spechatch_security_*`, `spechatch_test_run`) fonctionnent immédiatement.
> Si vous ajoutez un Incubator d'équipe plus tard (Étape 8), **vous n'aurez jamais besoin de modifier la configuration MCP de votre IDE** — enregistrez simplement `URL` et `API_KEY` via `spechatch secret put` et le même serveur MCP débloquera automatiquement les identifiants atomiques distants, les baux et l'ingestion de santé des tests.

Ajoutez `spechatch` à la configuration MCP de votre IDE (Cursor `.cursor/mcp.json`, Claude Code `.mcp.json`, Antigravity `mcp_config.json`, etc.) :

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

Redémarrez ou rechargez le panneau MCP de votre IDE — vous devriez voir les **19 outils `spechatch_*`** accompagnés de leurs indications explicites `ToolAnnotations` (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).

---

## Étape 4 — Rédiger votre première spécification (avant d'écrire du code)

N'implémentez jamais de fonctionnalités directement sur `main` ou `develop`. Créez d'abord une branche, puis allouez un identifiant de spécification monotone :

```bash
# 1. Créer une branche de fonctionnalité
git checkout -b feature/000001-api-rate-limiting

# 2. Allouer la spec 000001 (crée specification.md, plan.md, tasks.md)
spechatch new spec "Add API Rate Limiting" --version 0.2.0
```

Cela crée :

```text
specs/000001-add-api-rate-limiting/
├── specification.md   # Problème, périmètre et critères d'acceptation GIVEN/WHEN/THEN
├── plan.md            # Architecture technique et frontières de modules
└── tasks.md           # Tâches d'implémentation atomiques et cochables
```

Ouvrez `specs/000001-add-api-rate-limiting/specification.md`, déclarez exactement `files:` et `tests.files:` dans le frontmatter YAML (utilisés plus tard pour la détection de dérive et l'attribution des tests JUnit), et rédigez des critères d'acceptation **GIVEN / WHEN / THEN** testables :

```markdown
---
id: '000001'
kind: spec
title: Add API Rate Limiting
status: draft
version: 0.2.0
files:
  - src/api/rate_limit.py
  - src/api/app.py
tests:
  required: true
  files:
    - tests/test_rate_limit.py
---

## Acceptance Criteria

- [ ] **AC-1:** **GIVEN** a client sending <= 60 requests/minute, **WHEN** requests hit `/api/*`, **THEN** every request succeeds with `X-RateLimit-Remaining` headers.
- [ ] **AC-2:** **GIVEN** a client exceeding 60 requests/minute, **WHEN** the 61st request arrives, **THEN** the API returns HTTP `429 Too Many Requests` with a `Retry-After` header.
- [ ] **AC-3:** **GIVEN** `/health` requests, **WHEN** polled repeatedly, **THEN** health endpoints are exempt from rate limiting.
```

> **Piège courant :** Laisser des exigences vagues comme *« gérer les erreurs proprement »* ou *« réponse rapide »* incite les agents IA à inventer le comportement. Si un point n'est réellement pas encore tranché, écrivez `[NEEDS CLARIFICATION: Should limits be per-IP or per-API-key?]` — l'Étape 5 est conçue pour détecter et résoudre ces marqueurs avant le début du codage.

---

## Étape 5 — Clarifier et approuver (le jalon humain)

Avant de laisser un agent IA écrire du code de production, éliminez toute ambiguïté et vérifiez la conformité aux modèles :

```bash
# 1. Rechercher les marqueurs [NEEDS CLARIFICATION], TBD, TODO et clauses BDD manquantes
spechatch clarify 000001

# 2. Si des marqueurs existent, résolvez-les de manière interactive (ou éditez directement specification.md)
spechatch resolve 000001

# 3. Une fois à 0 marqueur, faire passer status: draft -> clarified
spechatch clarify 000001 --mark-clarified

# 4. Auditer la conformité au modèle par rapport à .spechatch/templates/ (ou aux modèles intégrés)
spechatch inspect 000001
```

Relisez ensuite `specification.md`, `plan.md` et `tasks.md` en tant que **décideur humain**. Une fois satisfait, faites passer `status:` dans le frontmatter de la spécification de `clarified` à `approved` (puis `in_progress` lorsque le codage commence).

> **Pourquoi ce jalon est décisif :** Repérer un cas limite manquant dans une spécification Markdown de 40 lignes prend 30 secondes. Le repérer après qu'un agent IA a modifié 12 fichiers source prend 30 minutes.

---

## Étape 6 — Implémenter avec votre agent IA et suivre l'avancement

Une fois votre constitution, vos règles IDE compilées et votre spécification approuvée en place, donnez l'instruction à votre agent IA :

> *« Charge le contexte du projet avec `spechatch_context` pour la spec `000001`, puis implémente les tâches atomiques dans `specs/000001-add-api-rate-limiting/tasks.md` et écris les tests couvrant `AC-1`–`AC-3`. »*

À mesure que les tâches sont terminées et cochées (`- [x]`) dans `tasks.md`, suivez l'avancement en direct :

```bash
# Inspecter l'avancement de tasks.md (terminées / total)
spechatch step 000001
```

---

## Étape 7 — Appliquer les contrôles qualité, dérive et sécurité

Installez une fois le hook Git pre-commit géré de `spechatch` afin que toute dérive soit détectée automatiquement à chaque commit :

```bash
# 1. Installer le hook pre-commit géré (idempotent ; sûr aux côtés des hooks existants)
spechatch install-hooks

# 2. Vérifier la dérive spec-code, la validité du frontmatter, les fichiers de test liés et la dérive des cibles d'agents
spechatch verify --staged
spechatch agents check

# 3. Exécuter l'audit de sécurité SDD intégré (secrets, Unicode bidi, injection de prompts, sûreté des hooks)
spechatch security audit

# 4. Exécuter les exécuteurs de tests configurés et attribuer les résultats JUnit directement à la spec 000001
spechatch test run
```

> **Ce que détecte `spechatch verify --staged` :**
> - Fichiers de code indexés modifiés sans mise à jour d'une spécification liée (en mode `strict`).
> - Spécifications marquées `done` comportant des cases `AC-*` non cochées.
> - Fichiers de test manquants ou supprimés alors qu'ils sont déclarés dans `tests.files`.
> - Fichiers de règles IDE générés (`.cursor/rules/*.mdc`) modifiés à la main et ayant dérivé par rapport à `.spechatch/agents/`.

---

## Étape 8 — Livrer proprement et passer à l'échelle d'une équipe

### 8.1. Finaliser la spécification, incrémenter la version et mettre à jour la feuille de route / le changelog

Une fois chaque critère d'acceptation (`AC-1`–`AC-3`) vérifié par les tests :

1. Cochez chaque `- [x] **AC-*`** dans `specification.md` et passez `status: done`.
2. Synchronisez SemVer, `specs/ROADMAP.md` et `CHANGELOG.md` :

```bash
# 1. Incrémenter SemVer atomiquement dans pyproject.toml / package.json / Cargo.toml / README.md / lockfile
spechatch version bump minor

# 2. Régénérer specs/ROADMAP.md depuis le frontmatter de toutes les spécifications
spechatch roadmap sync

# 3. Générer/mettre à jour CHANGELOG.md au format Keep a Changelog depuis les specs terminées
spechatch changelog -o CHANGELOG.md

# 4. Vérification complète finale avant de commiter
spechatch verify
```

Commitez vos changements sur `feature/000001-api-rate-limiting`, ouvrez une PR (ou fusionnez dans `develop`) et livrez !

### 8.2. Étapes suivantes optionnelles : Contrôles CI et Incubator d'équipe

Lorsque votre dépôt grandit vers plusieurs ingénieurs ou des agents IA en parallèle :

- **Contrôles GitHub Actions / GitLab CI prêts à l'emploi :**
  ```bash
  spechatch ci init --provider github
  ```
- **Serveur Incubator multi-projets auto-hébergé** (identifiants atomiques inter-branches, baux consultatifs sur les specs, approbations de phase réservées aux humains, suivi des régressions JUnit et registre de packs de règles d'organisation) :
  ```bash
  # Générer le Dockerfile de production et docker-compose.yml
  spechatch incubator init

  # Démarrer localement avec authentification Bearer par clé API et RBAC activés
  spechatch serve --auth

  # Pointer votre CLI + serveur MCP vers l'Incubator (aucune reconfiguration MCP nécessaire !)
  spechatch secret put URL http://127.0.0.1:8787
  spechatch secret put API_KEY shk_your_key_here
  spechatch secret put AUTO_SYNC true
  ```

Consultez [Configuration du serveur Incubator](/fr/guides/incubator-setup/) et [Compilateur d'agents universel](/fr/guides/universal-agent-compiler/) pour aller plus loin.
