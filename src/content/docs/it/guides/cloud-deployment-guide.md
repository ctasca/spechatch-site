---
title: "Guida al deployment su cloud"
description: "Guida passo dopo passo per distribuire il container stateless dell'Incubator su Google Cloud Run + Neon (con Secret Manager e scale-to-zero), oltre alle ricette per Cloudflare Containers e Fly.io."
---
Questa guida ti accompagna passo dopo passo nella distribuzione del container stateless **FastAPI + SQLModel Incubator** di `spechatch` su piattaforme cloud gestite appoggiate a **Neon PostgreSQL** (o MySQL/MariaDB), così il tuo team e gli agenti AI non dovranno mai avviare `spechatch serve` in locale.


---

## Panoramica dell'architettura

Poiché l'Incubator è **100% stateless** (tutte le righe del ledger, i contatori atomici degli ID, i lease, le approvazioni, le esecuzioni di test, i webhook e gli org agent pack risiedono nel tuo database gestito), gira in modo pulito su piattaforme container serverless con scale-to-zero:

<pre class="mermaid">
flowchart LR
    DEV["CLI Sviluppatore &amp; IDE MCP\n(SPECHATCH_URL + API key shk_*)"] --&gt;|"HTTPS + Bearer shk_*"| CR["Container gestito\n(Cloud Run / Cloudflare / Fly.io)\nspechatch serve --host 0.0.0.0 --port 8787\nSPECHATCH_AUTH_ENABLED=true"]
    CI["GitHub Actions / GitLab CI\n(API key ci)"] --&gt;|"HTTPS + Bearer shk_*"| CR
    SM["Secret Manager\n(SPECHATCH_DATABASE_URL)"] -.-&gt;|"Iniezione segreti a runtime"| CR
    CR --&gt;|"TLS / psycopg"| DB["Neon PostgreSQL\n(o MySQL / MariaDB)"]
</pre>

**Perimetro di sicurezza:**
- Solo il **runtime del container** (tramite Secret Manager) e l'**operatore superuser** (durante il bootstrap una tantum `spechatch admin init`) detengono `SPECHATCH_DATABASE_URL`.
- Sviluppatori ordinari, agenti AI e pipeline CI memorizzano esclusivamente `SPECHATCH_URL` e la propria API key personale con permessi limitati `shk_*`.

---

## Prerequisiti (bootstrap una tantum del database)

Prima di distribuire il container, assicurati di avere:

1. Un URL di database gestito — ad esempio una stringa di connessione gratuita **Neon PostgreSQL** (`postgresql://USER:PASS@HOST/DB?sslmode=require`).
2. Un `superuser` iniziale e una API key umana `shk_*` generati una sola volta dal tuo terminale operatore (salta se già inizializzato):

```bash
# Solo macchina operatore — esegue le migrazioni Alembic e crea il superuser iniziale
SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require" \
  spechatch admin init --username admin --full-name "Platform Admin"

# Salva localmente la tua API key personale una tantum shk_* (chmod 0600)
spechatch secret put API_KEY --shared
```

---

## Ricetta principale: Google Cloud Run + Neon PostgreSQL

**Perché Cloud Run:** vero scale-to-zero (il livello gratuito copre facilmente il traffico Incubator personale e di piccoli team), HTTPS automatico + domini personalizzati, integrazione con Google Secret Manager e deployment diretto da `Dockerfile` tramite Cloud Build (`--source .`) senza bisogno di push Docker locale.

### Passo 1 — Installa e configura `gcloud`

```bash
# macOS (Homebrew); vedi https://cloud.google.com/sdk/docs/install per Linux/Windows
brew install --cask google-cloud-sdk

# Accedi a Google Cloud
gcloud auth login

# Crea un progetto (gli ID progetto GCP ammettono lettere minuscole, cifre e trattini — niente punti)
gcloud projects create spechatch-incubator --name="SpecHatch Incubator"
gcloud config set project spechatch-incubator
```

### Passo 2 — Collega un account di fatturazione e abilita le API necessarie

Cloud Run richiede un account di fatturazione collegato al progetto anche quando il consumo resta nel livello gratuito:

```bash
# 1. Elenca gli account di fatturazione disponibili
gcloud billing accounts list

# 2. Collega il tuo account di fatturazione (sostituisci con il tuo ACCOUNT_ID)
gcloud billing projects link "$(gcloud config get-value project)" \
  --billing-account=<YOUR_BILLING_ACCOUNT_ID>

# 3. Abilita le API Cloud Run, Cloud Build, Secret Manager e Artifact Registry
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### Passo 3 — Genera il `Dockerfile` di produzione

In una cartella dedicata al deployment, genera il `Dockerfile` non-root basato su PyPI e il `.dockerignore` di `spechatch`:

```bash
mkdir -p ~/spechatch-incubator-deploy && cd ~/spechatch-incubator-deploy

