---
title: "Guide de déploiement cloud"
description: "Guide étape par étape pour déployer le conteneur Incubator sans état sur Google Cloud Run + Neon (avec Secret Manager et scale-to-zero), plus des recettes Cloudflare Containers et Fly.io."
---
Ce guide vous accompagne étape par étape dans le déploiement du conteneur **FastAPI + SQLModel Incubator** sans état de `spechatch` sur des plateformes cloud managées adossées à **Neon PostgreSQL** (ou MySQL/MariaDB), afin que votre équipe et vos agents IA n'aient jamais à exécuter `spechatch serve` localement.


---

## Vue d'ensemble de l'architecture

Parce que l'Incubator est **100 % sans état** (toutes les lignes du registre, les compteurs d'ID atomiques, les baux, les approbations, les exécutions de tests, les webhooks et les packs d'agents d'organisation résident dans votre base de données managée), il s'exécute proprement sur des plateformes de conteneurs serverless capables de passer à zéro :

<pre class="mermaid">
flowchart LR
    DEV["CLI Développeur &amp; MCP IDE\n(SPECHATCH_URL + clé API shk_*)"] --&gt;|"HTTPS + Bearer shk_*"| CR["Conteneur managé\n(Cloud Run / Cloudflare / Fly.io)\nspechatch serve --host 0.0.0.0 --port 8787\nSPECHATCH_AUTH_ENABLED=true"]
    CI["GitHub Actions / GitLab CI\n(clé API ci)"] --&gt;|"HTTPS + Bearer shk_*"| CR
    SM["Secret Manager\n(SPECHATCH_DATABASE_URL)"] -.-&gt;|"Injection de secret au runtime"| CR
    CR --&gt;|"TLS / psycopg"| DB["Neon PostgreSQL\n(ou MySQL / MariaDB)"]
</pre>

**Frontière de sécurité :**
- Seuls le **runtime du conteneur** (via Secret Manager) et l'**opérateur superuser** (lors du `spechatch admin init` unique) détiennent `SPECHATCH_DATABASE_URL`.
- Les développeurs standards, les agents IA et les pipelines CI stockent uniquement `SPECHATCH_URL` et leur clé API personnelle `shk_*` à portée limitée.

---

## Prérequis (initialisation unique de la base de données)

Avant de déployer le conteneur, assurez-vous de disposer de :

1. Une URL de base de données managée — par exemple une chaîne de connexion **Neon PostgreSQL** gratuite (`postgresql://USER:PASS@HOST/DB?sslmode=require`).
2. Un `superuser` initial et une clé API humaine `shk_*` initialisés une fois depuis votre terminal opérateur (ignorez cette étape si déjà fait) :

```bash
# Machine de l'opérateur uniquement — exécute les migrations Alembic et crée le superuser initial
SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require" \
  spechatch admin init --username admin --full-name "Platform Admin"

# Stockez localement votre clé API shk_* personnelle affichée une seule fois (chmod 0600)
spechatch secret put API_KEY --shared
```

---

## Recette principale : Google Cloud Run + Neon PostgreSQL

**Pourquoi Cloud Run :** Véritable scale-to-zero (le niveau gratuit couvre aisément le trafic Incubator personnel et des petites équipes), HTTPS automatique + domaines personnalisés, intégration Google Secret Manager et déploiement direct de `Dockerfile` via Cloud Build (`--source .`) sans push Docker local requis.

### Étape 1 — Installer et configurer `gcloud`

```bash
# macOS (Homebrew) ; voir https://cloud.google.com/sdk/docs/install pour Linux/Windows
brew install --cask google-cloud-sdk

# Se connecter à Google Cloud
gcloud auth login

# Créer un projet (les ID de projet GCP autorisent lettres minuscules, chiffres et tirets — pas de points)
gcloud projects create spechatch-incubator --name="SpecHatch Incubator"
gcloud config set project spechatch-incubator
```

### Étape 2 — Associer un compte de facturation et activer les API requises

Cloud Run nécessite un compte de facturation lié au projet même lorsque votre consommation reste dans le niveau gratuit :

