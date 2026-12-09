---
title: "Configurazione del server Incubator"
description: "Distribuisci l'Incubator FastAPI multi-progetto con PostgreSQL/Neon, MySQL/MariaDB, SQLite o Docker e inizializza il modello RBAC."
---
L'**Incubator** è un server opzionale stateless basato su FastAPI + SQLModel + Alembic che coordina più sviluppatori, repository e agenti AI attorno a un unico database autorevole (**Neon PostgreSQL**, **MySQL 8+ / MariaDB 10.6+** o **SQLite**).


---

## 1. Scegli e configura il database (solo server / operatore)

> **Nota di sicurezza — Segreto riservato a server e operatore superuser:** `SPECHATCH_DATABASE_URL` è un **segreto lato server** del servizio Incubator stesso (configurato nel secret manager della tua piattaforma di hosting o nell'ambiente runtime del container). Solo l'**operatore Incubator / superuser** ha bisogno di un accesso locale temporaneo a `SPECHATCH_DATABASE_URL` quando esegue il bootstrap iniziale diretto sul DB (`spechatch admin init`) o comandi di ripristino di emergenza (`spechatch admin ...`). **Sviluppatori ordinari e agenti AI non devono MAI impostare `SPECHATCH_DATABASE_URL`** — memorizzano solo `SPECHATCH_URL` e la propria `SPECHATCH_API_KEY` personale (`shk_*`) e comunicano con l'Incubator esclusivamente via HTTPS.

`spechatch` normalizza automaticamente gli URL del database (`postgres://` / `postgresql://` → `postgresql+psycopg://`; `mysql://` / `mariadb://` → `mysql+pymysql://` con l'extra `[mysql]`) e applica a ogni tabella il prefisso `SPECHATCH_TABLE_PREFIX` (predefinito `spechatch_`).

```bash
# Sul server Incubator (o sulla macchina dell'operatore solo per il bootstrap una tantum `spechatch admin init`):
# Salva nel secret manager del server, oppure localmente in ~/.config/spechatch/.env (permessi 0600)
spechatch secret put DATABASE_URL --shared

# Verifica la connettività al DB (e risveglia le istanze Neon in scale-to-zero)
spechatch ping --db
```

Al primo avvio, Alembic esegue automaticamente tutte le migrazioni incluse (`0001`–`0008`), creando le 15 tabelle `spechatch_*`:

![Le 15 tabelle spechatch_* create automaticamente in Neon PostgreSQL](/images/incubator-db-tables.png)

---

## 2. Inizializza il primo Superuser (modalità produzione / autenticata)

Per installazioni condivise di team, abilita sempre l'autenticazione (`SPECHATCH_AUTH_ENABLED=true`). Esegui il comando di bootstrap diretto sul DB una tantum per creare il `superuser` iniziale e generare la prima API key umana `shk_*`:

```bash
spechatch admin init --username admin --full-name "Platform Admin"
```

Salva localmente la chiave `shk_*` stampata una sola volta e l'URL del server:

```bash
spechatch secret put URL https://incubator.example.com --shared
spechatch secret put API_KEY --shared
```

> **Ripristino di emergenza (break-glass):** se un superuser perde la propria chiave o lascia il team, gli operatori con accesso diretto al DB possono eseguire `spechatch admin reset-password <user> --rotate-key` o `spechatch admin transfer-superuser --from <old> --to <new>`.

---

## 3. Avvia il server (processo locale o Docker)

### Opzione A — Processo locale (`spechatch serve`)

```bash
# Sviluppo locale (127.0.0.1:8787)
spechatch serve

# Bind di produzione (richiede SPECHATCH_AUTH_ENABLED=true)
SPECHATCH_AUTH_ENABLED=true spechatch serve --host 0.0.0.0 --port 8787
```

### Opzione B — Container Docker stateless (`spechatch incubator init`)

In qualsiasi directory o repository di deployment, genera un `Dockerfile` pronto per la build basato su PyPI (`USER spechatch` non root, driver `[incubator,mysql]`, `HEALTHCHECK` su `/api/spechatch/v1/health`) e un `.dockerignore`:

```bash
spechatch incubator init

# Build locale
docker build --load -t spechatch-incubator .

# Avvia usando il tuo ~/.config/spechatch/.env salvato (o flag -e espliciti)
docker run --rm -p 8787:8787 \
  --env-file ~/.config/spechatch/.env \
  -e SPECHATCH_AUTH_ENABLED=true \
  spechatch-incubator
```

Verifica il server in esecuzione:

```bash
spechatch healthcheck
```

---

## 4. Gestisci progetti, utenti, ruoli e API key dalla CLI

Tutto può essere amministrato direttamente tramite `spechatch incubator` (tutti i sottocomandi supportano `--json` e accettano sia un ID `usr_*` sia uno username):

```bash
# 1. Crea un progetto (solo superuser)
spechatch incubator project create my-app --name "My App" --description "Core platform"

# 2. Crea l'account di un membro del team (solo superuser; richiede la password in modo sicuro)
spechatch incubator user create alice --full-name "Alice Dev" --role member

# 3. Assegna un ruolo sul progetto (owner | maintainer | developer | viewer)
spechatch incubator member add my-app alice --role developer

# 4. Genera una API key personale (actor_type: human | agent | ci)
spechatch incubator key create alice --name alice-laptop --actor-type human
spechatch incubator key create alice --name alice-agent --actor-type agent
```

Sulla propria workstation, Alice configura **solo** l'URL dell'Incubator e la propria API key personale (mai `DATABASE_URL`):

```bash
spechatch secret put URL https://incubator.example.com
spechatch secret put API_KEY   # incolla shk_... quando richiesto
```

### Amministrazione Day-2

```bash
# Elenca e ispeziona
spechatch incubator user list
spechatch incubator project list
spechatch incubator project show my-app
spechatch incubator member list my-app
spechatch incubator key list alice

# Aggiorna, disattiva o riattiva utenti e progetti (l'ultimo superuser attivo è protetto con 409)
spechatch incubator user update alice --role superuser
spechatch incubator user deactivate bob
spechatch incubator project deactivate legacy-app
spechatch incubator project activate legacy-app

# Revoca una chiave compromessa o ispeziona il registro di audit immutabile
spechatch incubator key revoke key_01abc...
spechatch incubator audit --limit 50
```

### Riferimento rapido RBAC

| Azione | Ruoli autorizzati |
| :--- | :--- |
| Creare / elencare / aggiornare / disattivare utenti, visualizzare `/audit` | Solo `superuser` |
| Creare progetti | Solo `superuser` |
| Aggiornare / disattivare / riattivare un progetto, aggiornare le impostazioni di progetto | `owner` del progetto o `superuser` |
| Aggiungere / rimuovere membri del progetto, eseguire bootstrap del progetto, gestire webhook | `maintainer+` del progetto o `superuser` |
| Allocare ID, fare upsert della roadmap, fare claim/revise delle spec, inviare test, aggiornare versione | `developer+` del progetto o `superuser` |
| Approvare checkpoint umani (`spechatch approve`) | `maintainer+` del progetto **con chiave `actor_type=human`** |
| Leggere roadmap, contesto, epic, stato di salute, versione | `viewer+` del progetto o `superuser` |

---

## 5. Esegui il bootstrap delle spec esistenti e sincronizza lo stato dei test

All'interno del repository (con `spechatch.project.yml` configurato):

```bash
# Inizializza i contatori monotonici (massimo + 1) e importa le spec esistenti nel ledger
spechatch bootstrap

# Esegui i test runner configurati e registra lo stato di salute per singola spec nell'Incubator
spechatch test run --remote

# Aggiorna atomicamente la versione del progetto sull'Incubator + manifest locali
spechatch version bump minor --remote
```

Per ogni spec, `status`, `version`, `owner`, `content_hash` e `health` (`healthy` / `regressed`) sono tracciati in tempo reale in `spechatch_spec_ledger`:

![Righe live di spechatch_spec_ledger in Neon PostgreSQL](/images/incubator-spec-ledger.png)

E l'esecuzione di `spechatch test run --remote` attribuisce i risultati JUnit direttamente a ciascuna spec mentre invia gli aggiornamenti `200 OK` all'Incubator:

![Terminale diviso che mostra spechatch test run --remote accanto ai log live dell'Incubator FastAPI](/images/incubator-test-ingest.png)

---

## Prossimi passi

- **[Webhook e notifiche](/it/guides/webhooks-and-notifications/)** — Ricevi schede ricche su Slack, Discord o Microsoft Teams ogni volta che le spec cambiano stato, regrediscono o aggiornano versione.
- **[Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)** — Abilita `SPECHATCH_INCUBATOR_AUTO_SYNC=true` affinché gli agenti AI si sincronizzino in modo trasparente con l'Incubator.
