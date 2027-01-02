---
title: "Référence CLI complète"
description: "Référence complète de chaque commande CLI spechatch, sous-commande, option, exemple, fichier et code de sortie (générée depuis spechatch man)."
---
Référence complète de chaque commande `spechatch`, sous-commande imbriquée, drapeau, option, exemple, fichier et code de sortie — générée directement à partir de l'analyseur CLI actif (`spechatch man --markdown`).

---

## Options globales

```bash
spechatch [--version] [--config PATH] [--lang LOCALE] <command> [options]
```

| Argument / Option | Description |
| :--- | :--- |
| `--version` | Affiche le numéro de version du programme et quitte. |
| `--config` `CONFIG` | Chemin vers `spechatch.project.yml` (surcharge `SPECHATCH_CONFIG`). |
| `--lang` `LANG` | Locale pour les modèles générés et la feuille de route (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE` ; surcharge `SPECHATCH_LOCALE` et `spechatch.project.yml`). |
| `--timeout` `SECONDS` | Délai d'expiration HTTP en secondes pour les requêtes vers l'Incubator (surcharge `SPECHATCH_TIMEOUT` ; défaut : 30). |

---

## Index des commandes

- **Commandes SDD locales :** [`agents`](#spechatch-agents) · [`ask`](#spechatch-ask) · [`attest`](#spechatch-attest) · [`board`](#spechatch-board) · [`changelog`](#spechatch-changelog) · [`ci`](#spechatch-ci) · [`clarify`](#spechatch-clarify) · [`completion`](#spechatch-completion) · [`config`](#spechatch-config) · [`constitute`](#spechatch-constitute) · [`create`](#spechatch-create) · [`decisions`](#spechatch-decisions) · [`doctor`](#spechatch-doctor) · [`estimate`](#spechatch-estimate) · [`git`](#spechatch-git) · [`hatch`](#spechatch-hatch) · [`init`](#spechatch-init) · [`inspect`](#spechatch-inspect) · [`install-hooks`](#spechatch-install-hooks) · [`lessons`](#spechatch-lessons) · [`link`](#spechatch-link) · [`man`](#spechatch-man) · [`mcp`](#spechatch-mcp) · [`new`](#spechatch-new) · [`promote`](#spechatch-promote) · [`resolve`](#spechatch-resolve) · [`retro`](#spechatch-retro) · [`revalidate`](#spechatch-revalidate) · [`roadmap`](#spechatch-roadmap) · [`rules`](#spechatch-rules) · [`sandbox`](#spechatch-sandbox) · [`search`](#spechatch-search) · [`secret`](#spechatch-secret) · [`security`](#spechatch-security) · [`setup`](#spechatch-setup) · [`skills`](#spechatch-skills) · [`status`](#spechatch-status) · [`step`](#spechatch-step) · [`test`](#spechatch-test) · [`transition`](#spechatch-transition) · [`understand`](#spechatch-understand) · [`verify`](#spechatch-verify) · [`version`](#spechatch-version)
- **Commandes Incubator & Équipe (optionnelles) :** [`admin`](#spechatch-admin) · [`approve`](#spechatch-approve) · [`bootstrap`](#spechatch-bootstrap) · [`claim`](#spechatch-claim) · [`context`](#spechatch-context) · [`epic`](#spechatch-epic) · [`healthcheck`](#spechatch-healthcheck) · [`incubator`](#spechatch-incubator) · [`ping`](#spechatch-ping) · [`revise`](#spechatch-revise) · [`serve`](#spechatch-serve) · [`sync`](#spechatch-sync) · [`webhook`](#spechatch-webhook)

---

## `spechatch admin`

Commandes d'initialisation opérateur et de récupération d'urgence directement sur la base de données via `SPECHATCH_DATABASE_URL` (nécessite l'extra optionnel `[incubator]`). Toutes les actions privilégiées sont enregistrées dans la table `auth_audit_events`.

```bash
spechatch admin <init|reset-password|transfer-superuser>
```

### `spechatch admin init`

Création interactive unique du superuser initial et de la clé API humaine.

```bash
spechatch admin init [--username USERNAME] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argument / Option | Description |
| :--- | :--- |
| `--username` `USERNAME` | Nom d'utilisateur du superuser (invite par défaut). |
| `--full-name` `FULL_NAME` | Nom complet du superuser. |
| `--key-name` `KEY_NAME` | Libellé de la clé API humaine initiale. |

### `spechatch admin reset-password`

Réinitialise le mot de passe d'un utilisateur directement en base et fait éventuellement tourner ses clés API.

```bash
spechatch admin reset-password <username> [--rotate-key] [--key-name KEY_NAME]
```

| Argument / Option | Description |
| :--- | :--- |
| `username` | Nom d'utilisateur à réinitialiser. |
| `--rotate-key` | Révoque toutes les clés API existantes de cet utilisateur et génère une nouvelle clé affichée une seule fois. |
| `--key-name` `KEY_NAME` | Libellé de la nouvelle clé API générée. |

### `spechatch admin transfer-superuser`

Désactive un superuser sortant (en révoquant toutes ses clés) et promeut/crée un remplaçant.

```bash
spechatch admin transfer-superuser [--from FROM_USER] [--to TO_USER] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argument / Option | Description |
| :--- | :--- |
| `--from` `FROM_USER` | *(requis)* Nom d'utilisateur du superuser sortant. |
| `--to` `TO_USER` | *(requis)* Nom d'utilisateur du superuser remplaçant. |
| `--full-name` `FULL_NAME` | Nom complet en cas de création d'un tout nouvel utilisateur remplaçant. |
| `--key-name` `KEY_NAME` | Libellé de la nouvelle clé API du superuser remplaçant. |

**Exemples :**

```bash
# Créer de manière interactive le superuser initial et afficher une clé API humaine shk_* à usage unique.
spechatch admin init

# Réinitialiser le mot de passe Argon2id d'alice, révoquer ses anciennes clés API et générer une nouvelle clé shk_*.
spechatch admin reset-password alice --rotate-key

# Rétrograder et désactiver alice (révocation des clés) et promouvoir bob en superuser.
spechatch admin transfer-superuser --from alice --to bob
```

**Fichiers concernés :**

- `~/.config/spechatch/.env` — Magasin global de secrets contenant `SPECHATCH_DATABASE_URL`.

**Codes de sortie :** `0` Opération administrative réussie. · `1` Extra `[incubator]` manquant, conflit de verrouillage superuser ou erreur de base de données.

**Voir aussi :** [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch secret`](#spechatch-secret)

---

## `spechatch agents`

Liste, synchronise ou installe des skills d'agents SDD et packs de règles intégrés ou issus de marketplaces vers toutes les cibles configurées dans `spechatch.project.yml` (`antigravity`, `cursor`, `claude`, `codex`, `copilot`). Utilisez `agents market` pour découvrir, analyser la sécurité avant installation, installer et mettre à jour des skills depuis des dépôts GitHub publics ou des index JSON de marketplaces ouverts.

```bash
spechatch agents <add|catalog|check|import|list|market|pull|push|registry|remove|sync>
```

### `spechatch agents add`

Active un ou plusieurs skills et règles intégrés dans `spechatch.project.yml`.

```bash
spechatch agents add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à activer. |
| `--sync` | Génère et synchronise immédiatement les fichiers nouvellement activés. |
| `--global` | Installe les skills intégrés dans les répertoires globaux utilisateur de vos IDE (sans `spechatch.project.yml` requis). |
| `--ide` `CSV` | Cibles IDE globales pour `--global` : `auto`, `all`, ou liste séparée par des virgules `antigravity,claude,cursor,codex` (défaut : `auto`). |
| `--target-dir` `PATH` | Répertoire de destination explicite pour l'installation globale avec `--global`. |
| `--force` | Écrase les fichiers existants non gérés lors de l'utilisation de `--global`. |
| `--dry-run` | Prévisualise les installations globales planifiées sans écrire de fichiers. |

### `spechatch agents catalog`

Parcourt les skills et règles intégrés disponibles par niveau.

```bash
spechatch agents catalog [--tier {core|methodology|tooling|custom}]
```

| Argument / Option | Description |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtre de niveau optionnel (`core`, `methodology`, `tooling` ou `custom`). |

### `spechatch agents check`

Vérifie que les fichiers cibles d'agents compilés correspondent aux sources canoniques (code de sortie `1` en cas de dérive).

```bash
spechatch agents check [--targets TARGETS]
```

| Argument / Option | Description |
| :--- | :--- |
| `--targets` `TARGETS` | Surcharge optionnelle des cibles IDE séparées par des virgules (par ex. `cursor,claude,windsurf`). |

### `spechatch agents import`

Importe des règles et skills IDE existants (brownfield) dans `agents.compiler.source_dir`.

```bash
spechatch agents import [--from {auto|antigravity|cursor|claude|copilot|windsurf|cline|roo|continue}] [--dry-run] [--force]
```

| Argument / Option | Description |
| :--- | :--- |
| `--from` `auto`/`antigravity`/`cursor`/`claude`/`copilot`/`windsurf`/`cline`/`roo`/`continue` | Source IDE à importer (défaut : détection automatique de tous les IDE connus). |
| `--dry-run` | Prévisualise les imports canoniques prévus sans écrire aucun fichier. |
| `--force` | Écrase les fichiers canoniques existants dans `agents.compiler.source_dir`. |

### `spechatch agents list`

Affiche le statut de synchronisation des skills et règles configurés.

```bash
spechatch agents list
```

### `spechatch agents market`

Découvre, analyse la sécurité, installe et met à jour des skills depuis des dépôts GitHub publics ou des index JSON.

```bash
spechatch agents market <install|list|search|update>
```

#### `spechatch agents market install`

Analyse la sécurité et installe un skill dans `.spechatch/packs/skills/<name>/`.

```bash
spechatch agents market install <source> [skill_name] [--ref REF] [--force] [--sync] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `source` | Dépôt GitHub (`owner/repo` ou `owner/repo@ref`) ou URL d'index JSON. |
| `skill_name` | Nom du skill à installer (optionnel lorsque le dépôt ne contient qu'un seul skill). |
| `--ref` `REF` | Surcharge de branche, tag ou SHA de commit. |
| `--force` | Outrepasse les blocages de l'analyse de sécurité pré-installation. |
| `--sync` | Synchronise immédiatement le skill installé vers les cibles IDE configurées. |
| `--json` | Émet une sortie JSON. |

#### `spechatch agents market list`

Liste les skills disponibles dans un dépôt GitHub public (`owner/repo`) ou une URL d'index JSON.

```bash
spechatch agents market list <source> [--ref REF] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `source` | Dépôt GitHub (`owner/repo` ou `owner/repo@ref`) ou URL d'index JSON. |
| `--ref` `REF` | Surcharge de branche, tag ou SHA de commit. |
| `--json` | Émet une sortie JSON. |

#### `spechatch agents market search`

Recherche par mot-clé dans les `agents.marketplaces` configurés (ou dépôts `--source`).

```bash
spechatch agents market search <query> [--source SOURCE] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `query` | Mot-clé à rechercher dans les noms et descriptions de skills. |
| `--source` `SOURCE` | Surcharge ou précise une ou plusieurs sources marketplace à interroger (répétable). |
| `--json` | Émet une sortie JSON. |

#### `spechatch agents market update`

Récupère à nouveau et réanalyse les skills marketplace installés depuis leurs sources enregistrées.

```bash
spechatch agents market update [skill_name] [--force] [--sync] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `skill_name` | Nom optionnel d'un seul skill installé à mettre à jour (met tout à jour si omis). |
| `--force` | Outrepasse les blocages de l'analyse de sécurité pré-installation. |
| `--sync` | Resynchronise immédiatement les skills mis à jour vers les cibles IDE configurées. |
| `--json` | Émet une sortie JSON. |

### `spechatch agents pull`

Récupère un pack d'agent d'organisation versionné depuis le registre Incubator.

```bash
spechatch agents pull <name> [--version VERSION] [--dest DEST] [--sync]
```

| Argument / Option | Description |
| :--- | :--- |
| `name` | Nom du pack d'organisation à récupérer. |
| `--version` `VERSION` | Version spécifique à récupérer (défaut : dernière version publiée). |
| `--dest` `DEST` | Répertoire de destination optionnel (défaut : `.spechatch/packs/<name>`). |
| `--sync` | Compile/synchronise immédiatement les cibles d'agents après récupération. |

### `spechatch agents push`

Publie un pack d'agent d'organisation versionné dans le registre Incubator (`maintainer+`).

```bash
spechatch agents push <name> [--version VERSION] [--dir PACK_DIR] [--description DESCRIPTION]
```

| Argument / Option | Description |
| :--- | :--- |
| `name` | Nom du pack (correspond à `^[a-z0-9][a-z0-9_-]*$`). |
| `--version` `VERSION` | *(requis)* Version SemVer du pack publié (par ex. `1.0.0`). |
| `--dir` `PACK_DIR` | Répertoire source à empaqueter (défaut : `.spechatch/packs/<name>`). |
| `--description` `DESCRIPTION` | Courte description optionnelle du pack d'organisation. |

### `spechatch agents registry`

Liste les packs d'agents d'organisation publiés sur le registre Incubator.

```bash
spechatch agents registry [--all-versions]
```

| Argument / Option | Description |
| :--- | :--- |
| `--all-versions` | Affiche toutes les versions publiées au lieu de la seule dernière version par pack. |

### `spechatch agents remove`

Désactive un ou plusieurs skills et règles intégrés dans `spechatch.project.yml`.

```bash
spechatch agents remove <NAME...>
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à désactiver. |

### `spechatch agents sync`

Génère et synchronise les skills et règles configurés.

```bash
spechatch agents sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dry-run` | Affiche les actions prévues sans modifier aucun fichier. |
| `--diff` | Affiche les diffs unifiés sans modifier aucun fichier. |
| `--force` | Écrase les fichiers existants non gérés. |
| `--targets` `TARGETS` | Surcharge optionnelle des cibles IDE séparées par des virgules lorsque `agents.compiler.enabled` vaut `true` (par ex. `cursor,claude`). |

**Exemples :**

```bash
# Inspecter le statut de synchronisation (synced, drifted, missing, unmanaged) pour tous les skills et règles configurés.
spechatch agents list

# Prévisualiser les diffs unifiés pour .agents/, .cursor/, .claude/, CLAUDE.md et AGENTS.md sans écrire.
spechatch agents sync --diff

# Lister tous les Agent Skills (SKILL.md) publiés dans un dépôt GitHub public.
spechatch agents market list anthropics/skills

# Analyser la sécurité, installer un skill dans .spechatch/packs/skills/ et synchroniser tous les IDE.
spechatch agents market install anthropics/skills pdf --sync
```

**Fichiers concernés :**

- `spechatch.project.yml` — Définit `agents.targets`, `agents.skills`, `agents.rule_packs` et `agents.marketplaces`.
- `.spechatch/packs/skills/` — Skills marketplace tiers installés et manifestes de provenance.
- `.agents/skills/` — Répertoires de skills SDD Antigravity.
- `.cursor/rules/` — Miroirs de règles Cursor `.mdc`.
- `CLAUDE.md / AGENTS.md` — Instructions gérées consolidées pour Claude Code et Codex.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch skills`](#spechatch-skills), [`spechatch rules`](#spechatch-rules), [`spechatch security`](#spechatch-security), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch approve`

Enregistre une approbation humaine immuable d'un jalon pour une phase de spécification (`specify`, `clarify`, `plan`, `tasks` ou `implement`) sur le serveur Incubator. Les approbations sont liées cryptographiquement aux `content_hash` et `constitution_hash` actuels de la spécification, et requièrent une clé API humaine lorsque `SPECHATCH_AUTH_ENABLED=true`.

```bash
spechatch approve <SPEC_ID...> [--phase {specify|clarify|plan|tasks|implement}] [--comment COMMENT]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Un ou plusieurs identifiants de spécification à approuver (séparés par des espaces ou des virgules). |
| `--phase` `specify`/`clarify`/`plan`/`tasks`/`implement` | *(requis)* Phase du cycle de vie SDD approuvée. |
| `--comment` `COMMENT` | Note de relecture optionnelle. |

**Exemples :**

```bash
# Approuver le plan technique de la spec 000012 sur l'Incubator.
spechatch approve 000012 --phase plan

# Enregistrer la validation finale d'implémentation avec un commentaire d'audit.
spechatch approve 000012 --phase implement --comment "Verified tests and migrations"
```

**Codes de sortie :** `0` Jalon d'approbation enregistré. · `1` Spécification introuvable, Incubator injoignable ou `403 Forbidden` (clé API non humaine).

**Voir aussi :** [`spechatch revise`](#spechatch-revise), [`spechatch context`](#spechatch-context), [`spechatch verify`](#spechatch-verify)

---

## `spechatch ask`

Questions-réponses déterministes sans LLM sur la documentation officielle via l'index localisé `https://spechatch.dev[/<lang>]/guides/index.json` (prend en charge `en-US`, `it-IT`, `es-ES`, `fr-FR` avec repli automatique vers `en-US`). Met en cache l'index localement avec validation ETag et bascule sur le manuel intégré `spechatch man` hors ligne ou avec `--offline`.

```bash
spechatch ask <question...> [--locale LOCALE] [--limit LIMIT] [--json] [--offline] [--no-cache]
```

| Argument / Option | Description |
| :--- | :--- |
| `question` | Question ou mots-clés à rechercher dans `spechatch.dev/guides`. |
| `--locale` `LOCALE` | Locale cible pour la réponse (par défaut : `en-US` ; prend en charge `en-US`, `it-IT`, `es-ES`, `fr-FR`). |
| `--limit` `LIMIT` | Nombre maximal de sections classées à retourner (`1`-`20`, par défaut : `5`). |
| `--json` | Produit une sortie JSON structurée (utilisée par la compétence core `spechatch-ask`). |
| `--offline` | Ignore le réseau et recherche dans le cache local ou le manuel intégré. |
| `--no-cache` | Ignore le cache local et télécharge un nouvel index depuis `spechatch.dev`. |

**Exemples :**

```bash
spechatch ask "how do I configure sandbox"
spechatch ask "comment configurer sandbox" --locale fr-FR
spechatch ask "architectural decisions" --json --limit 3
spechatch ask "secret put" --offline
```

---

## `spechatch board`

Ouvre dans votre navigateur le Spec Board & Dependency Graph interactif ([ Board | Graph | Decisions ]). En mode Incubator, échange votre clé API de projet contre un ticket à usage unique de 30 secondes qui définit un cookie de session HttpOnly (sans jamais exposer de clé API dans les URL) et diffuse les mises à jour SSE en temps réel. Passez `--local` pour prévisualiser localement sur `127.0.0.1` exactement le même tableau statique zéro-XSS sans aucun serveur.

```bash
spechatch board [--view {board|graph}] [--no-open] [--ttl TTL] [--local] [--port PORT] [--project PROJECT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--view` `board`/`graph` | Vue initiale à ouvrir (défaut : `board`). |
| `--no-open` | Affiche l'URL de lancement sans ouvrir le navigateur automatiquement. |
| `--ttl` `TTL` | Durée de la session navigateur en secondes (300..86400, défaut : 7200). |
| `--local` | Sert le Spec Board localement sur `127.0.0.1` sans serveur Incubator. |
| `--port` `PORT` | Port TCP pour le mode `--local` (défaut : 0 pour un port libre automatique). |
| `--project` `PROJECT` | Surcharge le slug de projet Incubator cible. |
| `--json` | Émet une sortie JSON lisible par machine. |

**Exemples :**

```bash
# Génère un ticket à usage unique sur l'Incubator et ouvre le Spec Board en direct.
spechatch board

# Affiche une URL à usage unique ouvrant directement la vue Dependency Graph.
spechatch board --view graph --no-open --json

# Sert le Spec Board & Dependency Graph interactif en local sur 127.0.0.1.
spechatch board --local
```

**Codes de sortie :** `0` URL générée/ouverte ou serveur local arrêté proprement. · `1` Configuration manquante, Incubator injoignable ou clé API non autorisée.

**Voir aussi :** [`spechatch status`](#spechatch-status), [`spechatch serve`](#spechatch-serve), [`spechatch context`](#spechatch-context), [`spechatch link`](#spechatch-link)

---

## `spechatch bootstrap`

Initialise de manière idempotente les compteurs d'identifiants monotones du serveur Incubator (plus grand ID local + 1) et met à jour toutes les spécifications locales existantes dans le registre en direct de la feuille de route du projet. À exécuter une fois lors de la connexion d'un dépôt local existant à un serveur Incubator ou après la création locale hors ligne d'identifiants.

```bash
spechatch bootstrap
```

**Exemples :**

```bash
# Initialiser les compteurs et importer toutes les specs locales dans le projet Incubator correspondant à spechatch.project.yml.
spechatch bootstrap

# Initialiser à l'aide d'un fichier de configuration de projet explicite.
spechatch --config custom.project.yml bootstrap
```

**Fichiers concernés :**

- `spechatch.project.yml` — Slug du projet et définitions des compteurs.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch serve`](#spechatch-serve), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch sync`](#spechatch-sync)

---

## `spechatch changelog`

Génère un document Markdown déterministe au format Keep a Changelog (ou du JSON structuré) directement à partir des spécifications terminées et versionnées sur le disque. Les versions sont triées par SemVer décroissant et regroupées en Features (`spec`, `epic`), Bug Fixes (`bugfix`, `hotfix`) et Other.

```bash
spechatch changelog [--version VER] [--output PATH] [--include-unreleased] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--version` `VER` | Génère les notes de version pour une seule version SemVer (par ex. `0.39.0`). |
| `-o`, `--output` `PATH` | Écrit le Markdown généré dans `PATH` au lieu de stdout (par ex. `CHANGELOG.md`). |
| `--include-unreleased` | Inclut les spécifications actives non terminées dans une section `[Unreleased]`. |
| `--json` | Émet du JSON structuré au lieu de Markdown. |

**Exemples :**

```bash
# Afficher le changelog complet de toutes les versions terminées sur stdout.
spechatch changelog

# Écrire le changelog déterministe dans CHANGELOG.md avec fins de ligne UTF-8 LF.
spechatch changelog -o CHANGELOG.md

# Générer les notes de version pour une seule version SemVer (utile pour GitHub Releases).
spechatch changelog --version 0.39.0

# Émettre du JSON structuré incluant les specs actives non terminées sous unreleased.
spechatch changelog --include-unreleased --json
```

**Fichiers concernés :**

- `spechatch.project.yml` — Chemins du projet et définitions des statuts.
- `CHANGELOG.md` — Cible habituelle avec `-o` / `--output`.

**Codes de sortie :** `0` Changelog généré avec succès. · `1` Erreur de configuration ou la `--version` demandée n'a aucune spécification terminée.

**Voir aussi :** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new)

---

## `spechatch ci`

Génère un workflow de vérification GitHub Actions prêt à l'emploi (`.github/workflows/spechatch-verify.yml`) et produit des rapports de synthèse de PR idempotents en Markdown ou JSON indiquant les spécifications touchées, la progression des critères d'acceptation (AC) et les constats de vérification/dérive.

```bash
spechatch ci <init|pr-comment|summary>
```

### `spechatch ci init`

Génère `.github/workflows/spechatch-verify.yml` pour la vérification et le commentaire de PR.

```bash
spechatch ci init [--provider {github}] [--path PATH] [--branches CSV] [--python-version VER] [--no-remote] [--no-pr-comment] [--force] [--dry-run]
```

| Argument / Option | Description |
| :--- | :--- |
| `--provider` `github` | Modèle de fournisseur CI (défaut : `github`). |
| `--path` `PATH` | Chemin du workflow généré (défaut : `.github/workflows/spechatch-verify.yml`). |
| `--branches` `CSV` | Branches déclencheuses séparées par des virgules (défaut : `main,develop`). |
| `--python-version` `VER` | Version de Python pour `setup-uv` (défaut : `3.11`). |
| `--no-remote` | Omet le branchement optionnel d'envoi de santé des tests `--remote` vers l'Incubator. |
| `--no-pr-comment` | Omet l'étape de commentaire de synthèse PR idempotent et la permission `pull-requests: write`. |
| `--force` | Écrase un fichier de workflow existant. |
| `--dry-run` | Affiche le workflow généré sur stdout sans écrire sur le disque. |

### `spechatch ci pr-comment`

Génère un commentaire de revue de PR déterministe et épinglé (sticky) en Markdown ou JSON (`000156`).

```bash
spechatch ci pr-comment [--base REF] [--lint-tests] [--coverage] [--allow-orphan] [--include-security] [--no-roadmap] [--no-footer] [--markdown] [--json] [--output PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `--diff`, `--base` `REF` | Référence de base Git pour le diff merge-base (par ex. `origin/main`). |
| `--lint-tests` | Exécute les contrôles statiques anti-faux-vert des fichiers de test pendant la vérification. |
| `--coverage` | Inclut la détection de couverture des fichiers source orphelins/sans spec dans le commentaire de PR (`000159`). |
| `--allow-orphan` | Supprime les constats `unspecced_code_change` tout en continuant de rapporter la couverture des specs. |
| `--include-security` | Inclut la synthèse et les constats de l'audit de sécurité hors ligne. |
| `--no-roadmap` | Ignore la vérification de dérive de `specs/ROADMAP.md`. |
| `--no-footer` | Masque le pied de page d'attribution SpecHatch dans la sortie Markdown. |
| `--markdown` | Émet un commentaire de PR épinglé en GitHub-Flavored Markdown (défaut). |
| `--json` | Émet un rapport `PRCommentReport` structuré en JSON au lieu du Markdown. |
| `-o`, `--output` `PATH` | Écrit le commentaire de PR généré dans `PATH` au lieu de stdout. |

### `spechatch ci summary`

Vérifie les spécifications et émet un résumé PR en Markdown ou JSON (specs touchées, progression AC, constats).

```bash
spechatch ci summary [--base REF] [--no-roadmap] [--markdown] [--json] [--output PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `--base` `REF` | Référence Git de base pour comparer les fichiers modifiés (par ex. `origin/main`). |
| `--no-roadmap` | Ignore la vérification de dérive de `specs/ROADMAP.md`. |
| `--markdown` | Émet du GitHub-Flavored Markdown avec marqueur de commentaire PR idempotent (défaut). |
| `--json` | Émet du JSON structuré au lieu de Markdown. |
| `-o`, `--output` `PATH` | Écrit le résumé généré dans `PATH` en plus ou au lieu de stdout. |

**Exemples :**

```bash
# Générer .github/workflows/spechatch-verify.yml avec commentaire de PR et synchro Incubator optionnelle.
spechatch ci init

# Prévisualiser un workflow GitHub Actions autonome sans écrire sur le disque.
spechatch ci init --branches main --no-remote --dry-run

# Vérifier les specs par rapport à origin/main et écrire un commentaire de synthèse PR idempotent.
spechatch ci summary --base origin/main --markdown -o spechatch-pr-summary.md

# Émettre du JSON structuré avec les specs touchées, les compteurs AC et les constats de vérification.
spechatch ci summary --json
```

**Fichiers concernés :**

- `.github/workflows/spechatch-verify.yml` — Workflow GitHub Actions généré par défaut.
- `spechatch.project.yml` — Chemins du projet, exécuteurs de tests et mode de vérification.

**Codes de sortie :** `0` Workflow généré ou résumé de vérification CI réussi. · `1` Le workflow existe déjà (sans `--force`) ou la vérification stricte a échoué.

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch claim`

Acquiert, renouvelle ou libère un bail consultatif souple avec TTL sur une spécification dans l'Incubator afin que des développeurs ou agents IA en parallèle ne travaillent pas simultanément sur la même spécification. Les baux expirés sont libérés automatiquement.

```bash
spechatch claim <SPEC_ID...> [--ttl TTL] [--force] [--release]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Un ou plusieurs identifiants de spécification à réclamer ou libérer (séparés par des espaces ou des virgules). |
| `--ttl` `TTL` | Durée TTL du bail en secondes (défaut : `1800`). |
| `--force` | Outrepasse un bail actif existant. |
| `--release` | Libère le bail actif sur cette spécification. |

**Exemples :**

```bash
# Acquérir ou renouveler un bail consultatif de 60 minutes sur la spec 000015.
spechatch claim 000015 --ttl 3600

# Libérer explicitement votre bail actif sur la spec 000015.
spechatch claim 000015 --release
```

**Codes de sortie :** `0` Bail acquis, renouvelé ou libéré. · `1` Spécification déjà louée par un autre acteur (utilisez `--force` pour reprendre) ou Incubator injoignable.

**Voir aussi :** [`spechatch context`](#spechatch-context), [`spechatch epic`](#spechatch-epic), [`spechatch step`](#spechatch-step)

---

## `spechatch clarify`

Audite une spécification à la recherche d'ambiguïtés (phase Clarify du SDD — éliminer la « taxe d'ambiguïté ») : détecte les marqueurs numérotés `[NEEDS CLARIFICATION]`, les placeholders `TBD`/`TODO`, les critères d'acceptation `GIVEN/WHEN/THEN` manquants ou vagues, ainsi que les sections Out of Scope manquantes. Prend en charge la résolution interactive (`--interactive`) ou scriptée (`--answer N=TEXT`) avec journal Q&A daté `## Clarifications` et transition contrôlée vers `status: clarified` (`--mark-clarified`).

```bash
spechatch clarify <SPEC_ID...> [--interactive] [--answer N=TEXT] [--mark-clarified] [--remote] [--local] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Un ou plusieurs identifiants de spécifications cibles (séparés par des espaces ou des virgules, par ex. `000052 BUG-0001`). |
| `--interactive` | Invite de façon interactive à résoudre chaque marqueur `[NEEDS CLARIFICATION]`. |
| `--answer` `N=TEXT` | Résout le marqueur `#N` de façon non interactive (répétable, par ex. `--answer 1='30m TTL'`). |
| `--mark-clarified` | Fait passer le statut du frontmatter à `clarified` et synchronise `ROADMAP.md` dès qu'il reste 0 ambiguïté bloquante. |
| `--remote` | Met à jour la spécification clarifiée dans le registre Incubator. |
| `--local` | Conserve la transition de statut en local même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Émet un rapport de clarification JSON lisible par machine. |

**Exemples :**

```bash
# Auditer la spec 000052 pour détecter les ambiguïtés non résolues, les AC vagues et les sections manquantes.
spechatch clarify 000052

# Résoudre de manière interactive chaque marqueur [NEEDS CLARIFICATION] et promouvoir vers clarified.
spechatch clarify 000052 --interactive --mark-clarified

# Résoudre le marqueur #1 de manière non interactive, journaliser la Q&A, passer à clarified et synchroniser la feuille de route.
spechatch clarify 000052 --answer 1='Use 30m TTL' --mark-clarified

# Émettre une sortie structurée JSON de l'audit clarify pour la CI ou les agents IA.
spechatch clarify 000052 --json
```

**Fichiers concernés :**

- `specs/<id>-<slug>/specification.md` — Spécification principale analysée et mise à jour.
- `specs/ROADMAP.md` — Synchronisé lorsque `--mark-clarified` modifie le statut.

**Codes de sortie :** `0` La spécification compte 0 ambiguïté bloquante et est prête pour `clarified`. · `1` Des ambiguïtés bloquantes subsistent, ID de spécification/marqueur invalide ou erreur de configuration.

**Voir aussi :** [`spechatch new`](#spechatch-new), [`spechatch test`](#spechatch-test), [`spechatch verify`](#spechatch-verify), [`spechatch approve`](#spechatch-approve)

---

## `spechatch completion`

Génère ou installe des scripts natifs d'autocomplétion shell sans dépendance pour `zsh`, `bash` ou `fish`, dérivés directement de l'analyseur CLI actif. Les scripts complètent toutes les commandes principales, les sous-commandes imbriquées, les options, les choix de valeurs (`--lang`, `--phase`, `--transport`, `man <command>`, `new <kind>`), les chemins de fichiers/répertoires ainsi que les identifiants de specs/epics actifs depuis `specs/` avec réponse instantanée sur `Tab`.

```bash
spechatch completion <shell> [--install] [--dir PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `shell` (`zsh`, `bash`, `fish`, `powershell`) | Shell cible (`zsh`, `bash` ou `fish`). |
| `--install` | Installe le script de complétion dans le répertoire de complétion utilisateur du shell. |
| `--dir` `PATH` | Répertoire cible personnalisé pour `--install`. |

**Exemples :**

```bash
# Activer dynamiquement les complétions zsh dans le shell courant (à ajouter à ~/.zshrc).
eval "$(spechatch completion zsh)"

# Installer _spechatch dans ~/.zsh/completions/ pour le chargement automatique via fpath.
spechatch completion zsh --install

# Installer les complétions bash dans ~/.local/share/bash-completion/completions/spechatch.
spechatch completion bash --install

# Installer les complétions fish dans ~/.config/fish/completions/spechatch.fish.
spechatch completion fish --install
```

**Fichiers concernés :**

- `~/.zsh/completions/_spechatch` — Cible d'installation par défaut pour zsh.
- `~/.local/share/bash-completion/completions/spechatch` — Cible d'installation par défaut pour bash.
- `~/.config/fish/completions/spechatch.fish` — Cible d'installation par défaut pour fish.

**Codes de sortie :** `0` Script de complétion affiché ou installé avec succès. · `1` Shell non pris en charge ou erreur d'écriture sur le système de fichiers lors de `--install`.

**Voir aussi :** [`spechatch man`](#spechatch-man), [`spechatch create`](#spechatch-create)

---

## `spechatch config`

Inspecte, valide et modifie `spechatch.project.yml` en toute sécurité depuis la CLI sans éditer le YAML à la main. Prend en charge les requêtes par chemin pointé (`show`, `get`, `path`), les mutations validées par schéma (`set`, `add`, `remove`, `unset`) avec `--dry-run` et `--json`, ainsi que la détection stricte des clés inconnues (`validate`).

```bash
spechatch config <add|get|path|remove|set|show|unset|validate>
```

### `spechatch config add`

Ajoute de manière idempotente des valeurs uniques à une clé de type liste dans `spechatch.project.yml`.

```bash
spechatch config add <key> <values...> [--dry-run] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Clé de chemin pointé de type liste (par ex. `agents.targets`). |
| `values` | Une ou plusieurs valeurs à ajouter. |
| `--dry-run` | Valide sans écrire sur le disque. |
| `--json` | Émet une sortie JSON. |

### `spechatch config get`

Lit une seule valeur par chemin pointé depuis `spechatch.project.yml`.

```bash
spechatch config get <key> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Clé de chemin pointé (par ex. `locale`, `agents.compiler.enabled`). |
| `--json` | Émet une sortie JSON. |

### `spechatch config path`

Affiche le chemin résolu vers `spechatch.project.yml`.

```bash
spechatch config path
```

### `spechatch config remove`

Supprime des valeurs d'une clé de type liste dans `spechatch.project.yml`.

```bash
spechatch config remove <key> <values...> [--dry-run] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Clé de chemin pointé de type liste (par ex. `agents.targets`). |
| `values` | Une ou plusieurs valeurs à supprimer. |
| `--dry-run` | Valide sans écrire sur le disque. |
| `--json` | Émet une sortie JSON. |

### `spechatch config set`

Valide et définit une clé de chemin pointé dans `spechatch.project.yml`.

```bash
spechatch config set <key> <value> [--dry-run] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Clé de chemin pointé (par ex. `agents.compiler.enabled`, `mode`). |
| `value` | Nouvelle valeur (conversion YAML/JSON appliquée selon le type du schéma). |
| `--dry-run` | Valide sans écrire sur le disque. |
| `--json` | Émet une sortie JSON. |

### `spechatch config show`

Affiche la configuration `spechatch.project.yml` validée (ou un sous-arbre).

```bash
spechatch config show [--section PATH] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--section` `PATH` | Sous-arbre optionnel par chemin pointé à afficher (par ex. `agents.compiler`, `tests`). |
| `--json` | Émet une sortie JSON. |

### `spechatch config unset`

Supprime une entrée de map dynamique ou réinitialise un champ optionnel à sa valeur par défaut du schéma.

```bash
spechatch config unset <key> [--dry-run] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Clé de chemin pointé (par ex. `tests.runners.pytest`, `secret_prefix`). |
| `--dry-run` | Valide sans écrire sur le disque. |
| `--json` | Émet une sortie JSON. |

### `spechatch config validate`

Valide `spechatch.project.yml` contre le schéma `ProjectConfig` et signale les clés inconnues.

```bash
spechatch config validate [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--json` | Émet une sortie JSON. |

**Exemples :**

```bash
# Afficher uniquement le sous-arbre de configuration agents.compiler en YAML.
spechatch config show --section agents.compiler

# Activer le compilateur d'agents universel et valider spechatch.project.yml avant écriture.
spechatch config set agents.compiler.enabled true

# Ajouter de manière idempotente de nouvelles cibles IDE à agents.targets.
spechatch config add agents.targets windsurf cline

# Valider spechatch.project.yml contre ProjectConfig et signaler toute clé inconnue ou mal orthographiée.
spechatch config validate
```

**Fichiers concernés :**

- `spechatch.project.yml` — Manifeste de configuration du projet (surchargeable via `--config` ou `SPECHATCH_CONFIG`).

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch init`](#spechatch-init), [`spechatch doctor`](#spechatch-doctor), [`spechatch secret`](#spechatch-secret)

---

## `spechatch constitute`

Génère un fichier de départ Phase 0 `constitution.md` à `paths.constitution_file` (par défaut `specs/constitution.md`) fondé sur `spechatch.project.yml`, un scan optionnel du dépôt et la locale BCP 47 active. Résout les modèles dans l'ordre : `--template` > `.spechatch/templates/constitution.md` > moteur de rendu localisé intégré.

```bash
spechatch constitute [--scan] [--template TEMPLATE] [--force]
```

| Argument / Option | Description |
| :--- | :--- |
| `--scan` | Analyse le dépôt pour préremplir les détails de la stack technique dans `constitution.md`. |
| `--template` `TEMPLATE` | Chemin optionnel vers un fichier de modèle Markdown de constitution personnalisé. |
| `--force` | Écrase un fichier de constitution existant. |

**Exemples :**

```bash
# Analyser les langages, frameworks et gestionnaires de paquets du dépôt et écrire specs/constitution.md.
spechatch constitute --scan

# Régénérer specs/constitution.md avec le modèle de départ italien (it-IT).
spechatch --lang it-IT constitute --force

# Générer constitution.md depuis un modèle Markdown personnalisé avec des variables {{project}}.
spechatch constitute --template templates/custom-constitution.md --force
```

**Fichiers concernés :**

- `specs/constitution.md` — Sortie par défaut de la constitution d'ingénierie Phase 0.
- `.spechatch/templates/constitution.md` — Surcharge locale optionnelle de la constitution du projet.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch init`](#spechatch-init), [`spechatch new`](#spechatch-new), [`spechatch create`](#spechatch-create)

---

## `spechatch context`

Récupère le contexte d'orientation structuré du projet depuis le serveur Incubator, incluant les spécifications actives, les baux TTL actifs, les spécifications en régression, la progression de l'epic parent, les spécifications amont `depends_on`, les spécifications sœurs actives et l'empreinte SHA-256 locale de `constitution.md`.

```bash
spechatch context [--spec SPEC_ID] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--spec` `SPEC_ID` | Identifiant optionnel de spécification ciblée. |
| `--json` | Émet une sortie JSON. |

**Exemples :**

```bash
# Afficher les specs actives du projet, les baux actifs et toute spec en régression.
spechatch context

# Émettre un contexte d'orientation lisible par machine centré sur la spec 000018.
spechatch context --spec 000018 --json
```

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch epic`](#spechatch-epic), [`spechatch claim`](#spechatch-claim), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch create`

Génère des documents de projet de haut niveau et de l'outillage développeur en dehors des spécifications individuelles, notamment des blueprints d'architecture (`create blueprint`) et des blocs de raccourcis `sh-*` sans collision pour `Makefile` (`create makefile`). Fonctionne même avant `spechatch init`.

```bash
spechatch create <blueprint|justfile|makefile>
```

### `spechatch create blueprint`

Crée un fichier Markdown de blueprint à partir d'un modèle intégré ou personnalisé.

```bash
spechatch create blueprint [--name NAME] [--template TEMPLATE] [--output OUTPUT] [--force]
```

| Argument / Option | Description |
| :--- | :--- |
| `--name` `NAME` | *(requis)* Titre/nom du blueprint. |
| `--template` `TEMPLATE` | Chemin optionnel vers un fichier de modèle Markdown personnalisé. |
| `--output` `OUTPUT` | Chemin de fichier de sortie optionnel (par défaut `<slug>-blueprint.md`). |
| `--force` | Écrase un fichier blueprint existant. |

### `spechatch create justfile`

Génère ou ajoute un `justfile` multiplateforme avec les recettes `sh-*` de `spechatch`.

```bash
spechatch create justfile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force] [--dry-run]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dir` `PATH` | Répertoire cible où le `justfile` sera créé (par défaut la racine du projet). |
| `--output` `PATH` | Nom ou chemin du fichier de sortie (par défaut `justfile` dans `--dir`). |
| `--runner` `CMD` | Surcharge le préfixe de commande `spechatch` (détecte automatiquement `uv run spechatch` ou `spechatch`). |
| `--local-only` | Inclut uniquement les recettes autonomes Local SDD (omet les recettes Incubator). |
| `--append` | Ajoute ou met à jour de manière non destructive le bloc géré `spechatch` dans un `justfile` existant. |
| `--force` | Écrase complètement un `justfile` existant. |
| `--dry-run` | Prévisualise le `justfile` généré sans écrire sur le disque. |

### `spechatch create makefile`

Génère ou ajoute un `Makefile` avec des raccourcis concis `sh-*` pour `spechatch`.

```bash
spechatch create makefile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dir` `PATH` | Répertoire cible où le `Makefile` sera créé (par défaut la racine du projet). |
| `--output` `PATH` | Nom ou chemin du fichier de sortie (par défaut `Makefile` dans `--dir`). |
| `--runner` `CMD` | Surcharge le préfixe de commande `spechatch` (détecte automatiquement `uv run spechatch` ou `spechatch`). |
| `--local-only` | Inclut uniquement les raccourcis autonomes Local SDD (omet les cibles Incubator). |
| `--append` | Ajoute ou met à jour de manière non destructive le bloc géré `spechatch` dans un `Makefile` existant. |
| `--force` | Écrase complètement un `Makefile` existant. |

**Exemples :**

```bash
# Générer payments-platform-blueprint.md dans la locale active.
spechatch create blueprint --name "Payments Platform"

# Ajouter ou mettre à jour de manière idempotente les raccourcis gérés sh-* dans votre Makefile existant.
spechatch create makefile --append

# Créer makefiles/Makefile avec uniquement les raccourcis autonomes Local SDD.
spechatch create makefile --dir makefiles --local-only
```

**Fichiers concernés :**

- `.spechatch/templates/blueprint.md` — Surcharge locale optionnelle du modèle de blueprint.
- `Makefile` — Cible par défaut pour `spechatch create makefile`.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch init`](#spechatch-init), [`spechatch constitute`](#spechatch-constitute), [`spechatch new`](#spechatch-new)

---

## `spechatch decisions`

Gérez la mémoire de premier rang des décisions d'architecture dans des fichiers Markdown dédiés (`paths.decisions_dir`, par défaut `specs/decisions/DEC-0001-<slug>.md`) et dans le frontmatter YAML inline des specs (`decisions:`). Consignez pourquoi une approche a été choisie, quelles alternatives ont été rejetées, quelles specs sont concernées et quels globs de fichiers sont régis. Seules les décisions `active` sont exposées automatiquement par `spechatch_context` (MCP) afin que les nouvelles sessions d'agents IA ne reviennent jamais sur des choix délibérés sans polluer les prompts avec l'historique remplacé ou obsolète.

```bash
spechatch decisions <add|deprecate|list|show|supersede>
```

### `spechatch decisions add`

Enregistre une nouvelle décision d'architecture active (fichier autonome par défaut, ou `--inline`).

```bash
spechatch decisions add [SPEC_ID] [--interactive] [--choice CHOICE] [--reason REASON] [--rejected ALT] [--scope GLOB] [--specs SPEC_IDS] [--id DEC_ID] [--inline] [--version VERSION] [--author HANDLE] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Identifiant optionnel de la spec cible (lié à la décision autonome, ou écrit en inline avec `--inline`). |
| `-i`, `--interactive` | Lance l'assistant interactif avec sélecteur `?keyword` et aperçu glob en direct. |
| `--choice` `CHOICE` | Le choix d'architecture retenu. |
| `--reason` `REASON` | Pourquoi ce choix a été retenu face aux alternatives. |
| `--rejected` `ALT` | Alternative rejetée (répétable). |
| `--scope` `GLOB` | Chemin relatif au dépôt ou motif glob régi par cette décision (répétable). |
| `--specs` `SPEC_IDS` | Identifiant(s) de specs impactées, séparés par virgule ou répétables (ex. `--specs 000070,000072`). |
| `--id` `DEC_ID` | Identifiant explicite conforme à `counters.decision` (alloue `DEC-0001` automatiquement si omis). |
| `--inline` | Écrit dans le frontmatter YAML de `SPEC_ID` au lieu d'un fichier autonome. |
| `--version` `VERSION` | Surcharge la version de projet enregistrée (détectée automatiquement si omise). |
| `--author` `HANDLE` | Surcharge l'identifiant d'auteur de la décision. |
| `--json` | Affiche la décision créée au format JSON. |
| `--remote` | Alloue l'identifiant atomiquement et synchronise avec le serveur Incubator. |
| `--local` | Force le mode strictement local même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions deprecate`

Marque une décision existante comme obsolète (`deprecated`) sans décision de remplacement.

```bash
spechatch decisions deprecate <DEC_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `DEC_ID` | Identifiant de la décision à déprécier. |
| `--reason` `REASON` | Raison optionnelle expliquant pourquoi la décision est dépréciée. |
| `--json` | Affiche la décision mise à jour au format JSON. |
| `--remote` | Synchronise le statut mis à jour vers le serveur Incubator. |
| `--local` | Force le mode strictement local même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions list`

Liste les décisions d'architecture du dépôt (uniquement actives par défaut).

```bash
spechatch decisions list [--status {active|superseded|deprecated|all}] [--file PATH] [--spec SPEC_ID] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--status` `active`/`superseded`/`deprecated`/`all` | Filtre par statut de décision (défaut : `active`). |
| `--file` `PATH` | Affiche les décisions dont le scope correspond à `PATH` (y compris les décisions globales du projet). |
| `--spec` `SPEC_ID` | Filtre les décisions rattachées à un identifiant de spec précis. |
| `--json` | Affiche les décisions correspondantes au format JSON. |

### `spechatch decisions show`

Affiche tous les détails, la justification et les fichiers correspondants en direct pour une décision.

```bash
spechatch decisions show <DEC_ID> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `DEC_ID` | Identifiant de la décision (ex. `DEC-0001`). |
| `--json` | Affiche les détails de la décision et les fichiers correspondants au format JSON. |

### `spechatch decisions supersede`

Marque une décision existante comme remplacée (`superseded`) par un nouvel identifiant de décision.

```bash
spechatch decisions supersede <DEC_ID> [--by NEW_DEC_ID] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `DEC_ID` | Identifiant de la décision à remplacer. |
| `--by` `NEW_DEC_ID` | *(obligatoire)* Identifiant de la décision de remplacement. |
| `--json` | Affiche la décision mise à jour au format JSON. |
| `--remote` | Synchronise le statut mis à jour vers le serveur Incubator. |
| `--local` | Force le mode strictement local même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Exemples :**

```bash
# Lister toutes les décisions d'architecture actives dans les fichiers autonomes et les specs.
spechatch decisions list

# Afficher la justification complète, les specs impactées et les fichiers correspondants pour DEC-0001.
spechatch decisions show DEC-0001

# Lancer l'assistant interactif avec recherche ?keyword et aperçu glob en direct.
spechatch decisions add -i

# Créer un fichier de décision autonome avec identifiant DEC-0001 alloué automatiquement.
spechatch decisions add --choice "Use pydantic-settings" --rejected "Direct os.getenv()" --reason "Typed validation and test isolation" --scope "src/spechatch/**" --specs 000070,000073

# Enregistrer une décision inline dans le frontmatter YAML d'une spec.
spechatch decisions add 000070 --inline --choice "Use pydantic-settings" --reason "Inline legacy mode"

# Marquer DEC-0001 comme remplacée par DEC-0002 afin que les nouvelles sessions ignorent le choix obsolète.
spechatch decisions supersede DEC-0001 --by DEC-0002

# Marquer DEC-0001 comme obsolète sans décision de remplacement.
spechatch decisions deprecate DEC-0001 --reason "Adaptateur hérité supprimé"
```

**Fichiers concernés :**

- `specs/decisions/DEC-*.md` — Documents autonomes de décisions d'architecture (défaut).
- `.spechatch/templates/decision.md` — Modèle Markdown optionnel spécifique au projet.
- `specs/**/specification.md` — Liste `decisions:` inline héritée dans le frontmatter YAML.

**Codes de sortie :** `0` Commande réussie. · `1` Identifiant de spec/décision inconnu, format de compteur invalide, doublon ou erreur de validation.

**Voir aussi :** [`spechatch context`](#spechatch-context), [`spechatch status`](#spechatch-status), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch doctor`

Exécute un audit diagnostique en lecture seule et en une commande de cet espace de travail `spechatch`. Vérifie la validité de `spechatch.project.yml`, la présence de `constitution.md`, la vérification des spécifications et de la feuille de route, l'état du hook Git pre-commit géré, la dérive de synchronisation des skills/règles d'agents, les permissions des fichiers de secrets (`0600`) et le résumé de l'environnement (sans jamais afficher les valeurs des secrets), les complétions shell et pages `man` installées, ainsi que la santé HTTP/DB en direct de l'Incubator.

```bash
spechatch doctor [--skip-remote] [--timeout TIMEOUT] [--strict] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--skip-remote` | Ignore la sonde de santé HTTP/DB de l'Incubator (pour les espaces de travail hors ligne). |
| `--timeout` `TIMEOUT` | Délai d'expiration HTTP en secondes pour la sonde Incubator (défaut : `5.0`). |
| `--strict` | Traite les avertissements comme des échecs (code de sortie `1`). |
| `--json` | Affiche le rapport de diagnostic en JSON lisible par machine. |

**Exemples :**

```bash
# Exécuter les 8 vérifications de diagnostic de l'espace de travail et afficher des pistes d'action pour chaque avertissement.
spechatch doctor

# Exécuter les diagnostics locaux hors ligne et émettre un rapport JSON lisible par machine.
spechatch doctor --skip-remote --json

# Échouer avec le code de sortie 1 sur tout avertissement comme sur toute erreur (idéal pour les contrôles CI).
spechatch doctor --strict
```

**Codes de sortie :** `0` Aucune erreur détectée (et aucun avertissement lorsque `--strict` est activé). · `1` Une ou plusieurs erreurs détectées (ou avertissements lorsque `--strict` est activé).

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch agents`](#spechatch-agents), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch epic`

Inspecte les initiatives Epic multi-spécifications suivies dans l'Incubator. Affiche la progression agrégée calculée dynamiquement (`done/total`, `active`, `ready`, `blocked`, `derived_status`) et liste les spécifications enfants débloquées et sans bail prêtes pour une exécution en parallèle.

```bash
spechatch epic <next|status>
```

### `spechatch epic next`

Liste les spécifications enfants débloquées prêtes à être prises en charge.

```bash
spechatch epic next <epic_id> [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `epic_id` | Identifiant de l'epic (par ex. `E-0001`). |
| `--remote` | Interroge les spécifications enfants débloquées et sans bail depuis le serveur Incubator. |
| `--local` | Calcule les spécifications enfants prêtes localement même si SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

### `spechatch epic status`

Affiche la synthèse dynamique de progression d'un epic.

```bash
spechatch epic status <epic_id> [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `epic_id` | Identifiant de l'epic (par ex. `E-0001`). |
| `--remote` | Interroge la progression en direct de l'epic depuis le serveur Incubator. |
| `--local` | Calcule la progression de l'epic localement même si SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

**Exemples :**

```bash
# Afficher la progression agrégée et le statut dérivé de l'epic E-0001.
spechatch epic status E-0001

# Lister les specs enfants dont les dépendances amont depends_on sont terminées et qui n'ont aucun bail actif.
spechatch epic next E-0001
```

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch context`](#spechatch-context), [`spechatch claim`](#spechatch-claim), [`spechatch new`](#spechatch-new)

---

## `spechatch estimate`

Assistant offline-first d'estimation de complexité en Fibonacci pour les specs, epics, bugfixes et hotfixes. Prend en charge des cartes Fibonacci strictes (`1, 2, 3, 5, 8, 13, 21`) avec avertissements de découpage à `>= 13`, l'agrégation des balises `[N]` depuis `tasks.md` via `--from-tasks`, la suppression des estimations et la liste d'ancres de calibration pour le Human-AI Planning Poker (`spechatch-planning-poker`).

```bash
spechatch estimate <target> [points] [--from-tasks] [--clear] [--no-sync] [--json] [--config CONFIG]
```

| Argument / Option | Description |
| :--- | :--- |
| `target` | ID de spec/epic (par ex. `'000145'`), `'calibrate'` ou `'clear'`. |
| `points` | Carte Fibonacci (1, 2, 3, 5, 8, 13, 21), ou ID de spec lorsque `target` vaut `'clear'`. |
| `--from-tasks` | Additionne les balises optionnelles `[N]` dans `tasks.md` et arrondit à la carte Fibonacci supérieure. |
| `--clear` | Supprime le champ `estimate` du frontmatter de la spec cible. |
| `--no-sync` | Ignore la régénération automatique de `specs/ROADMAP.md` après la mise à jour de l'estimation. |
| `--json` | Émet une sortie JSON structurée. |
| `--config` `CONFIG` | Chemin vers `spechatch.project.yml` (défaut : `spechatch.project.yml`). |

**Exemples :**

```bash
# Attribue une estimation Fibonacci de 5 points à la spec 000145 et synchronise ROADMAP.md.
spechatch estimate 000145 5

# Additionne les balises `[N]` dans tasks.md et enregistre la carte Fibonacci la plus proche.
spechatch estimate 000145 --from-tasks

# Liste les specs terminées estimées regroupées par carte Fibonacci comme ancres de Planning Poker.
spechatch estimate calibrate --json

# Supprime le champ `estimate:` du frontmatter de la spec 000145.
spechatch estimate clear 000145
```

**Fichiers pertinents :**

- `specs/ROADMAP.md` — Affiche automatiquement une colonne Points localisée lorsque des estimations existent.

**Codes de sortie :** `0` Estimation mise à jour, supprimée ou ancres affichées avec succès. · `1` Carte Fibonacci invalide, spec introuvable, aucune balise de points ou erreur de configuration.

**Voir aussi :** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch retro`](#spechatch-retro), [`spechatch skills`](#spechatch-skills)

---

## `spechatch git`

Outils offline-first de workflow Git basés sur les métadonnées locales SpecHatch. Fournit actuellement `spechatch git pr` pour générer des titres de Pull Request déterministes et des descriptions Markdown prêtes à coller à partir d'une plage de branches (`--from-branch` -> `--to-branch`) en utilisant des modèles `{{placeholder}}` ou des modèles Markdown comme `.github/PULL_REQUEST_TEMPLATE.md`.

```bash
spechatch git <pr>
```

### `spechatch git pr`

Génère un titre de PR déterministe et une description basée sur un modèle depuis une plage de branches Git.

```bash
spechatch git pr [--title] [--description] [--from-branch FROM_BRANCH] [--to-branch TO_BRANCH] [--template TEMPLATE] [--no-auto-check] [--output OUTPUT] [--json] [--lang LANG] [--config CONFIG]
```

| Argument / Option | Description |
| :--- | :--- |
| `--title` | Affiche uniquement le titre de PR suggéré (si omis avec `--description`, affiche les deux). |
| `--description` | Affiche uniquement la description Markdown de la PR (si omis avec `--title`, affiche les deux). |
| `--from-branch` `FROM_BRANCH` | Branche source ou référence Git (défaut : `git.default_from_branch` ou branche HEAD courante). |
| `--to-branch` `TO_BRANCH` | Branche cible ou référence Git (défaut : `git.default_merge_branch`, `git.default_base_branch` ou détection automatique). |
| `--template` `TEMPLATE` | Chemin vers un fichier modèle de PR (surcharge `git.pr_template`). |
| `--no-auto-check` | Garde les cases à cocher du modèle non cochées (`- [ ]`) au lieu de les cocher automatiquement (`- [x]`). |
| `-o`, `--output` `OUTPUT` | Écrit la sortie de la PR dans un fichier UTF-8 au lieu de stdout. |
| `--json` | Émet une sortie JSON structurée au lieu de Markdown/texte. |
| `--lang` `LANG` | Surcharge de locale pour le modèle PR intégré de secours (par ex. `en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`). |
| `--config` `CONFIG` | Chemin vers `spechatch.project.yml` (défaut : `spechatch.project.yml`). |

**Exemples :**

```bash
# Génère le titre suggéré et la description prête à coller pour la branche courante.
spechatch git pr

# Génère uniquement la description Markdown pour une PR de release de develop vers main.
spechatch git pr --description --from-branch develop --to-branch main

# Affiche uniquement le titre de PR sur une ligne (compatible pipe sur macOS, Linux et Windows).
spechatch git pr --title

# Génère à partir d'un modèle personnalisé et écrit du Markdown UTF-8 dans pr.md.
spechatch git pr --description --template .spechatch/templates/release-pr.md -o pr.md
```

**Fichiers pertinents :**

- `spechatch.project.yml` — Paramètres `git:` optionnels (`default_base_branch`, `default_merge_branch`, `pr_template`, `auto_check_checklist`).
- `.github/PULL_REQUEST_TEMPLATE.md` — Modèle Markdown PR détecté automatiquement s'il est présent.

**Codes de sortie :** `0` Titre et/ou description PR générés avec succès. · `1` Pas un dépôt Git, branche/réf invalide, modèle absent ou erreur de configuration.

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch changelog`](#spechatch-changelog), [`spechatch link`](#spechatch-link)

---

## `spechatch hatch`

Découverte déterministe sans LLM de bases de code brownfield et génération de brouillons de spécifications (`draft`). Inspecte les modules Python (AST stdlib), TypeScript/JavaScript, Go, Rust et PHP pour les routes HTTP, commandes CLI, modèles, symboles publics et tests liés. S'exécute en lecture seule par défaut ; passez `--write`, `--all` ou `-i` pour créer des brouillons avec `tests.paths` et marqueurs `[NEEDS CLARIFICATION]`.

```bash
spechatch hatch [paths] [--write] [--all] [--interactive] [--dry-run] [--force] [--epic EPIC_ID] [--lang LANG] [--json] [--limit LIMIT] [--lang-filter LANG_FILTER]
```

| Argument / Option | Description |
| :--- | :--- |
| `paths` | Fichiers ou répertoires optionnels du dépôt à inspecter. |
| `--write` | Génère des specs `draft` sur disque pour les candidats découverts. |
| `--all` | Génère des specs `draft` pour tous les candidats découverts. |
| `-i`, `--interactive` | Sélectionne interactivement les candidats à transformer en specs `draft`. |
| `--dry-run` | Prévisualise les candidats sans écrire de fichiers. |
| `--force` | Régénère des candidats même s'ils figurent déjà dans `hatched_from`. |
| `--epic` `EPIC_ID` | Rattache les specs générées à un epic parent (ex. `E-0001`). |
| `--lang` `LANG` | Locale BCP 47 optionnelle pour les specs générées. |
| `--json` | Produit un rapport JSON structuré. |
| `--limit` `LIMIT` | Nombre maximal de candidats à retourner ou générer. |
| `--lang-filter` `LANG_FILTER` | Restreint la découverte à un langage (`python`, `typescript`, `go`, `rust`, `php`). |

---

## `spechatch healthcheck`

Sonde la disponibilité du serveur Incubator, sa version, son mode d'authentification et la latence en direct de la base de données (en exécutant `SELECT 1` via `GET /api/spechatch/v1/health`). Fonctionne avec un `spechatch serve` local, des conteneurs Docker et des déploiements distants. Passez `--db` pour interroger directement `SPECHATCH_DATABASE_URL` sans serveur en cours d'exécution (idéal pour réveiller les bases Neon en scale-to-zero).

```bash
spechatch healthcheck [--db] [--timeout TIMEOUT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--db` | Interroge directement `SPECHATCH_DATABASE_URL` (`SELECT 1`) sans nécessiter de serveur actif. |
| `--timeout` `TIMEOUT` | Délai d'expiration de la requête HTTP en secondes (défaut : `15.0` pour les réveils de base en scale-to-zero). |
| `--json` | Affiche les résultats du healthcheck en JSON lisible par machine. |

**Exemples :**

```bash
# Sonder le serveur Incubator en cours d'exécution et sa base de données sur SPECHATCH_URL.
spechatch healthcheck

# Interroger directement SPECHATCH_DATABASE_URL (SELECT 1) et émettre les métriques de latence en JSON.
spechatch healthcheck --db --json

# Accorder jusqu'à 30 secondes pour réveiller une base serverless en veille.
spechatch healthcheck --timeout 30
```

**Codes de sortie :** `0` Le serveur et la base de données (ou le ping direct de la base) ont répondu sainement. · `1` Serveur injoignable, base dégradée (HTTP `503`) ou extra `[incubator]` manquant pour `--db`.

**Voir aussi :** [`spechatch ping`](#spechatch-ping), [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin)

---

## `spechatch incubator`

Génère des fichiers de déploiement Docker basés sur PyPI (`init`) et gère via HTTP les utilisateurs Incubator, clés API, projets, appartenances RBAC par projet et journaux d'audit (`user`, `key`, `project`, `member`, `audit`).

```bash
spechatch incubator <audit|init|key|member|project|user>
```

### `spechatch incubator audit`

Consulte les événements d'audit récents d'authentification et d'administration de l'Incubator (`superuser`).

```bash
spechatch incubator audit [--limit LIMIT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--limit` `LIMIT` | Nombre maximal d'événements d'audit à récupérer (défaut : `50`). |
| `--json` | Émet une sortie JSON. |

### `spechatch incubator init`

Génère un `Dockerfile` basé sur PyPI et un `.dockerignore` pour auto-héberger l'Incubator.

```bash
spechatch incubator init [--path DIR] [--filename NAME] [--version VER] [--force]
```

| Argument / Option | Description |
| :--- | :--- |
| `--path` `DIR` | Répertoire cible pour les fichiers Docker générés (par défaut le répertoire de travail courant). |
| `--filename` `NAME` | Nom du Dockerfile à créer (défaut : `Dockerfile` ; par ex. `Dockerfile.spechatch`). |
| `--version` `VER` | Épingle la version PyPI de `spechatch` dans le Dockerfile (défaut : version installée ; ou `latest`). |
| `--force` | Écrase les fichiers `Dockerfile` et `.dockerignore` existants le cas échéant. |

### `spechatch incubator key`

Gère les clés API Incubator (`shk_*`).

```bash
spechatch incubator key <create|list|revoke>
```

#### `spechatch incubator key create`

Génère une nouvelle clé API (affichée une seule fois).

```bash
spechatch incubator key create <user> [--name NAME] [--actor-type {human|agent|ci}] [--scopes SCOPES] [--expires-days EXPIRES_DAYS] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--name` `NAME` | *(requis)* Libellé descriptif de la clé API. |
| `--actor-type` `human`/`agent`/`ci` | Type d'acteur (défaut : `human` ; les approbations exigent `human`). |
| `--scopes` `SCOPES` | Sous-ensemble optionnel de portées séparées par des virgules (par ex. `projects:create`). |
| `--expires-days` `EXPIRES_DAYS` | Expiration optionnelle de la clé en jours (`1-365`). |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator key list`

Liste les clés API d'un utilisateur.

```bash
spechatch incubator key list <user> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator key revoke`

Révoque immédiatement une clé API.

```bash
spechatch incubator key revoke <key_id>
```

| Argument / Option | Description |
| :--- | :--- |
| `key_id` | ID de clé API (`key_*`). |

### `spechatch incubator member`

Gère les appartenances RBAC par projet (`maintainer+`/`owner`/`superuser`).

```bash
spechatch incubator member <add|list|remove>
```

#### `spechatch incubator member add`

Attribue ou met à jour le rôle d'un utilisateur sur un projet.

```bash
spechatch incubator member add <project> <user> [--role {owner|maintainer|developer|viewer}] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `project` | Slug du projet. |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--role` `owner`/`maintainer`/`developer`/`viewer` | *(requis)* Rôle projet à accorder. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator member list`

Liste les membres d'un projet.

```bash
spechatch incubator member list <project> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `project` | Slug du projet. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator member remove`

Retire un utilisateur d'un projet.

```bash
spechatch incubator member remove <project> <user>
```

| Argument / Option | Description |
| :--- | :--- |
| `project` | Slug du projet. |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |

### `spechatch incubator project`

Gère les projets Incubator.

```bash
spechatch incubator project <activate|create|deactivate|list|show|update>
```

#### `spechatch incubator project activate`

Réactive un projet archivé (`owner`/`superuser`).

```bash
spechatch incubator project activate <slug> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `slug` | Slug du projet. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator project create`

Crée un nouveau projet (`superuser`).

```bash
spechatch incubator project create <slug> [--name NAME] [--description DESCRIPTION] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `slug` | Slug de projet unique en minuscules (par ex. `my-app`). |
| `--name` `NAME` | Nom affiché (par défaut le slug). |
| `--description` `DESCRIPTION` | Description optionnelle du projet. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator project deactivate`

Désactive/archive un projet (`owner`/`superuser`).

```bash
spechatch incubator project deactivate <slug> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `slug` | Slug du projet. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator project list`

Liste les projets accessibles.

```bash
spechatch incubator project list [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator project show`

Affiche les détails d'un projet.

```bash
spechatch incubator project show <slug> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `slug` | Slug du projet. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator project update`

Met à jour le nom, la description ou le statut d'un projet (`owner`/`superuser`).

```bash
spechatch incubator project update <slug> [--name NAME] [--description DESCRIPTION] [--active] [--inactive] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `slug` | Slug du projet. |
| `--name` `NAME` | Nom affiché mis à jour. |
| `--description` `DESCRIPTION` | Description mise à jour. |
| `--active` | Marque le projet comme actif. |
| `--inactive` | Marque le projet comme inactif. |
| `--json` | Émet une sortie JSON. |

### `spechatch incubator user`

Gère les comptes utilisateurs Incubator (`superuser`).

```bash
spechatch incubator user <activate|create|deactivate|list|update>
```

#### `spechatch incubator user activate`

Active un compte utilisateur désactivé.

```bash
spechatch incubator user activate <user> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator user create`

Crée un nouveau compte utilisateur.

```bash
spechatch incubator user create <username> [--full-name FULL_NAME] [--role {member|superuser}] [--password PASSWORD] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `username` | Nom d'utilisateur unique. |
| `--full-name` `FULL_NAME` | Nom affiché optionnel. |
| `--role` `member`/`superuser` | Rôle global de l'utilisateur (défaut : `member`). |
| `--password` `PASSWORD` | Mot de passe initial (demandé de manière sécurisée via `getpass` si omis). |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator user deactivate`

Désactive un compte utilisateur (protège le dernier superuser actif).

```bash
spechatch incubator user deactivate <user> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator user list`

Liste tous les comptes utilisateurs.

```bash
spechatch incubator user list [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--json` | Émet une sortie JSON. |

#### `spechatch incubator user update`

Met à jour le profil, le rôle ou le statut d'un utilisateur.

```bash
spechatch incubator user update <user> [--full-name FULL_NAME] [--role {member|superuser}] [--active] [--inactive] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `user` | ID utilisateur (`usr_*`) ou nom d'utilisateur. |
| `--full-name` `FULL_NAME` | Nom affiché mis à jour. |
| `--role` `member`/`superuser` | Rôle global mis à jour. |
| `--active` | Marque l'utilisateur comme actif. |
| `--inactive` | Marque l'utilisateur comme inactif. |
| `--json` | Émet une sortie JSON. |

**Exemples :**

```bash
# Générer Dockerfile.spechatch aux côtés d'un Dockerfile de projet existant.
spechatch incubator init --filename Dockerfile.spechatch

# Créer un nouveau compte utilisateur Incubator (superuser uniquement).
spechatch incubator user create alice --role member

# Générer une clé API shk_* à usage unique pour alice.
spechatch incubator key create alice --name laptop --actor-type human

# Créer un nouveau projet sur l'Incubator (superuser uniquement).
spechatch incubator project create billing --name 'Billing API'

# Accorder à alice le rôle developer sur le projet billing.
spechatch incubator member add billing alice --role developer

# Inspecter les 25 événements d'audit auth/admin les plus récents (superuser uniquement).
spechatch incubator audit --limit 25
```

**Fichiers concernés :**

- `Dockerfile` — Image de conteneur non-root basée sur PyPI générée par `incubator init`.
- `.dockerignore` — Exclut les VCS, environnements virtuels et secrets `.env` locaux des builds.

**Codes de sortie :** `0` Opération réussie. · `1` Permission refusée (`403`), conflit (`409`), arguments invalides ou serveur injoignable.

**Voir aussi :** [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch init`

Génère `spechatch.project.yml` à la racine du dépôt avec les chemins, types de spécifications, compteurs monotones, locale BCP 47 par défaut, statuts, cibles d'agents ainsi que les exécuteurs de tests et points d'entrée `Makefile` auto-détectés en option.

```bash
spechatch init [--scan] [--force] [--project PROJECT] [--lang INIT_LANG] [--auto-packs] [--packs NAMES]
```

| Argument / Option | Description |
| :--- | :--- |
| `--scan` | Analyse le dépôt pour préremplir les métadonnées projet, exécuteurs et points d'entrée. |
| `--force` | Écrase un fichier `spechatch.project.yml` existant. |
| `--project` `PROJECT` | Slug de projet explicite (par défaut le nom détecté ou le nom du répertoire). |
| `--lang` `INIT_LANG` | Locale projet par défaut écrite dans `spechatch.project.yml` (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). |
| `--auto-packs` | Active automatiquement les packs de règles Niveau 2 correspondant à la stack détectée (à utiliser avec `--scan`). |
| `--packs` `NAMES` | Skills ou packs de règles intégrés séparés par des virgules à activer dans `spechatch.project.yml`. |

**Exemples :**

```bash
# Analyser le dépôt pour détecter les langages, cibles Makefile et exécuteurs de tests afin de préremplir la config.
spechatch init --scan

# Créer spechatch.project.yml avec le slug projet 'acme-api' et les modèles italiens (it-IT).
spechatch init --project acme-api --lang it-IT
```

**Fichiers concernés :**

- `spechatch.project.yml` — Fichier principal de configuration du dépôt.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch constitute`](#spechatch-constitute), [`spechatch agents`](#spechatch-agents), [`spechatch create`](#spechatch-create)

---

## `spechatch inspect`

Inspecte une ou toutes les spécifications afin de vérifier leur conformité structurelle par rapport aux modèles configurés (en honorant d'abord les surcharges personnalisées dans `paths.templates_dir`, puis les modèles localisés intégrés). Vérifie les artefacts frères requis, les clés de frontmatter, les titres de section H2 (en normalisant la numérotation optionnelle) et les textes de modèle non complétés.

```bash
spechatch inspect [SPEC_ID] [--kind KIND] [--active-only] [--strict] [--lang LANG] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Identifiant(s) de spécification optionnel(s) à inspecter (séparés par des espaces ou des virgules). Inspecte tout si omis. |
| `--kind` `KIND` | Filtre l'inspection sur un type de spécification précis (par ex. `spec`, `bugfix`, `hotfix`, `epic`). |
| `--active-only` | Ignore les spécifications terminales/fermées (`done`, `archived`, `rejected`, `deprecated`). |
| `--strict` | Traite les avertissements (tels que les placeholders de modèle non complétés) comme des échecs. |
| `--lang` `LANG` | Surcharge la locale de modèle pour l'inspection (par ex. `en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`). |
| `--json` | Émet un rapport JSON de conformité aux modèles lisible par machine. |

**Exemples :**

```bash
# Inspecter la spec 000055 par rapport à son modèle configuré.
spechatch inspect 000055

# Inspecter toutes les specs non fermées et échouer sur les avertissements tels que les placeholders non complétés.
spechatch inspect --active-only --strict

# Inspecter toutes les specs bugfix et émettre une sortie JSON structurée de conformité.
spechatch inspect --kind bugfix --json
```

**Fichiers concernés :**

- `.spechatch/templates/` — Surcharges de modèles projet optionnelles inspectées avant les modèles intégrés.
- `specs/` — Fichiers de spécifications contrôlés pour la conformité aux modèles.

**Codes de sortie :** `0` Toutes les spécifications inspectées sont conformes à leurs modèles configurés. · `1` Une ou plusieurs spécifications présentent des erreurs de conformité au modèle, ou identifiant de spécification inconnu.

**Voir aussi :** [`spechatch clarify`](#spechatch-clarify), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch install-hooks`

Installe ou désinstalle un shim géré `.git/hooks/pre-commit` (prenant en charge les dépôts standards comme les git worktrees) qui exécute `spechatch verify --staged` avant chaque commit.

```bash
spechatch install-hooks [--force] [--uninstall]
```

| Argument / Option | Description |
| :--- | :--- |
| `--force` | Écrase un hook pre-commit non géré existant. |
| `--uninstall` | Supprime le hook pre-commit géré. |

**Exemples :**

```bash
# Installer le hook de vérification pre-commit géré.
spechatch install-hooks

# Supprimer proprement le hook pre-commit géré.
spechatch install-hooks --uninstall
```

**Fichiers concernés :**

- `.git/hooks/pre-commit` — Script de hook pre-commit géré.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch lessons`

Gère la mémoire rétrospective Git-first des Leçons Apprises (`paths.lessons_dir`, défaut `specs/lessons/LL-0001-<slug>.md`). Capture les pièges réels du code, causes racines et garde-fous liés à des globs de fichiers afin que `spechatch_context`, `spechatch search`, `spechatch verify`, `specs/ROADMAP.md` et le Live Spec Board les exposent automatiquement. Promeut les leçons récurrentes en règles `.agents/rules/` ou décisions `DEC-*` (confirmation explicite ou `--yes` requise).

```bash
spechatch lessons <add|list|promote|retire|show>
```

### `spechatch lessons add`

Enregistre une nouvelle leçon apprise rétrospective (`LL-*`).

```bash
spechatch lessons add [--title TITLE] [--severity {low|medium|high|critical}] [--source-spec SPEC_ID] [--scope GLOB] [--tag TAG] [--error-signature ERROR_SIGNATURE] [--what-happened WHAT_HAPPENED] [--root-cause ROOT_CAUSE] [--prevention PREVENTION] [--verification VERIFICATION] [--author AUTHOR] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `--title` `TITLE` | *(requis)* Titre concis de la leçon. |
| `--severity` `low`/`medium`/`high`/`critical` | Sévérité de la leçon (défaut : `medium`). |
| `--source-spec` `SPEC_ID` | ID de la spec, bugfix ou hotfix d'origine (par ex. `HF-0027`). |
| `--scope` `GLOB` | Chemin relatif au dépôt ou glob auquel la leçon s'applique (répétable). |
| `--tag` `TAG` | Tag de catégorisation (répétable). |
| `--error-signature` `ERROR_SIGNATURE` | Sous-chaîne optionnelle ou `'re:<pattern>'` pour la correspondance d'erreurs JUnit. |
| `--what-happened` `WHAT_HAPPENED` | Résumé de l'incident ou du piège. |
| `--root-cause` `ROOT_CAUSE` | Cause racine technique. |
| `--prevention` `PREVENTION` | Garde-fou ou modèle concret de prévention. |
| `--verification` `VERIFICATION` | Test ou contrôle vérifiant la correction. |
| `--author` `AUTHOR` | Identifiant de l'auteur. |
| `--json` | Affiche la leçon créée au format JSON. |
| `--remote` | Synchronise la leçon sur le serveur Incubator. |
| `--local` | Conserve la leçon uniquement en local (ignore l'auto-sync Incubator). |

### `spechatch lessons list`

Liste les leçons apprises (actives uniquement par défaut).

```bash
spechatch lessons list [--status {active|promoted|retired|all}] [--severity {low|medium|high|critical}] [--tag TAG] [--path PATH] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--status` `active`/`promoted`/`retired`/`all` | Filtre par statut de la leçon (défaut : `active`). |
| `--severity` `low`/`medium`/`high`/`critical` | Filtre par sévérité. |
| `--tag` `TAG` | Filtre par tag. |
| `--path` `PATH` | Affiche les leçons dont le `scope` correspond à `PATH`. |
| `--json` | Affiche les leçons correspondantes en JSON. |

### `spechatch lessons promote`

Promeut une leçon récurrente en règle `.agents/rules/` ou en décision `DEC-*`.

```bash
spechatch lessons promote <LL_ID> [--to {rule|decision}] [--yes] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `LL_ID` | ID de la leçon (par ex. `LL-0001`). |
| `--to` `rule`/`decision` | *(requis)* Cible de promotion : `'rule'` (`.agents/rules/`) ou `'decision'` (`DEC-*`). |
| `--yes` | Confirme de manière non interactive l'écriture de la règle ou décision promue. |
| `--json` | Affiche les métadonnées de la leçon promue en JSON. |
| `--remote` | Synchronise la leçon sur le serveur Incubator. |
| `--local` | Conserve la leçon uniquement en local (ignore l'auto-sync Incubator). |

### `spechatch lessons retire`

Retire une leçon apprise obsolète.

```bash
spechatch lessons retire <LL_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `LL_ID` | ID de la leçon (par ex. `LL-0001`). |
| `--reason` `REASON` | Motif optionnel du retrait. |
| `--json` | Affiche la leçon retirée en JSON. |
| `--remote` | Synchronise la leçon sur le serveur Incubator. |
| `--local` | Conserve la leçon uniquement en local (ignore l'auto-sync Incubator). |

### `spechatch lessons show`

Affiche tous les détails et le corps complet d'une leçon apprise.

```bash
spechatch lessons show <LL_ID> [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `LL_ID` | ID de la leçon (par ex. `LL-0001`). |
| `--json` | Affiche les détails de la leçon en JSON. |

**Exemples :**

```bash
# Liste toutes les leçons actives dans le dépôt.
spechatch lessons list

# Liste les leçons actives dont le scope correspond à un fichier précis.
spechatch lessons list --path src/spechatch/incubator/database.py --json

# Enregistre une nouvelle leçon rétrospective ciblée (LL-0001).
spechatch lessons add --title "Publish SSE strictly after DB commit" --severity high --source-spec HF-0027 --scope "src/spechatch/incubator/**"

# Affiche les métadonnées et le contenu complet d'une leçon.
spechatch lessons show LL-0001

# Promeut une leçon récurrente en fichier de règle .agents/rules/.
spechatch lessons promote LL-0001 --to rule --yes

# Retire une leçon obsolète pour qu'elle ne soit plus exposée.
spechatch lessons retire LL-0001 --reason "Legacy code removed"
```

**Fichiers pertinents :**

- `specs/lessons/LL-*.md` — Documents autonomes de leçons rétrospectives (défaut).
- `.spechatch/templates/lesson.md` — Modèle Markdown optionnel de leçon spécifique au projet.

**Codes de sortie :** `0` Commande exécutée avec succès. · `1` ID inconnu, regex `error_signature` invalide, confirmation manquante ou erreur de validation.

**Voir aussi :** [`spechatch decisions`](#spechatch-decisions), [`spechatch search`](#spechatch-search), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch link`

Relie une ou plusieurs spécifications SpecHatch à des gestionnaires de tickets externes, pull/merge requests, GitHub Projects, documents de conception ou incidents directement dans le frontmatter Markdown dans Git (`links:`) sans aucune clé API externe. Détecte automatiquement 13 fournisseurs intégrés (`jira`, `github`, `gitlab`, `linear`, `azure-devops`, `shortcut`, `bitbucket`, `youtrack`, `confluence`, `notion`, `figma`, `sentry`, `pagerduty`) plus les URL personnalisées et développe les raccourcis `trackers.<provider>.base_url` configurés dans `spechatch.project.yml`.

```bash
spechatch link <add|list|remove>
```

### `spechatch link add`

Relie une ou plusieurs specs à une URL externe ou un raccourci de tracker configuré.

```bash
spechatch link add <SPEC_ID... URL_OR_REF...> [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--relation {blocks|fixes|implements|references|tracks}] [--title TITLE] [--remote] [--local] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID... URL_OR_REF` | Un ou plusieurs IDs de spec suivis de l'URL externe ou de la clé abrégée configurée. |
| `--provider` `azure-devops`/…/`youtrack` | Surcharge le fournisseur externe détecté (par ex. `jira`, `github`, `linear`, `custom`). |
| `--kind` `custom`/…/`project` | Surcharge le type de lien détecté (`issue`, `pr`, `mr`, `project`, `doc`, `design`, `incident`, `custom`). |
| `--relation` `blocks`/`fixes`/`implements`/`references`/`tracks` | Relation sémantique avec la spec (défaut : `tracks`). |
| `--title` `TITLE` | Titre lisible optionnel pour la référence externe. |
| `--remote` | Synchronise les liens ajoutés sur le serveur Incubator configuré. |
| `--local` | Force la mise à jour locale uniquement même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Émet une sortie JSON lisible par machine. |

### `spechatch link list`

Liste les liens externes d'une spec ou effectue une recherche inverse par référence externe.

```bash
spechatch link list [spec_id] [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--ref REF] [--remote] [--local] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `spec_id` | ID de spec optionnel pour filtrer (omettez pour lister ou rechercher sur toutes les specs). |
| `--provider` `azure-devops`/…/`youtrack` | Filtre les liens par fournisseur. |
| `--kind` `custom`/…/`project` | Filtre les liens par type. |
| `--ref` `REF` | Recherche inverse des specs liées à une référence externe précise (par ex. `PROJ-123`, `#42`). |
| `--remote` | Interroge les liens sur toutes les branches via le serveur Incubator configuré. |
| `--local` | Interroge uniquement le frontmatter Git local (défaut). |
| `--json` | Émet une sortie JSON lisible par machine. |

### `spechatch link remove`

Supprime une référence externe liée (par ref ou URL) d'une ou plusieurs specs.

```bash
spechatch link remove <SPEC_ID... REF_OR_URL...> [--remote] [--local] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID... REF_OR_URL` | Un ou plusieurs IDs de spec suivis de la référence externe ou URL à supprimer. |
| `--remote` | Supprime les liens correspondants sur le serveur Incubator configuré. |
| `--local` | Force la suppression locale uniquement même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Émet une sortie JSON lisible par machine. |

**Exemples :**

```bash
# Relie la spec 000042 à une issue GitHub avec détection automatique du fournisseur, type et ref.
spechatch link add 000042 https://github.com/acme/app/issues/17

# Relie deux specs en une fois via un raccourci Jira configuré.
spechatch link add 000042 000043 PROJ-123 --relation implements

# Recherche inverse de toutes les specs locales liées au ticket Jira PROJ-123.
spechatch link list --ref PROJ-123

# Supprime PROJ-123 du frontmatter de la spec 000042.
spechatch link remove 000042 PROJ-123
```

**Codes de sortie :** `0` Lien ajouté, supprimé ou listé proprement. · `1` ID de spec inconnu, URL non sûre ou raccourci introuvable.

**Voir aussi :** [`spechatch new`](#spechatch-new), [`spechatch config`](#spechatch-config), [`spechatch search`](#spechatch-search), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch understand`](#spechatch-understand)

---

## `spechatch man`

Génère dynamiquement, affiche, installe ou exporte des pages de manuel Unix roff/troff (`spechatch(1)` et `spechatch-<command>(1)`) ou du GitHub-Flavored Markdown (`--markdown`) dérivés directement de l'analyseur CLI actif et de `SpechatchSettings` afin que la documentation ne dérive jamais par rapport à la version installée.

```bash
spechatch man [COMMAND] [--raw] [--install] [--markdown] [--dir PATH] [--output PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `COMMAND` | Nom de sous-commande optionnel (par ex. `new`, `roadmap`, `secret`). Omettre pour `spechatch(1)`. |
| `--raw` | Affiche la source brute roff/troff de la page man sur stdout au lieu d'ouvrir le lecteur. |
| `--install` | Installe localement `spechatch.1` et toutes les pages `spechatch-<command>.1`. |
| `--markdown` | Exporte la référence GitHub-Flavored Markdown (CLI complète ou une seule `COMMAND`) vers stdout ou `-o PATH`. |
| `--dir` `PATH` | Répertoire cible pour `--install` (par défaut `~/.local/share/man/man1`). |
| `-o`, `--output` `PATH` | Écrit la sortie `--markdown` dans `PATH` au lieu de stdout (par ex. `docs/cli-reference.md`). |

**Exemples :**

```bash
# Ouvrir la page de manuel principale spechatch(1) dans le lecteur man du système.
spechatch man

# Ouvrir la page de manuel dédiée à 'spechatch new'.
spechatch man new

# Installer spechatch.1 et toutes les pages spechatch-<cmd>.1 dans ~/.local/share/man/man1.
spechatch man --install

# Exporter la référence CLI complète en GitHub-Flavored Markdown déterministe.
spechatch man --markdown -o docs/cli-reference.md

# Afficher la référence Markdown d'une seule commande ('spechatch ci') sur stdout.
spechatch man ci --markdown
```

**Fichiers concernés :**

- `~/.local/share/man/man1/` — Répertoire local par défaut d'installation des pages man.
- `docs/cli-reference.md` — Cible courante avec `--markdown -o`.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch init`](#spechatch-init), [`spechatch mcp`](#spechatch-mcp), [`spechatch ci`](#spechatch-ci)

---

## `spechatch mcp`

Démarre le serveur natif Model Context Protocol (MCP) pour les agents de codage IA (Antigravity, Cursor, Claude Code). Expose les ressources `spechatch://constitution`, `spechatch://roadmap` et `spechatch://config` ainsi que les outils structurés local-first et Incubator. Nécessite l'extra optionnel `[mcp]`.

```bash
spechatch mcp [--transport {stdio|streamable-http}] [--host HOST] [--port PORT] [--profile {full|core}]
```

| Argument / Option | Description |
| :--- | :--- |
| `--transport` `stdio`/`streamable-http` | Mode de transport MCP (défaut : `stdio`). |
| `--host` `HOST` | Hôte d'écoute avec `--transport streamable-http` (défaut : `127.0.0.1`). |
| `--port` `PORT` | Port d'écoute avec `--transport streamable-http` (défaut : `8788`). |
| `--profile` `full`/`core` | Profil d'exposition des outils MCP : `full` (défaut, les 11 outils) ou `core` (5 outils essentiels : context, new_spec, clarify, verify, roadmap_sync). Remplace `SPECHATCH_MCP_PROFILE`. |

**Exemples :**

```bash
# Démarrer le serveur MCP sur stdio (mode standard pour le mcp_config.json d'un éditeur).
spechatch mcp

# Démarrer le serveur MCP en exposant uniquement les 5 outils SDD essentiels.
spechatch mcp --profile core

# Démarrer le serveur MCP sur Streamable HTTP sur localhost:8788.
spechatch mcp --transport streamable-http --host 127.0.0.1 --port 8788
```

**Fichiers concernés :**

- `~/.gemini/config/mcp_config.json` — Configuration globale du serveur MCP pour Antigravity.

**Codes de sortie :** `0` Le serveur MCP s'est arrêté proprement. · `1` L'extra optionnel `[mcp]` n'est pas installé ou la configuration a échoué.

**Voir aussi :** [`spechatch agents`](#spechatch-agents), [`spechatch context`](#spechatch-context), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch new`

Génère une nouvelle spécification (`spec`, `epic`, `bugfix`, `hotfix`, `brainstorm`, `nice-to-have` ou `code-review`) à l'aide des compteurs configurés, de la locale BCP 47 active, des surcharges optionnelles `.spechatch/templates/` et de l'identifiant d'auteur par défaut `SPECHATCH_AUTHOR`. Alloue des identifiants séquentiels localement par défaut, de manière atomique via l'Incubator avec `--remote`, ou des identifiants `DRAFT-*` sans collision avec `--offline`.

```bash
spechatch new <kind> <title> [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--offline] [--remote] [--local] [--id ID] [--no-hooks]
```

| Argument / Option | Description |
| :--- | :--- |
| `kind` | Type de spécification (par ex. `spec`, `epic`, `bugfix`, `hotfix`, `brainstorm`). |
| `title` | Titre lisible par l'humain de la spécification. |
| `--epic` `EPIC` | Identifiant de l'epic parent (par ex. `E-0001`). |
| `--depends-on` `DEPENDS_ON` | Identifiants de spécifications amont séparés par des virgules. |
| `--version` `SPEC_VERSION` | Version SemVer cible ou livrée (par ex. `0.4.1`). |
| `--author` `AUTHOR` | Identifiant d'auteur (par défaut `SPECHATCH_AUTHOR` s'il est défini). |
| `--offline` | Alloue un identifiant sans collision `DRAFT-YYYYMMDD-<slug>` sans incrémenter les compteurs. |
| `--remote` | Alloue l'identifiant de spécification de façon atomique depuis le serveur Incubator configuré. |
| `--local` | Force la création locale uniquement même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--id` `ID` | Surcharge explicite de l'identifiant de spécification. |
| `--no-hooks` | Ignore les hooks configurés `before-spec` et `after-spec`. |

**Exemples :**

```bash
# Générer une spec multi-fichiers (specification.md, plan.md, tasks.md) avec le prochain ID local.
spechatch new spec "OAuth2 PKCE Login"

# Allouer un ID séquentiel atomique BUG-* depuis l'Incubator et mettre à jour immédiatement.
spechatch new bugfix "Fix null pointer in parser" --remote

# Créer une spec hors ligne DRAFT-* en espagnol à réconcilier plus tard avec 'spechatch sync'.
spechatch --lang es-ES new spec "Pagos con Tarjeta" --offline
```

**Fichiers concernés :**

- `specs/` — Répertoire par défaut pour les spécifications générées.
- `.spechatch/templates/` — Surcharges locales optionnelles de modèles Markdown.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch sync`](#spechatch-sync), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch ping`

Alias concis de `spechatch healthcheck`. Sonde le serveur Incubator en cours d'exécution et sa base de données (`SELECT 1`) sur `SPECHATCH_URL`, ou interroge directement `SPECHATCH_DATABASE_URL` lorsque `--db` est passé.

```bash
spechatch ping [--db] [--timeout TIMEOUT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--db` | Interroge directement `SPECHATCH_DATABASE_URL` (`SELECT 1`) sans nécessiter de serveur actif. |
| `--timeout` `TIMEOUT` | Délai d'expiration de la requête HTTP en secondes (défaut : `15.0` pour les réveils de base en scale-to-zero). |
| `--json` | Affiche les résultats du healthcheck en JSON lisible par machine. |

**Exemples :**

```bash
# Vérifier la santé HTTP + base de données de l'Incubator et afficher la latence aller-retour.
spechatch ping

# Réveiller et vérifier directement une base de données scale-to-zero (par ex. Neon) sans serveur.
spechatch ping --db
```

**Codes de sortie :** `0` La cible a répondu sainement. · `1` Cible injoignable, dégradée ou extra `[incubator]` manquant pour `--db`.

**Voir aussi :** [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch serve`](#spechatch-serve)

---

## `spechatch promote`

Promeut une spécification d'idéation (`brainstorm` `BS-*` ou `nice-to-have` `NTH-*`) en une `spec` ou un `epic` exécutable complet tout en préservant le document source et l'intégralité de la piste d'audit. Ajoute les liens croisés `promoted_from`/`promoted_to`, insère une référence Origin dans la nouvelle spécification, marque la spécification source comme terminée et synchronise `specs/ROADMAP.md` (plus l'allocation d'ID et la mise à jour Incubator optionnelles avec `--remote`).

```bash
spechatch promote <spec_id> [--to {spec|epic}] [--title TITLE] [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--remote] [--local] [--id ID] [--force] [--no-hooks]
```

| Argument / Option | Description |
| :--- | :--- |
| `spec_id` | Identifiant de la spécification source brainstorm ou nice-to-have (par ex. `BS-0001`, `NTH-0001`). |
| `--to` `spec`/`epic` | Type de spécification cible : `spec` (défaut) ou `epic`. |
| `--title` `TITLE` | Surcharge optionnelle du titre pour la spécification promue (par défaut le titre source). |
| `--epic` `EPIC` | Identifiant de l'epic parent (par ex. `E-0001`). |
| `--depends-on` `DEPENDS_ON` | Identifiants de spécifications amont séparés par des virgules. |
| `--version` `SPEC_VERSION` | Version SemVer cible (par ex. `0.27.0`). |
| `--author` `AUTHOR` | Identifiant d'auteur (par défaut `SPECHATCH_AUTHOR` ou les auteurs sources). |
| `--remote` | Alloue atomiquement l'identifiant cible depuis l'Incubator et met à jour les deux spécifications. |
| `--local` | Force une promotion locale uniquement même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--id` `ID` | Surcharge explicite de l'identifiant cible. |
| `--force` | Autorise à promouvoir à nouveau une spécification ayant déjà `promoted_to` défini. |
| `--no-hooks` | Ignore les hooks `after-spec` configurés. |

**Exemples :**

```bash
# Promouvoir le brainstorm BS-0001 en spec multi-artefacts complète et synchroniser ROADMAP.md.
spechatch promote BS-0001 --version 0.27.0

# Promouvoir le nice-to-have NTH-0002 en epic avec allocation atomique d'ID distante.
spechatch promote NTH-0002 --to epic --remote

# Promouvoir à nouveau BS-0001 avec un titre personnalisé même s'il a déjà été promu.
spechatch promote BS-0001 --title "Optional Agent Packs Phase A" --force
```

**Codes de sortie :** `0` Spécification source promue et `ROADMAP.md` synchronisé. · `1` Spécification introuvable, type non promouvable, déjà promue sans `--force` ou erreur distante.

**Voir aussi :** [`spechatch new`](#spechatch-new), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch resolve`

Résout de manière déterministe les conflits SDD post-merge dans les dépôts autonomes ou multi-branches : renumérote les identifiants de spécifications en doublon (en conservant la plus ancienne ou la spécification `--keep`), régénère un `specs/ROADMAP.md` en conflit et signale tous les fichiers de spécifications contenant des marqueurs de conflit Git non résolus dans le texte sans y toucher.

```bash
spechatch resolve [--dry-run] [--keep PATH] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dry-run` | Prévisualise la renumérotation et la régénération de la feuille de route prévues sans écrire de fichiers. |
| `--keep` `PATH` | Chemin de spécification devant conserver son identifiant d'origine lors de la résolution d'un doublon (répétable). |
| `--json` | Émet un rapport de résolution JSON lisible par machine. |

**Exemples :**

```bash
# Prévisualiser la renumérotation des ID en doublon et la régénération de la feuille de route.
spechatch resolve --dry-run

# Résoudre l'ID en doublon 000005 en gardant specs/000005-search sur 000005.
spechatch resolve --keep specs/000005-search
```

**Fichiers concernés :**

- `specs/ROADMAP.md` — Régénéré proprement lorsqu'il est en conflit ou a dérivé.

**Codes de sortie :** `0` Le dépôt est propre ou tous les conflits d'ID en doublon et de feuille de route ont été résolus. · `1` Des marqueurs de conflit Git non résolus subsistent dans le texte des spécifications, ou erreur de configuration.

**Voir aussi :** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch sync`](#spechatch-sync)

---

## `spechatch revalidate`

Rafraîchit les `upstream_hashes` enregistrés dans le frontmatter YAML des specs en aval après relecture des changements sur les specs amont (`depends_on:`). Efface les avertissements `needs_revalidation` dans `spechatch verify`, `spechatch_context`, `specs/ROADMAP.md` et le Live Spec Board sans toucher aux autres branches.

```bash
spechatch revalidate [SPEC_ID] [--all-stale] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | ID(s) de spec à revalider (par ex. `000042`). |
| `--all-stale` | Revalide toutes les specs actuellement marquées comme nécessitant une revalidation. |
| `--json` | Affiche les IDs revalidés et les empreintes mises à jour en JSON. |

**Exemples :**

```bash
# Rafraîchit upstream_hashes sur la spec 000042 et synchronise specs/ROADMAP.md.
spechatch revalidate 000042

# Revalide toutes les specs obsolètes et affiche un résumé JSON.
spechatch revalidate --all-stale --json
```

**Fichiers pertinents :**

- `specs/**/specification.md` — Frontmatter YAML des specs en aval (`upstream_hashes`).

**Codes de sortie :** `0` Revalidation réussie. · `1` ID de spec inconnu ou frontmatter invalide.

**Voir aussi :** [`spechatch revise`](#spechatch-revise), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch revise`

Ouvre une nouvelle révision vivante de spécification (`rev + 1`) avec un delta de changement structuré (`Added` / `Modified` / `Removed`) sur l'Incubator, ajoute la section Change Delta au fichier Markdown local de la spécification (sauf avec `--no-local-delta`) et rouvre une spécification `done` vers `in_progress`.

```bash
spechatch revise <spec_id> [--summary SUMMARY] [--added ADDED] [--modified MODIFIED] [--removed REMOVED] [--no-local-delta]
```

| Argument / Option | Description |
| :--- | :--- |
| `spec_id` | Identifiant de la spécification à réviser. |
| `--summary` `SUMMARY` | *(requis)* Résumé de la révision. |
| `--added` `ADDED` | Exigence ajoutée. |
| `--modified` `MODIFIED` | Exigence modifiée. |
| `--removed` `REMOVED` | Exigence supprimée. |
| `--no-local-delta` | N'ajoute pas la section Change Delta au fichier Markdown local. |

**Exemples :**

```bash
# Enregistrer un delta de révision sur l'Incubator et l'ajouter à la spec 000012.
spechatch revise 000012 --summary "Add rate limiting" --added "100 req/min limit"

# Enregistrer une révision sur l'Incubator sans modifier le Markdown local.
spechatch revise 000012 --summary "Clarify retry policy" --modified "Exponential backoff" --no-local-delta
```

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch approve`](#spechatch-approve), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch retro`

Génère un rapport de rétrospective déterministe et hors-ligne pour un sprint, une release ou une épopée (Markdown, JSON ou texte brut) à partir des données locales du cycle de vie SDD : métriques de livraison et ratio de défauts, points de friction (blocages de boucle de réparation, révisions post-merge `Change Delta`, specs bloquées/obsolètes), mémoire `DEC-*`/`LL-*` et défauts sans leçons apprises.

```bash
spechatch retro [--since SINCE] [--from DATE_FROM] [--to DATE_TO] [--epic EPIC] [--format {markdown|json|text}] [--output OUTPUT] [--config CONFIG]
```

| Argument / Option | Description |
| :--- | :--- |
| `--since` `SINCE` | Fenêtre relative (ex. `7d`, `2w`, `1m`). Mutuellement exclusive avec `--from`. |
| `--from` `DATE_FROM` | Date de début (`YYYY-MM-DD`, incluse). |
| `--to` `DATE_TO` | Date de fin (`YYYY-MM-DD`, incluse). |
| `--epic` `EPIC` | Filtre la rétrospective sur un ID d'épopée (ex. `E-0009`). |
| `--format` `markdown`/`json`/`text` | Format de sortie : `markdown` (par défaut), `json` ou `text`. |
| `-o`, `--output` `OUTPUT` | Écrit le rapport dans un fichier au lieu de stdout. |
| `--config` `CONFIG` | Chemin vers `spechatch.project.yml`. |

**Exemples :**

```bash
# Générer une rétrospective Markdown des 14 derniers jours.
spechatch retro --since 14d

# Émettre une rétrospective JSON pour l'épopée E-0009.
spechatch retro --epic E-0009 --format json

# Enregistrer la rétrospective mensuelle dans reports/retro.md.
spechatch retro --since 1m -o reports/retro.md
```

**Codes de sortie :** `0` Rapport généré avec succès. · `1` Erreur de configuration ou arguments de date/filtre invalides.

**Voir aussi :** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch decisions`](#spechatch-decisions), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch roadmap`

Génère de façon déterministe ou compare `paths.roadmap_file` (par défaut `specs/ROADMAP.md`) regroupé par type de spécification (`Epics`, `Specs`, `Bugfixes`, `Hotfixes`, etc.) dans la locale BCP 47 active. Passez `--remote` à `roadmap sync` pour mettre également à jour toutes les spécifications locales dans la base Incubator, et combinez avec `--prune` (`maintainer+`) pour supprimer les lignes orphelines du registre distant et réconcilier les compteurs Incubator par type avec Git.

```bash
spechatch roadmap <diff|sync>
```

### `spechatch roadmap diff`

Vérifie la dérive entre les spécifications sur disque et le fichier de feuille de route.

```bash
spechatch roadmap diff
```

### `spechatch roadmap summarize`

Génère un rapport de synthèse adapté à l'audience des spécifications implémentées et actives.

```bash
spechatch roadmap summarize [--audience {engineering|stakeholders}] [--format {markdown|html|json|text|csv}] [--from YYYY-MM-DD] [--since DURATION] [--to YYYY-MM-DD] [--status STATUS] [--epic EPIC_ID] [--sort {newest|oldest}] [--mode {chronological|grouped}] [--output PATH] [--notify] [--webhook WEBHOOK_ID] [--webhook-url URL] [--webhook-format {json|slack|discord|teams}] [--webhook-secret SECRET]
```

| Argument / Option | Description |
| :--- | :--- |
| `--audience` `engineering`/`stakeholders` | Audience cible : `engineering` (par défaut) ou `stakeholders`. |
| `--format` `markdown`/`html`/`json`/`text`/`csv` | Format de sortie : `markdown` (par défaut), `html`, `json`, `text` ou `csv`. |
| `--from` `YYYY-MM-DD` | Date de début inclusive (`YYYY-MM-DD`) sur la date de mise à jour/création. |
| `--since` `DURATION` | Fenêtre de début relative (ex. `7d`, `2w`, `1m`) ; mutuellement exclusive avec `--from`. |
| `--to` `YYYY-MM-DD` | Date de fin inclusive (`YYYY-MM-DD`) sur la date de mise à jour/création. |
| `--status` `STATUS` | Filtre par statut (répétable ou séparé par virgules, ex. `--status done`). |
| `--epic` `EPIC_ID` | Filtre le rapport sur un epic spécifique et ses specs enfants (ex. `E-0003`). |
| `--sort` `newest`/`oldest` | Trie les specs et points forts webhook par date/ID : `newest` ou `oldest` (webhooks : `newest` par défaut). |
| `--mode` `chronological`/`grouped` | Mise en page des points forts webhook : `chronological` (par défaut, liste chronologique unique) ou `grouped` (Shipped Epics + Recent Highlights). |
| `-o`, `--output` `PATH` | Écrit le rapport généré dans `PATH` au lieu de stdout. |
| `--notify` | Envoie un événement `roadmap.summarized` aux webhooks Incubator correspondants. |
| `--webhook` `WEBHOOK_ID` | Cible un seul webhook enregistré sur l'Incubator (nécessite `--notify` ; contourne la diffusion `*`). |
| `--webhook-url` `URL` | Envoi autonome Git-only : envoie directement la synthèse en POST vers une URL webhook (sans Incubator). |
| `--webhook-format` `json`/`slack`/`discord`/`teams` | Format du payload pour l'envoi autonome `--webhook-url` (par défaut : `json`). |
| `--webhook-secret` `SECRET` | Secret optionnel pour la signature HMAC-SHA256 (`X-SpecHatch-Signature-256`) avec `--webhook-url`. |

### `spechatch roadmap sync`

Écrit le fichier de feuille de route déterministe.

```bash
spechatch roadmap sync [--dry-run] [--remote] [--local] [--prune] [--changelog] [--no-changelog]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dry-run` | Prévisualise le diff de la feuille de route sans écrire sur le disque. |
| `--remote` | Met aussi à jour toutes les spécifications locales dans le registre de la base Incubator. |
| `--local` | Met à jour uniquement le `ROADMAP.md` local, même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--prune` | Élague les lignes de spécifications orphelines dans l'Incubator et réconcilie les `SpecCounters` avec Git (nécessite `--remote` ou auto-sync). |
| `--changelog` | Régénère aussi `paths.changelog_file` à partir des spécifications terminées (surcharge `changelog.auto_sync`). |
| `--no-changelog` | Ignore la régénération automatique de `CHANGELOG.md` même lorsque `changelog.auto_sync` vaut `true`. |

**Exemples :**

```bash
# Mettre à jour specs/ROADMAP.md de manière déterministe depuis toutes les specs sur disque.
spechatch roadmap sync

# Mettre à jour specs/ROADMAP.md et envoyer les métadonnées de chaque spec vers l'Incubator.
spechatch roadmap sync --remote

# Prévisualiser les lignes orphelines du registre Incubator et les réinitialisations de compteurs sans modifier l'état distant.
spechatch roadmap sync --remote --prune --dry-run

# Envoyer les specs locales, élaguer les lignes distantes orphelines et réconcilier les compteurs Incubator.
spechatch roadmap sync --remote --prune

# Quitter avec 0 si specs/ROADMAP.md correspond au disque, ou afficher un diff unifié et quitter avec 1.
spechatch roadmap diff

# Envoyer un événement roadmap.summarized aux webhooks Incubator correspondants (ou passer --webhook ID pour un seul canal).
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# Envoi autonome Git-only : poster directement une Adaptive Card Teams sans serveur Incubator.
spechatch roadmap summarize --since 7d --audience stakeholders --webhook-url https://hooks.example.com --webhook-format teams
```

**Fichiers concernés :**

- `specs/ROADMAP.md` — Tableau de feuille de route généré de manière déterministe.

**Codes de sortie :** `0` Feuille de route synchronisée ou déjà à jour. · `1` Dérive de feuille de route détectée (`diff`) ou échec de synchronisation Incubator.

**Voir aussi :** [`spechatch new`](#spechatch-new), [`spechatch verify`](#spechatch-verify), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch rules`

Liste ou synchronise les packs de règles SDD intégrés (`spechatch-core`, `gitflow`, `quality-gate`, `release`), les règles de points d'entrée de commandes canoniques, les miroirs Cursor `.cursor/rules/*.mdc`, `CLAUDE.md` pour Claude Code et `AGENTS.md` pour Codex.

```bash
spechatch rules <add|catalog|list|remove|sync>
```

### `spechatch rules add`

Active une ou plusieurs règles intégrées dans `spechatch.project.yml`.

```bash
spechatch rules add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à activer. |
| `--sync` | Génère et synchronise immédiatement les fichiers nouvellement activés. |
| `--global` | Installe les skills intégrés dans les répertoires globaux utilisateur de vos IDE (sans `spechatch.project.yml` requis). |
| `--ide` `CSV` | Cibles IDE globales pour `--global` : `auto`, `all`, ou liste séparée par des virgules `antigravity,claude,cursor,codex` (défaut : `auto`). |
| `--target-dir` `PATH` | Répertoire de destination explicite pour l'installation globale avec `--global`. |
| `--force` | Écrase les fichiers existants non gérés lors de l'utilisation de `--global`. |
| `--dry-run` | Prévisualise les installations globales planifiées sans écrire de fichiers. |

### `spechatch rules catalog`

Parcourt les règles intégrées disponibles par niveau.

```bash
spechatch rules catalog [--tier {core|methodology|tooling|custom}]
```

| Argument / Option | Description |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtre de niveau optionnel (`core`, `methodology`, `tooling` ou `custom`). |

### `spechatch rules list`

Affiche le statut de synchronisation des règles configurées.

```bash
spechatch rules list
```

### `spechatch rules remove`

Désactive une ou plusieurs règles intégrées dans `spechatch.project.yml`.

```bash
spechatch rules remove <NAME...>
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à désactiver. |

### `spechatch rules sync`

Génère et synchronise les règles configurées.

```bash
spechatch rules sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dry-run` | Affiche les actions prévues sans modifier aucun fichier. |
| `--diff` | Affiche les diffs unifiés sans modifier aucun fichier. |
| `--force` | Écrase les fichiers existants non gérés. |
| `--targets` `TARGETS` | Surcharge optionnelle des cibles IDE séparées par des virgules lorsque `agents.compiler.enabled` vaut `true` (par ex. `cursor,claude`). |

**Exemples :**

```bash
# Afficher le statut de synchronisation pour toutes les cibles de règles configurées.
spechatch rules list

# Prévisualiser les créations, mises à jour et suppressions Cursor prévues sans écrire.
spechatch rules sync --dry-run
```

**Fichiers concernés :**

- `.agents/rules/` — Fichiers de règles Antigravity.
- `.cursor/rules/` — Règles Cursor `.mdc` répliquées.

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch skills`](#spechatch-skills), [`spechatch agents`](#spechatch-agents)

---

## `spechatch sandbox`

Compile la politique `sandbox:` canonique déclarée dans `spechatch.project.yml` en fichiers natifs déterministes et sans tokens de sandbox et d'exclusion pour Claude Code (`.claude/settings.json`), Cursor (`.cursor/sandbox.json`), OpenAI Codex CLI (`.codex/config.toml`), JetBrains / IntelliJ (`.aiignore` et `--global` optionnel `~/.junie/allowlist.json`) et VS Code (`.vscode/settings.json`). Prend en charge les aperçus `--dry-run`, la détection de dérive `--check` et `sandbox targets`.

```bash
spechatch sandbox <compile|sync|targets>
```

### `spechatch sandbox compile`

Compile la politique `sandbox:` depuis `spechatch.project.yml` vers les configurations IDE.

```bash
spechatch sandbox compile [--target TARGET] [--dry-run] [--check] [--global] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--target` `TARGET` | Cible(s) IDE à compiler (répétable : claude-code, cursor, codex, jetbrains, vscode). |
| `--dry-run` | Prévisualise les diffs unifiés sans écrire de fichiers. |
| `--check` | Quitte avec le code 1 si un fichier sandbox compilé a dérivé (aucune écriture). |
| `--global` | Fusionne aussi les fichiers globaux optionnels (ex. `~/.junie/allowlist.json` pour jetbrains). |
| `--json` | Produit une sortie JSON lisible par machine. |

### `spechatch sandbox sync`

Alias de `sandbox compile`.

### `spechatch sandbox targets`

Liste les cibles sandbox IDE prises en charge et leurs capacités.

```bash
spechatch sandbox targets [--json]
```

**Exemples :**

```bash
spechatch sandbox targets
spechatch sandbox compile --dry-run
spechatch sandbox compile
spechatch sandbox compile --check
spechatch sandbox compile --target jetbrains --global
```

---

## `spechatch search`

Recherche plein texte locale, déterministe et sans dépendance sur toutes les spécifications du projet (`specification.md`, `plan.md`, `tasks.md`, `EPIC.md`, bugfixes, hotfixes, brainstorms, nice-to-haves) et les décisions d'architecture `DEC-*` (y compris le choix, la justification, les alternatives rejetées et les globs de portée). Utilise BM25 pondéré par champ avec bonus sur les identifiants exacts et les expressions, en dédupliquant les spécifications multi-fichiers vers un seul meilleur résultat par enregistrement.

```bash
spechatch search <query...> [--kind KIND] [--status STATUS] [--epic EPIC] [--section SECTION] [--limit LIMIT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `query` | Mots-clés, expressions ou identifiants à rechercher dans les spécifications et décisions locales. |
| `--kind` `KIND` | Filtre par type (répétable ou séparé par des virgules, ex. `spec,decision,bugfix`). |
| `--status` `STATUS` | Filtre par statut (répétable ou séparé par des virgules, ex. `draft,done,active`). |
| `--epic` `EPIC` | Filtre les résultats sur un identifiant d'epic parent spécifique (ex. `E-0004`). |
| `--section` `SECTION` | Filtre les correspondances aux titres contenant ce texte (ex. `'Acceptance Criteria'`). |
| `--limit` `LIMIT` | Nombre maximal de résultats classés à renvoyer (1–50, défaut : 10). |
| `--json` | Produit une sortie JSON lisible par machine. |

**Exemples :**

```bash
# Rechercher dans toutes les spécifications et décisions locales et afficher les extraits classés avec leur emplacement.
spechatch search "webhook digest"

# Rechercher uniquement dans les décisions d'architecture DEC-* (y compris les alternatives rejetées).
spechatch search "sqlite" --kind decision

# Filtrer les correspondances par epic et statut et émettre une sortie JSON structurée.
spechatch search "sandbox" --epic E-0007 --status done --json

# Rechercher uniquement dans les sections Acceptance Criteria, limité à 5 résultats.
spechatch search "timeout" --section "Acceptance Criteria" --limit 5
```

**Fichiers pertinents :**

- `specs/` — Spécifications locales et enregistrements mono-fichier indexés à la demande.
- `specs/decisions/` — Fichiers autonomes de décisions d'architecture `DEC-*` indexés à la demande.

**Codes de sortie :** `0` Recherche terminée proprement (zéro ou plusieurs correspondances). · `1` Requête vide, `--limit` ou `--kind` invalide, ou `spechatch.project.yml` manquant.

**Voir aussi :** [`spechatch ask`](#spechatch-ask), [`spechatch understand`](#spechatch-understand), [`spechatch decisions`](#spechatch-decisions), [`spechatch status`](#spechatch-status)

---

## `spechatch secret`

Gère la configuration et les secrets `SPECHATCH_*` locaux (`.spechatch/.env`) et globaux utilisateur (`~/.config/spechatch/.env`) avec permissions `chmod 0600`, protections `.gitignore` automatiques, isolation par projet `secret_prefix` et suppression automatique des espaces en début/fin lors de l'écriture.

```bash
spechatch secret <delete|edit|get|list|put>
```

### `spechatch secret delete`

Supprime une clé secrète du magasin.

```bash
spechatch secret delete <key> [--local] [--shared]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Nom de la clé secrète à supprimer. |
| `--local` | Supprime depuis le fichier local au dépôt `.spechatch/.env` au lieu de `~/.config/spechatch/.env`. |
| `--shared` | Supprime la variable partagée non préfixée `SPECHATCH_<KEY>` au lieu d'utiliser `secret_prefix`. |

### `spechatch secret edit`

Met à jour une clé secrète existante (échoue si elle est absente).

```bash
spechatch secret edit <key> [value] [--local] [--shared]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Nom de la clé secrète (par ex. `API_KEY` ou `SPECHATCH_API_KEY`). |
| `value` | Valeur du secret (omettre pour saisie interactive). |
| `--local` | Stocke dans le fichier local au dépôt `.spechatch/.env` au lieu de `~/.config/spechatch/.env`. |
| `--shared` | Stocke comme variable partagée non préfixée `SPECHATCH_<KEY>` au lieu d'utiliser `secret_prefix`. |

### `spechatch secret get`

Affiche un secret enregistré (masqué par défaut).

```bash
spechatch secret get <key> [--local] [--global] [--shared] [--reveal]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Nom de la clé secrète. |
| `--local` | Lit uniquement le magasin local au dépôt. |
| `--global` | Lit uniquement le magasin global utilisateur. |
| `--shared` | Lit la variable partagée non préfixée `SPECHATCH_<KEY>` au lieu d'utiliser `secret_prefix`. |
| `--reveal` | Affiche la valeur en clair. |

### `spechatch secret list`

Liste les secrets enregistrés (masqués par défaut).

```bash
spechatch secret list [--local] [--global] [--reveal]
```

| Argument / Option | Description |
| :--- | :--- |
| `--local` | Liste uniquement le magasin local au dépôt. |
| `--global` | Liste uniquement le magasin global utilisateur. |
| `--reveal` | Affiche les valeurs en clair. |

### `spechatch secret put`

Crée ou met à jour une clé secrète (demande la saisie de manière sécurisée si la valeur est omise).

```bash
spechatch secret put <key> [value] [--local] [--shared]
```

| Argument / Option | Description |
| :--- | :--- |
| `key` | Nom de la clé secrète (par ex. `API_KEY` ou `SPECHATCH_API_KEY`). |
| `value` | Valeur du secret (omettre pour saisie interactive). |
| `--local` | Stocke dans le fichier local au dépôt `.spechatch/.env` au lieu de `~/.config/spechatch/.env`. |
| `--shared` | Stocke comme variable partagée non préfixée `SPECHATCH_<KEY>` au lieu d'utiliser `secret_prefix`. |

**Exemples :**

```bash
# Demander la saisie sécurisée (masquée) et enregistrer SPECHATCH_<PREFIX>_API_KEY dans ~/.config/spechatch/.env.
spechatch secret put API_KEY

# Enregistrer SPECHATCH_INCUBATOR_AUTO_SYNC=true localement au dépôt dans .spechatch/.env.
spechatch secret put INCUBATOR_AUTO_SYNC true --local

# Afficher tous les secrets globaux et locaux avec valeurs masquées (passer --reveal pour le texte en clair).
spechatch secret list
```

**Fichiers concernés :**

- `~/.config/spechatch/.env` — Magasin global utilisateur des secrets (`chmod 0600`).
- `.spechatch/.env` — Magasin local au dépôt des secrets (automatiquement ignoré par Git, `chmod 0600`).

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch admin`](#spechatch-admin), [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch security`

Exécute les audits de sécurité SDD et agents IA intégrés Layer 1 (`security audit`) ainsi que les scanners de sécurité externes configurés par le projet Layer 2 (`security scan`) déclarés sous `security.scanners` dans `spechatch.project.yml`. Prend en charge l'export unifié JSON et SARIF 2.1.0 pour GitHub Code Scanning.

```bash
spechatch security <audit|scan>
```

### `spechatch security audit`

Analyse les spécifications, règles IA, configuration d'espace de travail et workflows CI à la recherche de risques de sécurité.

```bash
spechatch security audit [--category {all|secrets|ai-rules|workspace|ci}] [--fail-on {critical|high|medium|low}] [--json] [--sarif] [--output PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `--category` `all`/`secrets`/`ai-rules`/`workspace`/`ci` | Catégorie d'audit à exécuter (défaut : `all`). |
| `--fail-on` `critical`/`high`/`medium`/`low` | Sévérité minimale provoquant un code de sortie non nul (défaut : `high`). |
| `--json` | Émet un rapport d'audit de sécurité JSON lisible par machine. |
| `--sarif` | Émet un rapport SARIF 2.1.0 pour GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Écrit la sortie JSON ou SARIF dans `PATH` au lieu de stdout. |

### `spechatch security scan`

Exécute les scanners de sécurité externes configurés depuis `spechatch.project.yml`.

```bash
spechatch security scan [--scanner NAME] [--include-audit] [--fail-on {critical|high|medium|low}] [--allow-missing] [--json] [--sarif] [--output PATH]
```

| Argument / Option | Description |
| :--- | :--- |
| `--scanner` `NAME` | Exécute uniquement le(s) scanner(s) configuré(s) nommé(s) (répétable). |
| `--include-audit` | Fusionne les constats intégrés Layer 1 de `security audit` dans le rapport de scan. |
| `--fail-on` `critical`/`high`/`medium`/`low` | Surcharge le seuil de sévérité `security.fail_on` (défaut : valeur de config ou `high`). |
| `--allow-missing` | Ne fait pas échouer l'exécution lorsqu'un binaire de scanner configuré n'est pas installé. |
| `--json` | Émet un rapport de scan de sécurité JSON lisible par machine. |
| `--sarif` | Émet un rapport SARIF 2.1.0 pour GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Écrit la sortie JSON ou SARIF dans `PATH` au lieu de stdout. |

**Exemples :**

```bash
# Exécuter les quatre catégories d'audit de sécurité intégrées et échouer sur les constats high ou critical.
spechatch security audit

# Auditer .agents/, .cursor/, CLAUDE.md, AGENTS.md et specs/ contre l'Unicode masqué ou curl|sh.
spechatch security audit --category ai-rules --fail-on medium

# Exécuter les scanners externes configurés + l'audit Layer 1 et exporter un rapport SARIF 2.1.0.
spechatch security scan --include-audit --sarif -o security.sarif

# Exécuter un seul scanner configuré et émettre des constats JSON normalisés.
spechatch security scan --scanner pip-audit --json
```

**Fichiers concernés :**

- `spechatch.project.yml` — Vérifié contre les secrets en clair et contient la config `security.scanners`.
- `.github/workflows/*.yml` — Vérifiés contre les actions non épinglées et les permissions `write-all`.
- `.agents/, .cursor/, specs/` — Vérifiés contre l'Unicode masqué et les pipes shell non sûrs.

**Codes de sortie :** `0` Aucun constat supérieur ou égal au seuil de sévérité `--fail-on` configuré. · `1` Constats atteignant ou dépassant `--fail-on`, binaire de scanner manquant ou erreur de configuration.

**Voir aussi :** [`spechatch secret`](#spechatch-secret), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch ci`](#spechatch-ci)

---

## `spechatch serve`

Démarre le serveur Incubator FastAPI + SQLModel sans état (nécessite l'extra optionnel `[incubator]`). Exécute automatiquement les migrations Alembic au démarrage sur PostgreSQL/Neon, MySQL/MariaDB ou SQLite local. L'authentification par clé API Bearer et le RBAC sont activés par défaut (`SPECHATCH_AUTH_ENABLED=true`) ; passez `--auth` pour surcharger explicitement `SPECHATCH_AUTH_ENABLED=false`, ou passez `--allow-insecure-open-mode` pour le développement local individuel sans authentification. Refuse la liaison sur une interface non-loopback en mode ouvert sauf si `--allow-insecure-open-mode` est activé.

```bash
spechatch serve [--host HOST] [--port PORT] [--reload] [--auth] [--allow-insecure-open-mode]
```

| Argument / Option | Description |
| :--- | :--- |
| `--host` `HOST` | Hôte d'écoute (défaut : `127.0.0.1`). |
| `--port` `PORT` | Port d'écoute (défaut : `8787`). |
| `--reload` | Active le rechargement automatique pour le développement. |
| `--auth` | Impose l'authentification par clé API Bearer et le RBAC (défaut ; surcharge `SPECHATCH_AUTH_ENABLED=false`). |
| `--allow-insecure-open-mode` | Démarre en mode ouvert superuser non authentifié (définit `SPECHATCH_AUTH_ENABLED=false` ; développement local uniquement). |

**Exemples :**

```bash
# Démarrer le serveur Incubator authentifié sur 127.0.0.1:8787 (authentification activée par défaut).
spechatch serve

# Écouter sur toutes les interfaces pour Docker ou un accès réseau partagé avec authentification imposée.
spechatch serve --host 0.0.0.0 --port 8787

# Démarrer en mode ouvert local non authentifié (affiche un avertissement ; développement local uniquement).
spechatch serve --allow-insecure-open-mode
```

**Codes de sortie :** `0` Le serveur s'est arrêté proprement. · `1` Extra `[incubator]` manquant, liaison non-loopback non sécurisée refusée ou erreur de démarrage.

**Voir aussi :** [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch setup`

Groupe de commandes d'intégration guidée 0-to-hero d'un dépôt. Exécuter `spechatch setup` ou `spechatch setup wizard` orchestre l'analyse du dépôt, `spechatch.project.yml`, `specs/constitution.md`, l'Architecture Blueprint optionnel, la synchronisation IDE / Universal Agent Compiler, les packs optionnels, les hooks Git, la configuration MCP, les secrets Incubator optionnels et le diagnostic `spechatch doctor`.

```bash
spechatch setup [--defaults] [--dry-run] <self-update|summarize|wizard>
```

| Argument / Option | Description |
| :--- | :--- |
| `-y`, `--yes`, `--defaults` | Exécute en mode non interactif avec les valeurs détectées. |
| `--dry-run` | Prévisualise les actions sans créer ni modifier de fichiers. |

### `spechatch setup self-update`

Vérifie sur PyPI une nouvelle version de `spechatch` et met à jour la CLI installée en toute sécurité (`--dry-run`, `-y`/`--yes`, `--check`, `--json`).

### `spechatch setup summarize`

Affiche un résumé en lecture seule et sans secrets de la configuration SpecHatch (`--format text|markdown|json`, `-o`/`--output PATH`, `--profile full|core`).

### `spechatch setup wizard`

Lance l'assistant interactif en 7 étapes (par défaut lors de `spechatch setup`).

---

## `spechatch skills`

Liste ou synchronise les skills d'agents SDD intégrés (`spechatch-driven-development`, `spechatch-context`, `spechatch-sync-cursor`) dans `.agents/skills/` (Antigravity) et `.claude/skills/` (lorsque `claude` est activé dans `agents.targets`).

```bash
spechatch skills <add|catalog|list|remove|sync>
```

### `spechatch skills add`

Active un ou plusieurs skills intégrés dans `spechatch.project.yml`.

```bash
spechatch skills add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à activer. |
| `--sync` | Génère et synchronise immédiatement les fichiers nouvellement activés. |
| `--global` | Installe les skills intégrés dans les répertoires globaux utilisateur de vos IDE (sans `spechatch.project.yml` requis). |
| `--ide` `CSV` | Cibles IDE globales pour `--global` : `auto`, `all`, ou liste séparée par des virgules `antigravity,claude,cursor,codex` (défaut : `auto`). |
| `--target-dir` `PATH` | Répertoire de destination explicite pour l'installation globale avec `--global`. |
| `--force` | Écrase les fichiers existants non gérés lors de l'utilisation de `--global`. |
| `--dry-run` | Prévisualise les installations globales planifiées sans écrire de fichiers. |

### `spechatch skills catalog`

Parcourt les skills intégrés disponibles par niveau.

```bash
spechatch skills catalog [--tier {core|methodology|tooling|custom}]
```

| Argument / Option | Description |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtre de niveau optionnel (`core`, `methodology`, `tooling` ou `custom`). |

### `spechatch skills list`

Affiche le statut de synchronisation des skills configurés.

```bash
spechatch skills list
```

### `spechatch skills remove`

Désactive un ou plusieurs skills intégrés dans `spechatch.project.yml`.

```bash
spechatch skills remove <NAME...>
```

| Argument / Option | Description |
| :--- | :--- |
| `NAME` | Nom(s) du ou des skills ou packs de règles à désactiver. |

### `spechatch skills sync`

Génère et synchronise les skills configurés.

```bash
spechatch skills sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argument / Option | Description |
| :--- | :--- |
| `--dry-run` | Affiche les actions prévues sans modifier aucun fichier. |
| `--diff` | Affiche les diffs unifiés sans modifier aucun fichier. |
| `--force` | Écrase les fichiers existants non gérés. |
| `--targets` `TARGETS` | Surcharge optionnelle des cibles IDE séparées par des virgules lorsque `agents.compiler.enabled` vaut `true` (par ex. `cursor,claude`). |

**Exemples :**

```bash
# Afficher le statut de synchronisation des skills SDD configurés.
spechatch skills list

# Afficher les diffs unifiés des mises à jour de skills sans modifier de fichiers.
spechatch skills sync --diff
```

**Fichiers concernés :**

- `.agents/skills/` — Répertoires de skills SDD Antigravity.
- `.claude/skills/` — Répertoires de skills SDD Claude Code (lorsque la cible `claude` est activée).

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch rules`](#spechatch-rules), [`spechatch agents`](#spechatch-agents)

---

## `spechatch status`

Affiche un cockpit matinal local-first pour votre dépôt : version du projet, branche Git, mode d'application, barre d'avancement globale des specs, santé de la feuille de route et du compilateur d'agents, specs actives/ouvertes avec barres de progression des tâches, décisions d'architecture actives et specs livrées récemment. Passez `--board` pour un tableau Kanban à 3 colonnes dans le terminal, `--graph` pour une arborescence d'épiques et de dépendances `depends_on`, `--json` pour une sortie structurée, ou `--remote` pour enrichir avec les réservations actives et régressions de l'Incubator.

```bash
spechatch status [--board] [--graph] [--epic EPIC_ID] [--recent N] [--remote] [--local] [--no-color] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--board` | Affiche un tableau Kanban à 3 colonnes dans le terminal (`OPEN \| IN PROGRESS \| DONE`). |
| `--graph` | Affiche l'arborescence d'épiques et de dépendances `depends_on` avec badges `ready`/`blocked`/`draft`/`deferred`. |
| `--epic` `EPIC_ID` | Filtre la vue sur une seule épique et ses specs enfants. |
| `--recent` `N` | Nombre de specs récemment livrées à afficher (par défaut : `5`). |
| `--remote` | Enrichit l'état avec les réservations actives et les régressions depuis l'Incubator. |
| `--local` | Utilise uniquement l'état Git local, même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--no-color` | Désactive les couleurs ANSI (également désactivées automatiquement hors TTY ou si `NO_COLOR` est défini). |
| `--json` | Exporte le `StatusSnapshot` structuré au format JSON. |

**Exemples :**

```bash
# Afficher le cockpit matinal local-first par défaut.
spechatch status

# Afficher le tableau Kanban à 3 colonnes (OPEN | IN PROGRESS | DONE · RECENT).
spechatch status --board --recent 5

# Afficher l'arborescence d'épiques et de dépendances depends_on.
spechatch status --graph --epic E-0006

# Enrichir le cockpit avec les réservations actives et la santé des tests Incubator.
spechatch status --remote

# Exporter le StatusSnapshot complet en JSON.
spechatch status --json
```

![Cockpit matinal spechatch status --remote](/images/status-cockpit.png)

**Fichiers concernés :**

- `spechatch.project.yml` — Configuration du projet, statuts et paramètres du compilateur.
- `specs/` — Specs détectées, tâches et décisions d'architecture actives.

**Codes de sortie :** `0` État affiché avec succès. · `1` Configuration invalide ou échec de la requête explicite `--remote` vers l'Incubator.

---

## `spechatch step`

Inspecte l'avancement des cases à cocher dans `tasks.md` (tâches terminées par rapport au total) pour un ou plusieurs identifiants de spécifications enchaînés (séparés par des espaces ou des virgules) et envoie optionnellement les compteurs mis à jour vers l'Incubator avec `--remote`.

```bash
spechatch step <SPEC_ID...> [--remote] [--local]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | Un ou plusieurs identifiants de spécification à inspecter/synchroniser (séparés par des espaces ou des virgules). |
| `--remote` | Met à jour les compteurs de tâches dans le registre Incubator. |
| `--local` | Ignore la mise à jour distante même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Exemples :**

```bash
# Afficher l'avancement local de tasks.md pour la spec 000018.
spechatch step 000018

# Rapporter l'avancement de plusieurs identifiants de specs enchaînés en une seule passe.
spechatch step 000018 000019 BUG-0001

# Rapporter l'avancement et envoyer tasks_done/tasks_total vers l'Incubator.
spechatch step 000018 --remote
```

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch claim`](#spechatch-claim)

---

## `spechatch sync`

Réconcilie les spécifications hors ligne `DRAFT-*` avec le serveur Incubator : alloue atomiquement des identifiants séquentiels via des `Idempotency-Key` déterministes, renomme les dossiers/fichiers brouillons, réécrit les `id`/titres du frontmatter et les références croisées (`epic_id` / `depends_on`), met à jour `/roadmap` et synchronise `specs/ROADMAP.md`.

```bash
spechatch sync
```

**Exemples :**

```bash
# Prévisualiser quelles specs locales DRAFT-* seraient réconciliées sans modifier de fichiers.
spechatch sync --dry-run

# Promouvoir toutes les specs hors ligne DRAFT-* vers des ID séquentiels Incubator et synchroniser la feuille de route.
spechatch sync
```

**Codes de sortie :** `0` Commande réussie. · `1` Erreur de configuration, échec de validation ou erreur d'exécution.

**Voir aussi :** [`spechatch new`](#spechatch-new), [`spechatch bootstrap`](#spechatch-bootstrap), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch test`

Valide le frontmatter des spécifications, les artefacts requis, les marqueurs d'ambiguïté Clarify et les chemins de tests liés cassés ; exécute les exécuteurs de tests agnostiques au langage configurés en JUnit XML (`test run`) ; ou ingère des rapports JUnit XML existants (`test ingest`) pour mettre à jour la santé en direct des spécifications (`healthy` / `regressed`) sur l'Incubator.

```bash
spechatch test [spec_id] [--run-linked] [--junit JUNIT] [--commit COMMIT] [--branch BRANCH] [--runner RUNNER] [--remote] [--local] [--timeout SECONDS]
```

| Argument / Option | Description |
| :--- | :--- |
| `spec_id` | Identifiant de spécification optionnel à valider (valide toutes les specs par défaut). |
| `--run-linked` | Exécute également les commandes de tests liées déclarées dans le frontmatter de la spécification. |
| `--junit` `JUNIT` | Chemin ou motif glob de fichier JUnit XML à ingérer (à utiliser avec `spechatch test ingest`). |
| `--commit` `COMMIT` | SHA de commit Git pour l'ingestion JUnit. |
| `--branch` `BRANCH` | Nom de branche Git pour l'ingestion JUnit. |
| `--runner` `RUNNER` | Nom optionnel d'exécuteur de tests configuré à lancer (à utiliser avec `spechatch test run`). |
| `--remote` | Envoie les résultats d'attribution JUnit au serveur Incubator. |
| `--local` | Ignore l'ingestion distante des tests même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--timeout` `SECONDS` | Délai d'expiration HTTP en secondes pour l'ingestion distante des tests (surcharge `SPECHATCH_TIMEOUT` ; défaut : 30). |

**Exemples :**

```bash
# Valider toutes les specs sous paths.specs_dir dans le mode d'application configuré.
spechatch test

# Exécuter les tests.runners configurés, attribuer les résultats JUnit et ingérer la santé vers Neon.
spechatch test run --remote

# Ingérer un rapport JUnit XML CI existant et attribuer les régressions aux specs.
spechatch test ingest --junit report.xml --commit abc1234 --branch main --remote
```

**Codes de sortie :** `0` Toutes les spécifications ont été validées et tous les tests exécutés/ingérés ont réussi. · `1` Échec de validation, échec/régression de test ou erreur d'ingestion Incubator.

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch transition`

Valide et fait transiter le statut de cycle de vie d'une spécification (par ex. `approved`, `in_progress`, `in_review`, `done`), met à jour son frontmatter YAML et son horodatage `updated`, régénère `specs/ROADMAP.md` et synchronise automatiquement avec l'Incubator pour déplacer la carte en temps réel dans le Live Spec Board.

```bash
spechatch transition <SPEC_ID> <STATUS> [--version VERSION] [--force] [--json] [--remote] [--no-remote]
```

| Argument / Option | Description |
| :--- | :--- |
| `SPEC_ID` | ID de la spec à faire transiter (par ex. `000124`, `E-0009`, `BUG-0017`). |
| `STATUS` | Statut cible déclaré dans `spechatch.project.yml` (par ex. `approved`, `in_progress`, `in_review`, `done`). |
| `--version` `VERSION` | Version de release optionnelle (par ex. `0.139.2`) écrite de façon atomique avec le statut. |
| `--force` | Contourne les garde-fous `statuses.transitions` ou `requires_no_ambiguity`. |
| `--json` | Émet une sortie JSON lisible par machine. |
| `--remote` | Met à jour le statut dans le registre Incubator. |
| `--local`, `--no-remote` | Ignore la mise à jour distante même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Exemples :**

```bash
# Fait transiter la spec 000124 vers in_progress, synchronise ROADMAP.md et met à jour l'Incubator.
spechatch transition 000124 in_progress

# Fait transiter localement sans synchronisation distante et émet une sortie JSON.
spechatch transition 000124 approved --no-remote --json

# Contourne les garde-fous configurés statuses.transitions ou requires_no_ambiguity.
spechatch transition 000124 in_progress --force
```

**Codes de sortie :** `0` Commande exécutée avec succès. · `1` Erreur de configuration, de validation ou d'exécution.

**Voir aussi :** [`spechatch clarify`](#spechatch-clarify), [`spechatch step`](#spechatch-step), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch understand`

Rapport déterministe sans LLM expliquant ce qui a réellement été implémenté pour une spec, un epic (avec agrégation automatique des specs enfants), un bugfix ou un hotfix. Combine artefacts de spec, critères d'acceptation BDD, commits et diffs Git, surfaces de code extraites et compteurs de tests liés.

```bash
spechatch understand <spec_id> [--audience {technical|non-technical}] [--format {text|markdown|json}] [--no-git]
```

| Argument / Option | Description |
| :--- | :--- |
| `spec_id` | ID de la spec, epic, bugfix ou hotfix à expliquer (ex. `000090`, `E-0006`, `BUG-0015`). |
| `--audience` `technical`/`non-technical` | Audience cible pour l'explication (par défaut : `technical`). |
| `--format` `text`/`markdown`/`json` | Format de sortie (par défaut : `text`). |
| `--no-git` | Ignore l'inspection de l'historique Git. |

---

## `spechatch verify`

Exécute le portail complet de vérification pre-commit / CI : valide toutes les spécifications, vérifie la dérive de `specs/ROADMAP.md` (sauf avec `--no-roadmap`), lance optionnellement les tests liés (`--run-linked`), et lorsque `--staged` est passé, détecte la dérive spécification-implémentation (modifications de code sur des fichiers appartenant à des spécifications terminées sans révision de spécification).

```bash
spechatch verify [--staged] [--diff BASE] [--spec SPEC_ID] [--strict-scope] [--lint-tests] [--coverage] [--allow-orphan] [--run-linked] [--no-roadmap] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--staged` | Inspecte les fichiers Git indexés à la recherche de dérive spécification-implémentation. |
| `--diff` `BASE` | Inspecte les fichiers modifiés sur HEAD par rapport au merge-base avec BASE (ex. `origin/main`). |
| `--spec` `SPEC_ID` | Évalue le garde-fou scope-creep strictement contre cet identifiant de spec (ex. `000042`). |
| `--strict-scope` | Élève les constats `spec_scope_creep` d'avertissement en erreur. |
| `--lint-tests` | Exécute le linting statique polyglotte anti-fake-green sur les tests liés (Python, JS/TS, Go, Rust, PHP). |
| `--coverage` | Détecte les modifications de fichiers source orphelins/sans spec sur `--staged` ou `--diff` (`000159`). |
| `--allow-orphan` | Supprime les constats `unspecced_code_change` pour les PR chore/Dependabot tout en conservant le rapport de couverture. |
| `--run-linked` | Exécute les commandes de tests liées déclarées dans le frontmatter de la spécification. |
| `--no-roadmap` | Ignore la vérification de dérive de la feuille de route. |
| `--json` | Émet un rapport de vérification JSON lisible par machine. |

**Exemples :**

```bash
# Valider toutes les specs et vérifier que specs/ROADMAP.md est à jour.
spechatch verify

# Exécuter la détection de dérive sur les fichiers Git indexés avec linting anti-fake-green des tests.
spechatch verify --staged --lint-tests

# Vérifier les modifications de la branche par rapport à origin/main et échouer sur spec_scope_creep.
spechatch verify --diff origin/main --strict-scope
```

**Codes de sortie :** `0` Vérification réussie (ou `mode=advisory` a uniquement émis des avertissements). · `1` Un ou plusieurs constats d'erreur en `mode=strict`.

**Voir aussi :** [`spechatch attest`](#spechatch-attest), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch revise`](#spechatch-revise), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch attest`

Génère ou vérifie un manifeste JSON déterministe **Release Truth Bundle** haché en SHA-256 capturant la Single Source of Truth du dépôt (commit/branche Git, SHA-256 de la constitution, dérive de la feuille de route, hachages des décisions `DEC-*`, hachages et compteurs d'AC des specs, résultats de vérification et résumés optionnels JUnit/SARIF).

```bash
spechatch attest [-o PATH] [--junit XML] [--sarif SARIF] [--lint-tests] [--version VER] [--verify BUNDLE_JSON] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `-o`, `--output` `PATH` | Écrit le Truth Bundle JSON dans `PATH` (par défaut : stdout). |
| `--junit` `XML` | Inclut le résumé des tests JUnit XML dans le Truth Bundle (répétable). |
| `--sarif` `SARIF` | Inclut le résumé d'analyse de sécurité SARIF 2.1.0 (répétable). |
| `--lint-tests` | Inclut le linting statique polyglotte anti-fake-green dans la vérification du bundle. |
| `--version` `VER` | Surcharge la version du projet enregistrée dans le Truth Bundle. |
| `--verify` `BUNDLE_JSON` | Vérifie un Truth Bundle existant contre toute altération SHA-256 ou dérive du dépôt. |
| `--json` | Émet une sortie JSON structurée lors de `--verify`. |

**Exemples :**

```bash
# Générer un Truth Bundle JSON déterministe pour le commit courant.
spechatch attest -o truth-bundle.json

# Inclure les résultats JUnit, analyses SARIF et linting anti-fake-green.
spechatch attest -o release-truth.json --junit report.xml --sarif scan.sarif --lint-tests

# Vérifier l'intégrité SHA-256 et l'absence de dérive sur la constitution et les specs.
spechatch attest --verify truth-bundle.json
```

**Codes de sortie :** `0` Truth Bundle généré ou `--verify` réussi sans écart. · `1` Entrée JUnit/SARIF invalide, SHA-256 altéré ou dérive détectée.

**Voir aussi :** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch security`](#spechatch-security), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch version`

Inspecte ou incrémente la version du projet dans tous les manifestes découverts (`pyproject.toml` + `uv.lock`, `package.json` + `package-lock.json`, `Cargo.toml`, `VERSION` et badges de version Shields.io de `README.md`). Prend en charge le Semantic Versioning (`--semver`, par défaut) avec tags de préversion optionnels (`--pre`) ainsi que le Calendar Versioning (`--calver`, `YYYY.MM.MICRO`).

```bash
spechatch version [--file PATH] [--remote] [--local] [--json] <bump|show>
```

| Argument / Option | Description |
| :--- | :--- |
| `--file` `PATH` | Chemin explicite de manifeste à inspecter/mettre à jour (répétable ; surcharge la découverte automatique). |
| `--remote` | Interroge ou alloue atomiquement la version du projet sur le serveur Incubator. |
| `--local` | Force une opération locale uniquement même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Émet une sortie JSON lisible par machine. |

### `spechatch version bump`

Incrémente et synchronise la version dans tous les manifestes du projet (`pyproject.toml`, `package.json`, `Cargo.toml`, `VERSION`, `README.md`).

```bash
spechatch version bump [target] [--semver] [--calver] [--pre LABEL] [--file PATH] [--remote] [--local] [--dry-run] [--no-lock] [--changelog] [--no-changelog] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `target` | Composante SemVer (`patch`, `minor`, `major`) ou version explicite (par ex. `1.2.3`). Par défaut `patch`. |
| `--semver` | Utilise le Semantic Versioning (`X.Y.Z` ; par défaut). |
| `--calver` | Utilise le Calendar Versioning (`YYYY.MM.MICRO`). |
| `--pre` `LABEL` | Crée ou incrémente un tag de préversion SemVer (par ex. `rc`, `alpha`, `beta`). |
| `--file` `PATH` | Chemin explicite de manifeste à mettre à jour (répétable ; surcharge la découverte automatique). |
| `--remote` | Alloue atomiquement la prochaine version monotone sur l'Incubator avant de mettre à jour les manifestes locaux. |
| `--local` | Incrémente uniquement en local même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--dry-run` | Prévisualise l'incrémentation de version et les fichiers concernés sans modifier le disque. |
| `--no-lock` | Ignore le rafraîchissement de `uv.lock` après mise à jour de `pyproject.toml`. |
| `--changelog` | Régénère aussi `paths.changelog_file` à partir des spécifications terminées (surcharge `changelog.auto_sync`). |
| `--no-changelog` | Ignore la régénération automatique de `CHANGELOG.md` même lorsque `changelog.auto_sync` vaut `true`. |
| `--json` | Émet un rapport d'incrémentation JSON lisible par machine. |

### `spechatch version show`

Affiche la version actuelle du projet.

```bash
spechatch version show [--file PATH] [--remote] [--local] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--file` `PATH` | Chemin explicite de manifeste à inspecter (répétable). |
| `--remote` | Récupère également la version suivie par l'Incubator et signale toute dérive locale. |
| `--local` | Ignore la consultation de l'Incubator même lorsque `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Émet une sortie JSON lisible par machine. |

**Exemples :**

```bash
# Afficher la version actuelle du projet détectée depuis les manifestes.
spechatch version show

# Incrémenter la version SemVer mineure dans tous les manifestes détectés et rafraîchir uv.lock.
spechatch version bump minor

# Prévisualiser une incrémentation SemVer release-candidate sans écrire de fichiers.
spechatch version bump patch --pre rc --dry-run

# Incrémenter en utilisant le Calendar Versioning (YYYY.MM.MICRO).
spechatch version bump --calver
```

**Fichiers concernés :**

- `pyproject.toml / uv.lock` — Version du paquet Python et lockfile.
- `package.json / package-lock.json` — Version du paquet Node/TypeScript.
- `Cargo.toml` — Version de la crate Rust.
- `VERSION / README.md` — Fichier texte de version et badge Shields.io.

**Codes de sortie :** `0` Version inspectée ou incrémentée avec succès. · `1` Aucun manifeste pris en charge trouvé, cible de version invalide ou erreur fichier.

**Voir aussi :** [`spechatch changelog`](#spechatch-changelog), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch webhook`

Gère les webhooks actionnables par projet sur le serveur Incubator : enregistre des points de terminaison avec filtres d'événements et préréglages de format de charge utile (`json`, `slack`, `discord`, `teams`), liste les webhooks, bascule l'état actif, envoie un test signé `webhook.ping`, inspecte les journaux de livraison récents ou supprime des webhooks.

```bash
spechatch webhook <add|delete|deliveries|list|test|toggle|update>
```

### `spechatch webhook add`

Enregistre un nouveau webhook projet.

```bash
spechatch webhook add <url> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--secret SECRET] [--project PROJECT]
```

| Argument / Option | Description |
| :--- | :--- |
| `url` | URL HTTP(S) cible du webhook. |
| `--events` `EVENTS` | Filtre d'événements séparés par des virgules (par ex. `spec.regressed,spec.approved` ; vide = tous). |
| `--format` `json`/`slack`/`discord`/`teams` | Préréglage de format de charge utile (défaut : `json`). |
| `--template` `PATH` | Fichier local optionnel de modèle de charge utile JSON ou texte/Markdown (variables `{{token}}`). |
| `--secret` `SECRET` | Secret de signature HMAC-SHA256 optionnel. |
| `--project` `PROJECT` | Surcharge le slug du projet. |

### `spechatch webhook delete`

Supprime un webhook enregistré.

```bash
spechatch webhook delete <webhook_id> [--project PROJECT]
```

| Argument / Option | Description |
| :--- | :--- |
| `webhook_id` | Identifiant du webhook (par ex. `whk_...`). |
| `--project` `PROJECT` | Surcharge le slug du projet. |

### `spechatch webhook deliveries`

Liste les journaux de livraison récents du webhook.

```bash
spechatch webhook deliveries <webhook_id> [--limit LIMIT] [--project PROJECT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `webhook_id` | Identifiant du webhook (par ex. `whk_...`). |
| `--limit` `LIMIT` | Nombre maximal de livraisons à afficher (`1-50`). |
| `--project` `PROJECT` | Surcharge le slug du projet. |
| `--json` | Émet une sortie JSON. |

### `spechatch webhook list`

Liste les webhooks enregistrés pour le projet.

```bash
spechatch webhook list [--project PROJECT] [--json]
```

| Argument / Option | Description |
| :--- | :--- |
| `--project` `PROJECT` | Surcharge le slug du projet. |
| `--json` | Émet une sortie JSON. |

### `spechatch webhook test`

Envoie une livraison de test signée `webhook.ping`.

```bash
spechatch webhook test <webhook_id> [--project PROJECT]
```

| Argument / Option | Description |
| :--- | :--- |
| `webhook_id` | Identifiant du webhook (par ex. `whk_...`). |
| `--project` `PROJECT` | Surcharge le slug du projet. |

### `spechatch webhook toggle`

Active ou désactive un webhook.

```bash
spechatch webhook toggle <webhook_id> [--enable] [--disable] [--project PROJECT]
```

| Argument / Option | Description |
| :--- | :--- |
| `webhook_id` | Identifiant du webhook (par ex. `whk_...`). |
| `--enable` | Active le webhook. |
| `--disable` | Désactive le webhook. |
| `--project` `PROJECT` | Surcharge le slug du projet. |

### `spechatch webhook update`

Met à jour les événements, le format ou le modèle de charge utile personnalisé d'un webhook.

```bash
spechatch webhook update <webhook_id> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--clear-template] [--project PROJECT]
```

| Argument / Option | Description |
| :--- | :--- |
| `webhook_id` | Identifiant du webhook (par ex. `whk_...`). |
| `--events` `EVENTS` | Filtre d'événements séparés par des virgules (une chaîne vide réinitialise le filtre à tous les événements). |
| `--format` `json`/`slack`/`discord`/`teams` | Change le préréglage de format de charge utile. |
| `--template` `PATH` | Envoie un fichier local de modèle de charge utile JSON ou texte/Markdown. |
| `--clear-template` | Supprime le modèle personnalisé et revient au préréglage de format intégré. |
| `--project` `PROJECT` | Surcharge le slug du projet. |

**Exemples :**

```bash
# Enregistrer un webhook Slack pour les alertes de régression et d'approbation.
spechatch webhook add https://hooks.slack.com/services/... --events spec.regressed,spec.approved --format slack

# Envoyer une livraison de test signée webhook.ping et afficher le statut HTTP et la latence.
spechatch webhook test whk_0123456789abcdef

# Inspecter les tentatives de livraison les plus récentes persistées dans la base Incubator.
spechatch webhook deliveries whk_0123456789abcdef
```

**Codes de sortie :** `0` Opération webhook réussie. · `1` Incubator injoignable, échec d'authentification ou webhook introuvable.

**Voir aussi :** [`spechatch serve`](#spechatch-serve), [`spechatch test`](#spechatch-test), [`spechatch approve`](#spechatch-approve), [`spechatch claim`](#spechatch-claim)
