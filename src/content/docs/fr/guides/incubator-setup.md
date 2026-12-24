---
title: "Configuration du serveur Incubator"
description: "Déployez l'Incubator FastAPI multi-projets avec PostgreSQL/Neon, MySQL/MariaDB, SQLite ou Docker et initialisez le RBAC."
---
L'**Incubator** est un serveur optionnel sans état basé sur FastAPI + SQLModel + Alembic qui coordonne plusieurs développeurs, dépôts et agents IA autour d'une base de données faisant autorité (**Neon PostgreSQL**, **MySQL 8+ / MariaDB 10.6+** ou **SQLite**).

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

---

## 1. Choisir et configurer votre base de données (serveur / opérateur uniquement)

> **Note de sécurité — Secret réservé au serveur et à l'opérateur superuser :** `SPECHATCH_DATABASE_URL` est un **secret côté serveur** du service Incubator lui-même (configuré dans le gestionnaire de secrets de votre plateforme d'hébergement ou l'environnement d'exécution du conteneur). Seul l'**opérateur Incubator / superuser** a besoin d'un accès local temporaire à `SPECHATCH_DATABASE_URL` lors de l'initialisation unique directe en base (`spechatch admin init`) ou des commandes de récupération d'urgence (`spechatch admin ...`). **Les développeurs standards et les agents IA ne doivent JAMAIS définir `SPECHATCH_DATABASE_URL`** — ils stockent uniquement `SPECHATCH_URL` et leur clé personnelle `SPECHATCH_API_KEY` (`shk_*`) et communiquent avec l'Incubator strictement via HTTPS.

