---
title: "Guía de despliegue en la nube"
description: "Guía paso a paso para desplegar el contenedor sin estado del Incubator en Google Cloud Run + Neon (con Secret Manager y escalado a cero), además de recetas para Cloudflare Containers y Fly.io."
---
Esta guía te lleva paso a paso por el despliegue del contenedor sin estado **FastAPI + SQLModel Incubator** de `spechatch` en plataformas gestionadas en la nube respaldadas por **Neon PostgreSQL** (o MySQL/MariaDB), para que tu equipo y tus agentes de IA nunca tengan que ejecutar `spechatch serve` en local.


---

## Visión general de la arquitectura

Como el Incubator es **100% sin estado** (todas las filas del registro, contadores de IDs atómicos, arrendamientos, aprobaciones, ejecuciones de pruebas, webhooks y paquetes de agentes de la organización viven en tu base de datos gestionada), se ejecuta limpiamente en plataformas de contenedores serverless con escalado a cero:

<pre class="mermaid">
flowchart LR
    DEV["CLI de desarrollador y MCP de IDE\n(SPECHATCH_URL + clave API shk_*)"] --&gt;|"HTTPS + Bearer shk_*"| CR["Contenedor gestionado\n(Cloud Run / Cloudflare / Fly.io)\nspechatch serve --host 0.0.0.0 --port 8787\nSPECHATCH_AUTH_ENABLED=true"]
    CI["GitHub Actions / GitLab CI\n(clave API ci)"] --&gt;|"HTTPS + Bearer shk_*"| CR
    SM["Secret Manager\n(SPECHATCH_DATABASE_URL)"] -.-&gt;|"Inyección de secretos en ejecución"| CR
    CR --&gt;|"TLS / psycopg"| DB["Neon PostgreSQL\n(o MySQL / MariaDB)"]
</pre>

**Frontera de seguridad:**
- Solo el **entorno de ejecución del contenedor** (mediante Secret Manager) y el **operador superusuario** (durante el `spechatch admin init` único) poseen en algún momento `SPECHATCH_DATABASE_URL`.
- Los desarrolladores habituales, los agentes de IA y los pipelines de CI solo almacenan `SPECHATCH_URL` y su clave API personal `shk_*` con permisos acotados.

---

## Requisitos previos (inicialización única de la base de datos)

Antes de desplegar el contenedor, asegúrate de contar con:

1. Una URL de base de datos gestionada — por ejemplo, una cadena de conexión gratuita de **Neon PostgreSQL** (`postgresql://USER:PASS@HOST/DB?sslmode=require`).
2. Un `superuser` inicial y una clave API humana `shk_*` inicializados una sola vez desde tu terminal de operador (omite este paso si ya está inicializado):

```bash
# Solo máquina del operador — ejecuta migraciones Alembic y crea el superusuario inicial
SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require" \
  spechatch admin init --username admin --full-name "Platform Admin"

# Guarda localmente tu clave API personal shk_* mostrada una única vez (chmod 0600)
spechatch secret put API_KEY --shared
```

---

## Receta principal: Google Cloud Run + Neon PostgreSQL

**Por qué Cloud Run:** Escalado real a cero (la capa gratuita cubre fácilmente el tráfico personal y de equipos pequeños del Incubator), HTTPS automático + dominios personalizados, integración con Google Secret Manager y despliegue directo desde `Dockerfile` mediante Cloud Build (`--source .`) sin necesidad de hacer push local de Docker.

### Paso 1 — Instala y configura `gcloud`

```bash
# macOS (Homebrew); consulta https://cloud.google.com/sdk/docs/install para Linux/Windows
brew install --cask google-cloud-sdk

# Inicia sesión en Google Cloud
gcloud auth login

# Crea un proyecto (los IDs de proyecto de GCP admiten letras minúsculas, dígitos y guiones — sin puntos)
gcloud projects create spechatch-incubator --name="SpecHatch Incubator"
gcloud config set project spechatch-incubator
```

### Paso 2 — Vincula una cuenta de facturación y habilita las APIs necesarias

Cloud Run requiere una cuenta de facturación vinculada al proyecto incluso cuando tu consumo se mantiene dentro de la capa gratuita:

```bash
# 1. Lista las cuentas de facturación disponibles
gcloud billing accounts list

# 2. Vincula tu cuenta de facturación (sustituye por tu ACCOUNT_ID)
gcloud billing projects link "$(gcloud config get-value project)" \
  --billing-account=<YOUR_BILLING_ACCOUNT_ID>

# 3. Habilita las APIs de Cloud Run, Cloud Build, Secret Manager y Artifact Registry
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com
```

### Paso 3 — Genera el `Dockerfile` de producción

En una carpeta dedicada de despliegue, genera el `Dockerfile` no root basado en PyPI de `spechatch` y el `.dockerignore`:

```bash
mkdir -p ~/spechatch-incubator-deploy && cd ~/spechatch-incubator-deploy

# Usa la última versión de PyPI (o pasa --version 0.63.0 para fijar una versión explícita)
spechatch incubator init
```