```bash
# 1. Lister les comptes de facturation disponibles
gcloud billing accounts list

# 2. Lier votre compte de facturation (remplacez par votre ACCOUNT_ID)
gcloud billing projects link "$(gcloud config get-value project)" \
  --billing-account=<YOUR_BILLING_ACCOUNT_ID>

# 3. Activer les API Cloud Run, Cloud Build, Secret Manager et Artifact Registry
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### Étape 3 — Générer le `Dockerfile` de production

Dans un dossier de déploiement dédié, générez le `Dockerfile` non-root basé sur PyPI et le `.dockerignore` de `spechatch` :

```bash
mkdir -p ~/spechatch-incubator-deploy && cd ~/spechatch-incubator-deploy

# Utilise la dernière version PyPI (ou passez --version 0.63.0 pour épingler explicitement)
spechatch incubator init
```

Cela crée :
- `Dockerfile` — utilisateur non-root `USER spechatch`, `python:3.11-slim`, `spechatch[incubator,mysql]`, `HEALTHCHECK` sur `/api/spechatch/v1/health`, en écoute sur `0.0.0.0:8787`.
- `.dockerignore` — exclut `.env`, `.git`, `.spechatch` et les fichiers SQLite locaux.

### Étape 4 — Stocker `SPECHATCH_DATABASE_URL` dans Google Secret Manager

```bash
# Créer le secret depuis stdin (évite d'exposer les identifiants dans l'historique du shell)
printf '%s' 'postgresql://USER:PASS@HOST/DB?sslmode=require' | \
  gcloud secrets create spechatch-database-url --data-file=-