`spechatch` normalise automatiquement les URL de base de données (`postgres://` / `postgresql://` → `postgresql+psycopg://` ; `mysql://` / `mariadb://` → `mysql+pymysql://` avec l'extra `[mysql]`) et préfixe chaque table avec `SPECHATCH_TABLE_PREFIX` (`spechatch_` par défaut).

```bash
# Sur le serveur Incubator (ou la machine de l'opérateur uniquement pour le `spechatch admin init` initial) :
# À stocker dans le gestionnaire de secrets serveur, ou localement dans ~/.config/spechatch/.env (permissions 0600)
spechatch secret put DATABASE_URL --shared

# Vérifier la connectivité DB (et réveiller les instances Neon en scale-to-zero)
spechatch ping --db
```

Au premier démarrage, Alembic exécute automatiquement toutes les migrations intégrées (`0001`–`0008`), créant les 15 tables `spechatch_*` :

![Les 15 tables spechatch_* créées automatiquement dans Neon PostgreSQL](/images/incubator-db-tables.png)

---

## 2. Initialiser votre premier superuser (mode production / authentifié)

Pour les déploiements d'équipe partagés, activez toujours l'authentification (`SPECHATCH_AUTH_ENABLED=true`). Exécutez la commande d'initialisation unique directe en base pour créer le `superuser` initial et générer votre première clé API humaine `shk_*` :

```bash
spechatch admin init --username admin --full-name "Platform Admin"
```

Stockez localement la clé `shk_*` affichée une seule fois ainsi que l'URL du serveur :

```bash
spechatch secret put URL https://incubator.example.com --shared
spechatch secret put API_KEY --shared
```

> **Récupération d'urgence (break-glass) :** Si un superuser perd sa clé ou quitte l'équipe, les opérateurs ayant un accès direct à la base peuvent exécuter `spechatch admin reset-password <user> --rotate-key` ou `spechatch admin transfer-superuser --from <old> --to <new>`.

---

## 3. Lancer le serveur (processus local ou Docker)

### Option A — Processus local (`spechatch serve`)

```bash
# Serveur local authentifié (127.0.0.1:8787 ; SPECHATCH_AUTH_ENABLED=true par défaut)
spechatch serve

# Exposition en production (authentification activée par défaut)
spechatch serve --host 0.0.0.0 --port 8787

# Mode ouvert local individuel optionnel (désactivation explicite, développement local uniquement)
spechatch serve --allow-insecure-open-mode
```

### Option B — Conteneur Docker sans état (`spechatch incubator init`)

Dans n'importe quel répertoire ou dépôt de déploiement, générez un `Dockerfile` basé sur PyPI prêt à être construit (utilisateur non-root `USER spechatch`, pilotes `[incubator,mysql]`, `HEALTHCHECK` sur `/api/spechatch/v1/health`) ainsi qu'un `.dockerignore` :

```bash
spechatch incubator init

# Construire localement
docker build --load -t spechatch-incubator .

# Exécuter avec votre ~/.config/spechatch/.env stocké (ou des options -e explicites)
docker run --rm -p 8787:8787 \
  --env-file ~/.config/spechatch/.env \
  -e SPECHATCH_AUTH_ENABLED=true \
  spechatch-incubator
```

Vérifiez le serveur en cours d'exécution :

```bash
spechatch healthcheck
```

---

## 4. Gérer les projets, utilisateurs, rôles et clés API depuis la CLI

Tout peut être administré directement via `spechatch incubator` (toutes les sous-commandes prennent en charge `--json` et acceptent soit un identifiant `usr_*`, soit un nom d'utilisateur) :

```bash
# 1. Créer un projet (superuser uniquement)
spechatch incubator project create my-app --name "My App" --description "Core platform"

# 2. Créer un compte coéquipier (superuser uniquement ; demande le mot de passe de façon sécurisée)
spechatch incubator user create alice --full-name "Alice Dev" --role member

# 3. Attribuer un rôle projet (owner | maintainer | developer | viewer)
spechatch incubator member add my-app alice --role developer

# 4. Générer une clé API personnelle (actor_type: human | agent | ci)
spechatch incubator key create alice --name alice-laptop --actor-type human
spechatch incubator key create alice --name alice-agent --actor-type agent
```

Sur son poste de travail, Alice configure **uniquement** l'URL de l'Incubator et sa clé API personnelle (jamais `DATABASE_URL`) :

```bash
spechatch secret put URL https://incubator.example.com
spechatch secret put API_KEY   # coller shk_... lorsque demandé
```

### Administration au quotidien (Day-2)

```bash
# Lister et inspecter
spechatch incubator user list
spechatch incubator project list
spechatch incubator project show my-app
spechatch incubator member list my-app
spechatch incubator key list alice

# Mettre à jour, désactiver ou réactiver des utilisateurs et projets (le dernier superuser actif est protégé avec 409)
spechatch incubator user update alice --role superuser
spechatch incubator user deactivate bob
spechatch incubator project deactivate legacy-app
spechatch incubator project activate legacy-app

# Révoquer une clé compromise ou inspecter la piste d'audit immuable
spechatch incubator key revoke key_01abc...
spechatch incubator audit --limit 50
```

### Référence rapide RBAC

| Action | Rôles autorisés |
| :--- | :--- |
| Créer / lister / mettre à jour / désactiver des utilisateurs, consulter `/audit` | `superuser` uniquement |
| Créer des projets | `superuser` uniquement |
| Mettre à jour / désactiver / réactiver un projet, modifier les paramètres du projet | `owner` du projet ou `superuser` |
| Ajouter / retirer des membres du projet, initialiser (bootstrap) un projet, gérer les webhooks | `maintainer+` du projet ou `superuser` |
| Allouer des ID, mettre à jour la feuille de route, réclamer/réviser des specs, ingérer des tests, incrémenter la version | `developer+` du projet ou `superuser` |
| Approuver les jalons humains (`spechatch approve`) | `maintainer+` du projet **avec une clé `actor_type=human`** |
| Lire la feuille de route, le contexte, les epics, la santé, la version | `viewer+` du projet ou `superuser` |

---

## 5. Initialiser les spécifications existantes et synchroniser la santé des tests

À l'intérieur de votre dépôt (avec `spechatch.project.yml` configuré) :

```bash
# Initialiser les compteurs monotones (plus grand + 1) et importer les specs existantes dans le registre
spechatch bootstrap

# Exécuter les exécuteurs de tests configurés et ingérer la santé par spec dans l'Incubator
spechatch test run --remote

# Incrémenter atomiquement la version du projet sur l'Incubator + manifestes locaux
spechatch version bump minor --remote
```

Les champs `status`, `version`, `owner`, `content_hash` et `health` (`healthy` / `regressed`) de chaque spécification sont suivis en direct dans `spechatch_spec_ledger` :

![Lignes spechatch_spec_ledger en direct dans Neon PostgreSQL](/images/incubator-spec-ledger.png)

Et l'exécution de `spechatch test run --remote` attribue directement les résultats JUnit à chaque spécification tout en diffusant des mises à jour `200 OK` vers l'Incubator :

![Terminal divisé montrant spechatch test run --remote aux côtés des journaux FastAPI Incubator en direct](/images/incubator-test-ingest.png)

---

## 6. Référence de l'API HTTP et SSE de l'Incubator

Tous les endpoints se trouvent sous `/api/spechatch/v1` (interface Swagger UI interactive disponible sur `/docs`).

| Groupe | Méthode et chemin | Rôle min. | Objectif |
| :--- | :--- | :--- | :--- |
| **Santé** | `GET /health` | Public | Vérification en direct `SELECT 1` de la BD (`200 ok` / `503 degraded`), `db_latency_ms`, `auth_enabled` et `version`. |
| **Auth & utilisateurs** | `GET /auth/me` | Authentifié | Inspecte le principal actif, les scopes et les appartenances. |
| | `POST /users`, `GET /users`, `PATCH /users/{id}` | `superuser` | Crée, liste, met à jour ou désactive des utilisateurs (hachage Argon2id ; empêche de rétrograder/désactiver le dernier superuser actif). |
| | `POST /users/{id}/api-keys`, `GET /users/{id}/api-keys`, `DELETE /api-keys/{id}` | `superuser` / soi-même | Émet (en clair une seule fois), liste et révoque des clés API `shk_*`. |
| | `GET /audit` | `superuser` | Interroge le journal immuable `auth_audit_events`. |
| **Projets** | `POST /projects`, `GET /projects`, `GET /projects/{slug}`, `PATCH /projects/{slug}` | `superuser` / `viewer+` / `owner` | Crée, liste, inspecte, met à jour ou archive/réactive des projets. |
| | `POST /projects/{slug}/members`, `GET /projects/{slug}/members`, `DELETE /projects/{slug}/members/{user_id}` | `maintainer+` | Gère les membres et les rôles du projet. |
| | `GET /projects/{slug}/settings`, `PATCH /projects/{slug}/settings` | `viewer+` / `owner` | Lit ou met à jour les paramètres de gouvernance faisant autorité en BD (mode d'application, approbations humaines, plafonds TTL de bail, hash de constitution). |
| | `GET /projects/{slug}/version`, `POST /projects/{slug}/version/bump` | `viewer+` / `developer+` | Lit ou incrémente atomiquement la version monotone SemVer/CalVer du projet (`FOR UPDATE`, `Idempotency-Key`, déclenche les webhooks `version.bumped`). |
| **Registre (Ledger)** | `POST /projects/{slug}/ids` | `developer+` | Allocation atomique d'identifiants monotones (requiert l'en-tête `Idempotency-Key`). |
| | `POST /projects/{slug}/roadmap`, `POST /projects/{slug}/roadmap/bulk`, `GET /projects/{slug}/roadmap` | `developer+` / `viewer+` | Effectue un upsert (individuel ou en lot avec détection de cycles DAG) ou liste les lignes de la feuille de route en direct (y compris `closed_reason`). |
| | `POST /projects/{slug}/specs/{id}/tests` | `developer+` | Enregistre une exécution de tests de spécification liée à `content_hash`. |
| | `POST /projects/{slug}/specs/{id}/abandon` | `developer+` | Marque une spécification comme `abandoned` sans jamais réutiliser son identifiant. |
| | `POST /projects/{slug}/bootstrap` | `maintainer+` | Initialise de façon idempotente les compteurs et les lignes du registre depuis un dépôt existant. |
| **Coordination** | `POST /projects/{slug}/specs/{id}/approvals`, `GET .../approvals` | `maintainer+` (`human`) / `viewer+` | Enregistre/liste les approbations humaines aux jalons liées à `content_hash` et `constitution_hash`. |
| | `POST /projects/{slug}/specs/{id}/revise`, `GET .../revisions` | `developer+` / `viewer+` | Incrémente `rev`, enregistre le Change Delta et rouvre une spécification `done`. |
| | `POST /projects/{slug}/specs/{id}/claim`, `DELETE .../claim` | `developer+` | Acquiert/renouvelle (`409` en cas de bail étranger actif) ou libère un bail TTL souple. |
| | `GET /projects/{slug}/epics/{id}`, `GET .../epics/{id}/next` | `viewer+` | Avancement dynamique d'epic et file des sous-spécifications débloquées sans bail. |
| | `GET /projects/{slug}/context?spec_id=...` | `viewer+` | Contexte d'orientation pour agents (spécifications actives, baux, spécifications en régression, décisions actives, dépendances epic/amont). |
| | `GET /projects/{slug}/events` | `viewer+` | Server-Sent Events typés (`text/event-stream`; accepte une clé API Bearer ou le cookie de session de la board). |
| **Live Spec Board** | `POST /projects/{slug}/board/session`, `GET /ui/projects/{slug}/board/redeem`, `GET /ui/projects/{slug}/board`, `GET /projects/{slug}/board/data`, `POST /projects/{slug}/board/logout` | `viewer+` / Cookie | Tableau Kanban et Graphe de Dépendances interactifs lancés depuis la CLI (`spechatch board`) avec tickets à usage unique `30s`, cookies `HttpOnly` scopés au projet, CSP stricte sans `unsafe-inline` et mises à jour SSE en direct. |
| **CI & Webhooks** | `POST /projects/{slug}/tests/ingest` | `developer+` | Ingère les résultats JUnit attribués, met à jour `health` en direct et émet `spec.regressed` / `spec.recovered` (avec synthèse par lot optionnelle). |
| | `POST /projects/{slug}/webhooks`, `GET .../webhooks`, `PATCH .../webhooks/{id}`, `POST .../webhooks/{id}/test`, `GET .../webhooks/{id}/deliveries`, `DELETE .../webhooks/{id}` | `maintainer+` / `viewer+` | Enregistre (`json`/`slack`/`discord`/`teams`), liste (masqués), active/désactive, teste par ping, inspecte les journaux de livraison et supprime les webhooks filtrés signés HMAC-SHA256. |

---

## 7. Live Spec Board & Graphe de Dépendances interactif (`spechatch board`)

Lancez le Spec Board en temps réel directement depuis votre terminal — authentifié par un ticket à usage unique de `30s` échangé contre un cookie `HttpOnly` scopé au projet (ou `--local` pour un aperçu hors ligne sur `127.0.0.1` avec rafraîchissement automatique par empreinte de fichiers) :

```bash
# Ouvrir le Live Spec Board connecté à votre Incubator (mises à jour SSE en temps réel)
spechatch board

# Ouvrir directement dans la vue interactive Graphe de Dépendances
spechatch board --view graph

# Exécuter hors ligne sur vos specs/ locales sur 127.0.0.1 avec rafraîchissement automatique
spechatch board --local
```

- **Tableau Kanban & Inspecteur latéral :** Suivez vos spécifications à travers les colonnes de workflow avec colonnes `Done`, `Deferred` et `Wont Fix` repliables, tri `ID ↓` / `ID ↑` sur `Done`, KPIs en direct et tiroir de détail affichant l'avancement des tâches, la santé des tests, le propriétaire, les baux et les dépendances cliquables :

![Live Spec Board affichant les colonnes de workflow, la colonne Done dépliée et le tiroir Spec Inspector](/images/live-spec-board-drawer.png)

- **Colonnes compactes repliables :** Gardez les colonnes actives au premier plan en repliant `Done`, `Deferred` et `Wont Fix` en bandes verticales avec compteur (un clic pour déplier) :

![Live Spec Board avec la colonne Done repliée en bande verticale](/images/live-spec-board-collapsed.png)

- **Graphe de Dépendances interactif et mise en évidence du lignage :** Déplacez, zoomez et survolez n'importe quel epic ou spec pour mettre en évidence toute sa chaîne de dépendances :

![Graphe de Dépendances interactif mettant en évidence le lignage de l'epic E-0004](/images/live-spec-graph-lineage.png)

- **Filtrage ciblé par Epic et Type :** Filtrez le tableau ou le graphe par recherche, identifiant d'epic, type de spec, régressions ou baux actifs :

![Graphe de Dépendances filtré sur l'epic E-0005 montrant son DAG de specs enfants](/images/live-spec-graph-epic.png)

---

## Étapes suivantes

- **[Webhooks & Notifications](/fr/guides/webhooks-and-notifications/)** — Recevez des cartes enrichies Slack, Discord ou Microsoft Teams dès qu'une spécification change d'état, régresse ou change de version.
- **[Agents IA & MCP natif](/fr/guides/ai-agents-and-mcp/)** — Activez `SPECHATCH_INCUBATOR_AUTO_SYNC=true` pour que les agents IA se synchronisent en toute transparence avec votre Incubator.