Esto crea:
- `Dockerfile` — `USER spechatch` no root, `python:3.11-slim`, `spechatch[incubator,mysql]`, `HEALTHCHECK` en `/api/spechatch/v1/health`, escuchando en `0.0.0.0:8787`.
- `.dockerignore` — excluye `.env`, `.git`, `.spechatch` y archivos SQLite locales.

### Paso 4 — Almacena `SPECHATCH_DATABASE_URL` en Google Secret Manager

```bash
# Crea el secreto desde stdin (evita filtrar credenciales en el historial de la shell)
printf '%s' 'postgresql://USER:PASS@HOST/DB?sslmode=require' | \
  gcloud secrets create spechatch-database-url --data-file=-

# Concede acceso de lectura al secreto a la cuenta de servicio de cómputo predeterminada de Cloud Run
PROJECT_NUMBER=$(gcloud projects describe "$(gcloud config get-value project)" --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding spechatch-database-url \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

> **Alternativa de prueba rápida:** Para una prueba desechable de corta duración, puedes omitir Secret Manager y pasar `--set-env-vars "SPECHATCH_AUTH_ENABLED=true,SPECHATCH_DATABASE_URL=postgresql://..."` directamente a `gcloud run deploy`. Usa siempre Secret Manager para despliegues compartidos o de larga duración.

### Paso 5 — Despliega en Cloud Run

Elige una región cercana a tu base de datos Neon (por ejemplo, `europe-west1` para Neon en UE o `us-central1` para Neon en EE. UU.) para minimizar la latencia de ida y vuelta con la BD:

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

**Por qué estos flags:**
- `--port 8787` — coincide con `CMD ["spechatch", "serve", "--host", "0.0.0.0", "--port", "8787"]` en el `Dockerfile` generado.
- `--min-instances 0 --max-instances 3` — escala a cero en inactividad y limita el gasto ante picos.
- `--cpu-boost` — Startup CPU Boost gratuito que reduce el tiempo de arranque en frío de FastAPI + Alembic.
- `--allow-unauthenticated` — permite que las peticiones HTTPS atraviesen el borde de Cloud Run para que **el propio Bearer `shk_*` + RBAC de SpecHatch** (`SPECHATCH_AUTH_ENABLED=true`) autentique cada llamada a la API limpiamente desde CLI, MCP y CI.

![Desplegando spechatch-incubator en Google Cloud Run y verificando con spechatch healthcheck](/images/cloud-run-deploy-healthcheck.png)

### Paso 6 — Verifica y cambia permanentemente tu CLI + servidor MCP

Prueba la `Service URL` HTTPS en vivo que imprime `gcloud run deploy`:

```bash
# 1. Verifica el estado de salud HTTP + Neon DB y el modo de autenticación
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch healthcheck

# 2. Verifica el acceso autenticado a la API usando tu clave shk_* guardada
SPECHATCH_URL="https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app" \
  spechatch incubator project list

# 3. Guarda la URL de Cloud Run de forma permanente (compartida en todos tus repos y servidores MCP de IDE)
spechatch secret put URL https://spechatch-incubator-<PROJECT_NUM>.europe-west1.run.app --shared

# 4. Confirma el healthcheck en JSON contra la URL guardada
spechatch ping --json
```

![Salida JSON en vivo del healthcheck del Incubator en Cloud Run mediante spechatch ping --json](/images/cloud-run-ping-json.png)

> **Adiós al `spechatch serve` local:** Una vez que `URL` apunta a Cloud Run, puedes dejar de ejecutar `spechatch serve` en local. Cada comando de la CLI `spechatch` y cada servidor MCP de IDE hablará automáticamente con tu endpoint HTTPS de Cloud Run.

### Paso 7 — Opcional: Dominio personalizado (p. ej., `incubator.yourdomain.com`)

Asocia un subdominio amigable directamente en Cloud Run (o apunta un CNAME de Cloudflare al mapeo de Cloud Run):

```bash
gcloud beta run domain-mappings create \
  --service spechatch-incubator \
  --domain incubator.yourdomain.com \
  --region europe-west1
```

Configura el registro DNS impreso (`CNAME` o `A`/`AAAA`) en tu proveedor DNS, espera a que se aprovisione el certificado TLS gestionado y luego actualiza con `spechatch secret put URL https://incubator.yourdomain.com --shared`.

---

## Recetas alternativas en la nube

### Opción B — Cloudflare Containers + Workers

Si tu dominio y DNS ya viven en Cloudflare (requiere el plan **Workers Paid**), envuelve el mismo `Dockerfile` de `spechatch incubator init` en un pequeño Worker de `@cloudflare/containers`:

1. Genera el `Dockerfile` (`spechatch incubator init`) e inicializa un proyecto Wrangler:
   ```bash
   npm install @cloudflare/containers
   ```
2. Añade `wrangler.jsonc`:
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
3. Añade `src/index.ts`:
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
4. Guarda `SPECHATCH_DATABASE_URL` como secreto de Wrangler (`npx wrangler secret put SPECHATCH_DATABASE_URL`), pásalo a `envVars` y despliega con `npx wrangler deploy`.