# Accorder au compte de service Compute par défaut de Cloud Run l'accès en lecture au secret
PROJECT_NUMBER=$(gcloud projects describe "$(gcloud config get-value project)" --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding spechatch-database-url \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

> **Alternative rapide pour un test :** Pour un test éphémère, vous pouvez ignorer Secret Manager et passer `--set-env-vars "SPECHATCH_AUTH_ENABLED=true,SPECHATCH_DATABASE_URL=postgresql://..."` directement à `gcloud run deploy`. Utilisez toujours Secret Manager pour les déploiements partagés ou durables.

### Étape 5 — Déployer sur Cloud Run

Choisissez une région proche de votre base de données Neon (par exemple `europe-west1` pour Neon UE ou `us-central1` pour Neon US) afin de minimiser la latence aller-retour vers la base :

```bash
gcloud run deploy spechatch-incubator \
  --source . \
  --region europe-west1 \
  --port 8787 \
  --memory 512Mi \
  --min-instances 0 \
  --max-instances 3 \
  --concurrency 40 \
  --cpu-boost \
  --allow-unauthenticated \
  --set-env-vars "SPECHATCH_AUTH_ENABLED=true" \
  --set-secrets "SPECHATCH_DATABASE_URL=spechatch-database-url:latest"
```

**Pourquoi ces options :**
- `--port 8787` — correspond à `CMD ["spechatch", "serve", "--host", "0.0.0.0", "--port", "8787"]` dans le `Dockerfile` généré.
- `--min-instances 0 --max-instances 3` — passe à zéro en cas d'inactivité et plafonne les pics de dépenses.
- `--cpu-boost` — Startup CPU Boost gratuit réduisant le temps de démarrage à froid FastAPI + Alembic.
- `--allow-unauthenticated` — laisse passer les requêtes HTTPS à la périphérie de Cloud Run afin que **l'authentification Bearer `shk_*` + RBAC propre à SpecHatch** (`SPECHATCH_AUTH_ENABLED=true`) authentifie proprement chaque appel API depuis la CLI, MCP et la CI.

![Déploiement de spechatch-incubator sur Google Cloud Run et vérification avec spechatch healthcheck](/images/cloud-run-deploy-healthcheck.png)

### Étape 6 — Vérifier et basculer durablement votre CLI + serveur MCP

Testez l'URL HTTPS `Service URL` en ligne affichée par `gcloud run deploy` :

```bash
# 1. Vérifier la santé HTTP + Neon DB et le mode d'authentification
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch healthcheck

# 2. Vérifier l'accès API authentifié avec votre clé shk_* enregistrée
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch incubator project list

# 3. Enregistrer l'URL Cloud Run de manière permanente (partagée entre tous vos dépôts et serveurs MCP IDE)
spechatch secret put URL https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app --shared

# 4. Confirmer le healthcheck JSON sur l'URL enregistrée
spechatch ping --json
```

![Sortie JSON en direct du healthcheck depuis l'Incubator Cloud Run via spechatch ping --json](/images/cloud-run-ping-json.png)

> **Plus besoin de `spechatch serve` en local :** Une fois `URL` pointant vers Cloud Run, vous pouvez arrêter d'exécuter `spechatch serve` localement. Chaque commande CLI `spechatch` et chaque serveur MCP d'IDE communique automatiquement avec votre point de terminaison HTTPS Cloud Run.

### Étape 7 — Optionnel : Domaine personnalisé (par ex. `incubator.yourdomain.com`)

Associez un sous-domaine convivial directement dans Cloud Run (ou faites pointer un CNAME Cloudflare vers votre mappage Cloud Run) :

```bash
gcloud beta run domain-mappings create \
  --service spechatch-incubator \
  --domain incubator.yourdomain.com \
  --region europe-west1
```

Configurez l'enregistrement DNS affiché (`CNAME` ou `A`/`AAAA`) chez votre fournisseur DNS, attendez le provisionnement du certificat TLS managé, puis mettez à jour avec `spechatch secret put URL https://incubator.yourdomain.com --shared`.

---

## Recettes cloud alternatives

### Option B — Cloudflare Containers + Workers

Si votre domaine et votre DNS résident déjà sur Cloudflare (nécessite le forfait **Workers Paid**), encapsulez le même `Dockerfile` généré par `spechatch incubator init` dans un léger Worker `@cloudflare/containers` :

1. Générez le `Dockerfile` (`spechatch incubator init`) et initialisez un projet Wrangler :
   ```bash
   npm install @cloudflare/containers
   ```
2. Ajoutez `wrangler.jsonc` :
   ```jsonc
   {
     "name": "spechatch-incubator",
     "main": "src/index.ts",
     "compatibility_date": "2026-01-01",
     "containers": [
       {
         "class_name": "IncubatorContainer",
         "image": "./Dockerfile",
         "max_instances": 3
       }
     ],
     "durable_objects": {
       "bindings": [
         { "name": "INCUBATOR", "class_name": "IncubatorContainer" }
       ]
     },
     "migrations": [
       { "tag": "v1", "new_sqlite_classes": ["IncubatorContainer"] }
     ]
   }
   ```
3. Ajoutez `src/index.ts` :
   ```ts
   import { Container, getContainer } from "@cloudflare/containers";

   export class IncubatorContainer extends Container {
     defaultPort = 8787;
     sleepAfter = "10m";
     envVars = { SPECHATCH_AUTH_ENABLED: "true" };
   }

   export default {
     async fetch(request: Request, env: Env): Promise<Response> {
       const container = getContainer(env.INCUBATOR, "primary");
       return container.fetch(request);
     },
   };
   ```
4. Stockez `SPECHATCH_DATABASE_URL` comme secret Wrangler (`npx wrangler secret put SPECHATCH_DATABASE_URL`), transmettez-le dans `envVars`, puis déployez avec `npx wrangler deploy`.

### Option C — Fly.io (Machines Auto-Stop / Auto-Start)

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Générer fly.toml (sélectionnez le port 8787, machines auto-stop, région correspondant à Neon)
fly launch --no-deploy --internal-port 8787

# Définir les secrets au runtime
fly secrets set \
  SPECHATCH_AUTH_ENABLED=true \
  SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"

# Déployer
fly deploy
```

### Option D — Dockhold (Postgres managé)

> Recette maintenue par la communauté. Dernier test effectué le 2026-12-13 avec `spechatch` 0.72.5.

Utilise la base Postgres managée de Dockhold, sans aucune base de données externe nécessaire. Cette base étant privée à l'application, le superutilisateur est créé au premier démarrage via les variables de bootstrap headless au lieu de [`spechatch admin init`](/fr/guides/cli-reference/#spechatch-admin-init).

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Dockhold définit PORT au runtime : écoutez sur ce port plutôt que le port fixe 8787
sed -i.bak 's|^CMD \["spechatch", "serve".*|CMD exec spechatch serve --host 0.0.0.0 --port ${PORT:-8787}|' Dockerfile && rm Dockerfile.bak

# Déployer le dossier avec une base Postgres managée (injectée dans DATABASE_URL)
npx dockhold login
npx dockhold deploy --name spechatch-incubator --db

# Générer la première clé API shk_* du superutilisateur
python3 -c "import secrets; print('shk_' + secrets.token_urlsafe(32))"
```

Ouvrez ensuite la page **Variables** de l'application dans le [tableau de bord Dockhold](https://app.dockhold.eu), ajoutez ces valeurs et cliquez sur **Save & restart** :

| Nom | Type | Valeur |
| :--- | :--- | :--- |
| `SPECHATCH_DATABASE_URL` | variable | `$(DATABASE_URL)` (référence l'URL injectée de la base managée sans jamais copier la chaîne de connexion) |
| `SPECHATCH_AUTH_ENABLED` | variable | `true` |
| `SPECHATCH_ADMIN_USERNAME` | secret | `admin` |
| `SPECHATCH_ADMIN_PASSWORD` | secret | un mot de passe robuste |
| `SPECHATCH_BOOTSTRAP_API_KEY` | secret | la clé `shk_*` générée ci-dessus |

Vous préférez utiliser une base Neon existante ? Omettez `--db` et ajoutez `SPECHATCH_DATABASE_URL` comme secret avec l'URL Neon.

Vérifiez et enregistrez l'URL comme à l'Étape 6 :

```bash
spechatch secret put API_KEY --shared   # collez la même clé shk_*
SPECHATCH_URL="https://spechatch-incubator-<id>.dockhold.app" spechatch healthcheck
spechatch secret put URL https://spechatch-incubator-<id>.dockhold.app --shared
```

Une fois que tout fonctionne, retirez `SPECHATCH_ADMIN_PASSWORD` et `SPECHATCH_BOOTSTRAP_API_KEY` de la page **Variables** de l'application et supprimez-les dans **Secrets**. Le superutilisateur et sa clé sont déjà enregistrés en base de données et seront conservés au prochain redémarrage.

---

## Mises à jour et dépannage

### Mettre à jour `spechatch` sur Cloud Run

Dès qu'une nouvelle version de `spechatch` est publiée sur PyPI, régénérez le `Dockerfile` et redéployez — Alembic exécute automatiquement toutes les nouvelles migrations au démarrage :

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init --force
gcloud run deploy spechatch-incubator --source . --region europe-west1
```

### Problèmes courants et solutions

| Symptôme | Cause | Solution |
| :--- | :--- | :--- |
| Le conteneur échoue au démarrage avec `Can't locate revision identified by '0009_...'` | Votre base Neon/Postgres dispose déjà d'une migration Alembic plus récente que la version PyPI de `spechatch` présente dans le conteneur. | Régénérez le Dockerfile épinglé sur une version `>=` à votre schéma de base (`spechatch incubator init --version 0.63.0 --force`) et redéployez. |
| `FAILED_PRECONDITION: Billing account for project ... is not found` (`UREQ_PROJECT_BILLING_NOT_FOUND`) | Aucun compte de facturation n'est encore lié au projet GCP. | Exécutez `gcloud billing accounts list` puis `gcloud billing projects link <PROJECT_ID> --billing-account=<ACCOUNT_ID>`, et relancez `gcloud services enable`. |
| La première requête après inactivité prend 2 à 4 secondes | Démarrage à froid normal pendant que Cloud Run et Neon sortent du mode scale-to-zero. | Gardez `--cpu-boost` activé et déployez Cloud Run dans la même région que votre base Neon (ou définissez `--min-instances 1` si aucun démarrage à froid n'est acceptable). |
| Besoin d'inspecter les erreurs de démarrage ou de requêtes en direct | — | Exécutez `gcloud run services logs read spechatch-incubator --region europe-west1 --limit 50`. |