# Usa l'ultima release PyPI (oppure passa --version 0.63.0 per fissare esplicitamente la versione)
spechatch incubator init
```

Questo crea:
- `Dockerfile` — `USER spechatch` non root, `python:3.11-slim`, `spechatch[incubator,mysql]`, `HEALTHCHECK` su `/api/spechatch/v1/health`, in ascolto su `0.0.0.0:8787`.
- `.dockerignore` — esclude `.env`, `.git`, `.spechatch` e i file SQLite locali.

### Passo 4 — Salva `SPECHATCH_DATABASE_URL` in Google Secret Manager

```bash
# Crea il segreto da stdin (evita di esporre credenziali nella cronologia della shell)
printf '%s' 'postgresql://USER:PASS@HOST/DB?sslmode=require' | \
  gcloud secrets create spechatch-database-url --data-file=-

# Concedi al service account compute predefinito di Cloud Run l'accesso in lettura al segreto
PROJECT_NUMBER=$(gcloud projects describe "$(gcloud config get-value project)" --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding spechatch-database-url \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

> **Alternativa per test rapidi:** per un test temporaneo usa e getta, puoi saltare Secret Manager e passare `--set-env-vars "SPECHATCH_AUTH_ENABLED=true,SPECHATCH_DATABASE_URL=postgresql://..."` direttamente a `gcloud run deploy`. Usa sempre Secret Manager per deployment condivisi o di lunga durata.

### Passo 5 — Distribuisci su Cloud Run

Scegli una regione vicina al tuo database Neon (ad esempio `europe-west1` per Neon EU o `us-central1` per Neon US) per ridurre al minimo la latenza di round-trip verso il DB:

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

**Perché questi flag:**
- `--port 8787` — corrisponde a `CMD ["spechatch", "serve", "--host", "0.0.0.0", "--port", "8787"]` nel `Dockerfile` generato.
- `--min-instances 0 --max-instances 3` — scala a zero quando inattivo e limita la spesa nei picchi.
- `--cpu-boost` — Startup CPU Boost gratuito che riduce i tempi di cold start di FastAPI + Alembic.
- `--allow-unauthenticated` — consente alle richieste HTTPS di attraversare l'edge di Cloud Run in modo che **l'autenticazione Bearer `shk_*` + RBAC nativa di SpecHatch** (`SPECHATCH_AUTH_ENABLED=true`) autentichi ogni chiamata API da CLI, MCP e CI in modo pulito.

![Deployment di spechatch-incubator su Google Cloud Run e verifica con spechatch healthcheck](/images/cloud-run-deploy-healthcheck.png)

### Passo 6 — Verifica e passa permanentemente CLI + server MCP al nuovo endpoint

Testa il `Service URL` HTTPS live stampato da `gcloud run deploy`:

```bash
# 1. Verifica lo stato HTTP + Neon DB e la modalità di autenticazione
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch healthcheck

# 2. Verifica l'accesso API autenticato usando la tua chiave shk_* salvata
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch incubator project list

# 3. Salva permanentemente l'URL Cloud Run (condiviso tra tutti i tuoi repo e server MCP IDE)
spechatch secret put URL https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app --shared

# 4. Conferma l'healthcheck JSON sull'URL salvato
spechatch ping --json
```

![Output live JSON dell'healthcheck dall'Incubator su Cloud Run tramite spechatch ping --json](/images/cloud-run-ping-json.png)

> **Basta `spechatch serve` locale:** una volta che `URL` punta a Cloud Run, puoi smettere di eseguire `spechatch serve` in locale. Ogni comando CLI `spechatch` e ogni server MCP nell'IDE comunicano automaticamente con il tuo endpoint HTTPS su Cloud Run.

### Passo 7 — Opzionale: dominio personalizzato (es. `incubator.yourdomain.com`)

Mappa un sottodominio personalizzato direttamente in Cloud Run (oppure punta un record CNAME di Cloudflare al mapping di Cloud Run):

```bash
gcloud beta run domain-mappings create \
  --service spechatch-incubator \
  --domain incubator.yourdomain.com \
  --region europe-west1
```

Configura il record DNS stampato (`CNAME` o `A`/`AAAA`) presso il tuo provider DNS, attendi il provisioning del certificato TLS gestito, quindi aggiorna con `spechatch secret put URL https://incubator.yourdomain.com --shared`.

---

## Ricette cloud alternative

### Opzione B — Cloudflare Containers + Workers

Se dominio e DNS risiedono già su Cloudflare (richiede il piano **Workers Paid**), incapsula lo stesso `Dockerfile` di `spechatch incubator init` in un piccolo Worker `@cloudflare/containers`:

1. Genera il `Dockerfile` (`spechatch incubator init`) e inizializza un progetto Wrangler:
   ```bash
   npm install @cloudflare/containers
   ```
2. Aggiungi `wrangler.jsonc`:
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
3. Aggiungi `src/index.ts`:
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
4. Salva `SPECHATCH_DATABASE_URL` come segreto Wrangler (`npx wrangler secret put SPECHATCH_DATABASE_URL`), passalo in `envVars` e distribuisci con `npx wrangler deploy`.

### Opzione C — Fly.io (macchine Auto-Stop / Auto-Start)

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Genera fly.toml (seleziona porta 8787, macchine auto-stop, regione allineata a Neon)
fly launch --no-deploy --internal-port 8787

# Imposta i segreti di runtime
fly secrets set \
  SPECHATCH_AUTH_ENABLED=true \
  SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"

# Distribuisci
fly deploy
```

### Opzione D — Dockhold (Postgres gestito)

> Ricetta mantenuta dalla community. Testata l'ultima volta il 2026-12-13 con `spechatch` 0.72.5.

Utilizza il Postgres gestito di Dockhold, quindi non è necessario alcun database esterno. Il database è privato rispetto all'app, perciò il superuser viene creato al primo avvio tramite le variabili di bootstrap headless invece di [`spechatch admin init`](/it/guides/cli-reference/#spechatch-admin-init).

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Dockhold imposta PORT a runtime: ascolta su quella porta invece della 8787 fissa
sed -i.bak 's|^CMD \["spechatch", "serve".*|CMD exec spechatch serve --host 0.0.0.0 --port ${PORT:-8787}|' Dockerfile && rm Dockerfile.bak

# Distribuisci la cartella con un database Postgres gestito (iniettato come DATABASE_URL)
npx dockhold login
npx dockhold deploy --name spechatch-incubator --db

# Genera la prima chiave API shk_* del superuser
python3 -c "import secrets; print('shk_' + secrets.token_urlsafe(32))"
```

Poi apri la pagina **Variables** dell'app nella [dashboard Dockhold](https://app.dockhold.eu), aggiungi questi valori e premi **Save & restart**:

| Nome | Tipo | Valore |
| :--- | :--- | :--- |
| `SPECHATCH_DATABASE_URL` | variable | `$(DATABASE_URL)` (mappa l'URL del database gestito iniettato, così la stringa di connessione non viene mai copiata all'esterno) |
| `SPECHATCH_AUTH_ENABLED` | variable | `true` |
| `SPECHATCH_ADMIN_USERNAME` | secret | `admin` |
| `SPECHATCH_ADMIN_PASSWORD` | secret | una password robusta |
| `SPECHATCH_BOOTSTRAP_API_KEY` | secret | la chiave `shk_*` generata sopra |

Preferisci usare un database Neon esistente? Ometti `--db` e aggiungi `SPECHATCH_DATABASE_URL` come segreto con l'URL di Neon.

Verifica e salva l'URL come nel Passo 6:

```bash
spechatch secret put API_KEY --shared   # incolla la stessa chiave shk_*
SPECHATCH_URL="https://spechatch-incubator-<id>.dockhold.app" spechatch healthcheck
spechatch secret put URL https://spechatch-incubator-<id>.dockhold.app --shared
```

Una volta verificato il funzionamento, rimuovi `SPECHATCH_ADMIN_PASSWORD` e `SPECHATCH_BOOTSTRAP_API_KEY` dalla pagina **Variables** dell'app ed eliminale sotto **Secrets**. Il superuser e la sua chiave sono già salvati nel database, quindi il riavvio successivo li manterrà.

---

## Aggiornamento e risoluzione dei problemi

### Aggiornare `spechatch` su Cloud Run

Ogni volta che viene pubblicata una nuova versione di `spechatch` su PyPI, rigenera il `Dockerfile` e ridistribuisci — Alembic applica automaticamente eventuali nuove migrazioni all'avvio:

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init --force
gcloud run deploy spechatch-incubator --source . --region europe-west1
```

### Problemi comuni e soluzioni

| Sintomo | Causa | Soluzione |
| :--- | :--- | :--- |
| Il container fallisce l'avvio con `Can't locate revision identified by '0009_...'` | Il tuo DB Neon/Postgres ha già applicato una migrazione Alembic più recente rispetto alla versione PyPI di `spechatch` nel container. | Rigenera il Dockerfile fissando una versione `>=` dello schema del DB (`spechatch incubator init --version 0.63.0 --force`) e ridistribuisci. |
| `FAILED_PRECONDITION: Billing account for project ... is not found` (`UREQ_PROJECT_BILLING_NOT_FOUND`) | Il progetto GCP non ha ancora un account di fatturazione collegato. | Esegui `gcloud billing accounts list` e `gcloud billing projects link <PROJECT_ID> --billing-account=<ACCOUNT_ID>`, poi riesegui `gcloud services enable`. |
| La prima richiesta dopo inattività impiega 2–4 secondi | Normale cold start mentre Cloud Run e Neon si risvegliano dallo scale-to-zero. | Mantieni abilitato `--cpu-boost` e distribuisci Cloud Run nella stessa regione del database Neon (oppure imposta `--min-instances 1` se serve zero cold start). |
| Serve ispezionare errori live di avvio o richiesta | — | Esegui `gcloud run services logs read spechatch-incubator --region europe-west1 --limit 50`. |