### Opción C — Fly.io (máquinas con auto-stop / auto-start)

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Genera fly.toml (selecciona puerto 8787, máquinas auto-stop y la misma región que Neon)
fly launch --no-deploy --internal-port 8787

# Configura secretos de ejecución
fly secrets set \
  SPECHATCH_AUTH_ENABLED=true \
  SPECHATCH_DATABASE_URL="postgresql://USER:PASS@HOST/DB?sslmode=require"

# Despliega
fly deploy
```

### Opción D — Dockhold (Postgres gestionado)

> Receta mantenida por la comunidad. Probada por última vez el 2026-12-13 con `spechatch` 0.72.5.

Usa el Postgres gestionado de Dockhold, por lo que no se necesita ninguna base de datos externa. Esa base de datos es privada para la app, así que el superusuario se crea en el primer arranque con las variables de bootstrap headless en lugar de [`spechatch admin init`](/es/guides/cli-reference/#spechatch-admin-init).

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init

# Dockhold establece PORT en tiempo de ejecución: escucha en ese puerto en lugar del 8787 fijo
sed -i.bak 's|^CMD \["spechatch", "serve".*|CMD exec spechatch serve --host 0.0.0.0 --port ${PORT:-8787}|' Dockerfile && rm Dockerfile.bak

# Despliega la carpeta con una base de datos Postgres gestionada (inyectada como DATABASE_URL)
npx dockhold login
npx dockhold deploy --name spechatch-incubator --db

# Genera la primera clave API shk_* del superusuario
python3 -c "import secrets; print('shk_' + secrets.token_urlsafe(32))"
```

Luego abre la página **Variables** de la app en el [panel de Dockhold](https://app.dockhold.eu), añade estos valores y pulsa **Save & restart**:

| Nombre | Tipo | Valor |
| :--- | :--- | :--- |
| `SPECHATCH_DATABASE_URL` | variable | `$(DATABASE_URL)` (mapea la URL inyectada de la BD gestionada, de modo que la cadena de conexión nunca se copia fuera) |
| `SPECHATCH_AUTH_ENABLED` | variable | `true` |
| `SPECHATCH_ADMIN_USERNAME` | secret | `admin` |
| `SPECHATCH_ADMIN_PASSWORD` | secret | una contraseña segura |
| `SPECHATCH_BOOTSTRAP_API_KEY` | secret | la clave `shk_*` generada arriba |

¿Prefieres usar una base de datos Neon existente? Omite `--db` y añade `SPECHATCH_DATABASE_URL` como secreto con la URL de Neon.

Verifica y guarda la URL como en el Paso 6:

```bash
spechatch secret put API_KEY --shared   # pega la misma clave shk_*
SPECHATCH_URL="https://spechatch-incubator-<id>.dockhold.app" spechatch healthcheck
spechatch secret put URL https://spechatch-incubator-<id>.dockhold.app --shared
```

Cuando funcione, elimina `SPECHATCH_ADMIN_PASSWORD` y `SPECHATCH_BOOTSTRAP_API_KEY` de la página **Variables** de la app y bórralas en **Secrets**. El superusuario y su clave ya están guardados en la base de datos, así que el siguiente reinicio los conservará.

---

## Actualización y solución de problemas

### Actualizar `spechatch` en Cloud Run

Siempre que se publique una nueva versión de `spechatch` en PyPI, regenera el `Dockerfile` y vuelve a desplegar; Alembic ejecutará cualquier migración nueva automáticamente al arrancar:

```bash
cd ~/spechatch-incubator-deploy
spechatch incubator init --force
gcloud run deploy spechatch-incubator --source . --region europe-west1
```

### Problemas frecuentes y soluciones

| Síntoma | Causa | Solución |
| :--- | :--- | :--- |
| El contenedor falla al arrancar con `Can't locate revision identified by '0009_...'` | Tu BD Neon/Postgres ya tiene aplicada una migración de Alembic más reciente que la versión PyPI de `spechatch` dentro del contenedor. | Regenera el Dockerfile fijando una versión `>=` a tu esquema de BD (`spechatch incubator init --version 0.63.0 --force`) y vuelve a desplegar. |
| `FAILED_PRECONDITION: Billing account for project ... is not found` (`UREQ_PROJECT_BILLING_NOT_FOUND`) | El proyecto de GCP aún no tiene una cuenta de facturación vinculada. | Ejecuta `gcloud billing accounts list` y `gcloud billing projects link <PROJECT_ID> --billing-account=<ACCOUNT_ID>`, y luego vuelve a ejecutar `gcloud services enable`. |
| La primera petición tras inactividad tarda 2–4 segundos | Arranque en frío normal mientras Cloud Run + Neon despiertan desde el escalado a cero. | Mantén habilitado `--cpu-boost` y despliega Cloud Run en la misma región que tu base de datos Neon (o establece `--min-instances 1` si necesitas cero arranque en frío). |
| Necesitas inspeccionar errores de arranque o de peticiones en vivo | — | Ejecuta `gcloud run services logs read spechatch-incubator --region europe-west1 --limit 50`. |
