---
title: "Riferimento CLI completo"
description: "Riferimento esaustivo di ogni comando CLI di spechatch, sottocomando annidato, flag, esempio, file e codice di uscita (generato da spechatch man --markdown)."
---
Riferimento completo di ogni comando `spechatch`, sottocomando annidato, flag, opzione, esempio, file e codice di uscita — generato direttamente dal parser CLI live (`spechatch man --markdown`).

---

## Opzioni globali

```bash
spechatch [--version] [--config PATH] [--lang LOCALE] <command> [options]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--version` | mostra il numero di versione del programma ed esce |
| `--config` `CONFIG` | Percorso di spechatch.project.yml (sovrascrive SPECHATCH_CONFIG). |
| `--lang` `LANG` | Locale per i template e la roadmap generati (en-US, es-ES, it-IT, fr-FR, de-DE; sovrascrive SPECHATCH_LOCALE e spechatch.project.yml). |
| `--timeout` `SECONDS` | Timeout HTTP in secondi per le richieste all'Incubator (sovrascrive SPECHATCH_TIMEOUT; predefinito: 30). |

---

## Indice dei comandi

- **Comandi SDD locali:** [`agents`](#spechatch-agents) · [`ask`](#spechatch-ask) · [`attest`](#spechatch-attest) · [`board`](#spechatch-board) · [`changelog`](#spechatch-changelog) · [`ci`](#spechatch-ci) · [`clarify`](#spechatch-clarify) · [`completion`](#spechatch-completion) · [`config`](#spechatch-config) · [`constitute`](#spechatch-constitute) · [`create`](#spechatch-create) · [`decisions`](#spechatch-decisions) · [`doctor`](#spechatch-doctor) · [`estimate`](#spechatch-estimate) · [`git`](#spechatch-git) · [`hatch`](#spechatch-hatch) · [`init`](#spechatch-init) · [`inspect`](#spechatch-inspect) · [`install-hooks`](#spechatch-install-hooks) · [`lessons`](#spechatch-lessons) · [`link`](#spechatch-link) · [`man`](#spechatch-man) · [`mcp`](#spechatch-mcp) · [`new`](#spechatch-new) · [`promote`](#spechatch-promote) · [`resolve`](#spechatch-resolve) · [`retro`](#spechatch-retro) · [`revalidate`](#spechatch-revalidate) · [`roadmap`](#spechatch-roadmap) · [`rules`](#spechatch-rules) · [`sandbox`](#spechatch-sandbox) · [`search`](#spechatch-search) · [`secret`](#spechatch-secret) · [`security`](#spechatch-security) · [`setup`](#spechatch-setup) · [`skills`](#spechatch-skills) · [`status`](#spechatch-status) · [`step`](#spechatch-step) · [`test`](#spechatch-test) · [`transition`](#spechatch-transition) · [`understand`](#spechatch-understand) · [`verify`](#spechatch-verify) · [`version`](#spechatch-version)
- **Comandi Incubator e Team (opzionali):** [`admin`](#spechatch-admin) · [`approve`](#spechatch-approve) · [`bootstrap`](#spechatch-bootstrap) · [`claim`](#spechatch-claim) · [`context`](#spechatch-context) · [`epic`](#spechatch-epic) · [`healthcheck`](#spechatch-healthcheck) · [`incubator`](#spechatch-incubator) · [`ping`](#spechatch-ping) · [`revise`](#spechatch-revise) · [`serve`](#spechatch-serve) · [`sync`](#spechatch-sync) · [`webhook`](#spechatch-webhook)

---

## `spechatch admin`

Comandi di bootstrap operatore e ripristino di emergenza (break-glass) diretti sul database tramite SPECHATCH_DATABASE_URL (richiede l'extra opzionale [incubator]). Tutte le azioni privilegiate vengono registrate nella tabella auth_audit_events.

```bash
spechatch admin <init|reset-password|transfer-superuser>
```

### `spechatch admin init`

Creazione interattiva una tantum del superuser iniziale e della API key umana.

```bash
spechatch admin init [--username USERNAME] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--username` `USERNAME` | Username del superuser (prompt predefinito). |
| `--full-name` `FULL_NAME` | Nome completo del superuser. |
| `--key-name` `KEY_NAME` | Etichetta per la API key umana iniziale. |

### `spechatch admin reset-password`

Reimposta la password di un utente direttamente nel DB e facoltativamente ruota le sue API key.

```bash
spechatch admin reset-password <username> [--rotate-key] [--key-name KEY_NAME]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `username` | Username da reimpostare. |
| `--rotate-key` | Revoca tutte le API key esistenti per questo utente e genera una nuova chiave una tantum. |
| `--key-name` `KEY_NAME` | Etichetta per la nuova API key ruotata. |

### `spechatch admin transfer-superuser`

Disattiva un superuser uscente (revocandone tutte le chiavi) e promuove/crea un sostituto.

```bash
spechatch admin transfer-superuser [--from FROM_USER] [--to TO_USER] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--from` `FROM_USER` | *(obbligatorio)* Username del superuser uscente. |
| `--to` `TO_USER` | *(obbligatorio)* Username del superuser sostituto. |
| `--full-name` `FULL_NAME` | Nome completo nel caso si crei un nuovo utente sostituto. |
| `--key-name` `KEY_NAME` | Etichetta per la nuova API key del superuser sostituto. |

**Esempi:**

```bash
# Crea interattivamente il superuser iniziale e stampa una API key umana una tantum shk_*.
spechatch admin init

# Reimposta la password Argon2id di alice, revoca le API key precedenti e genera una nuova chiave shk_*.
spechatch admin reset-password alice --rotate-key

# Retrocede e disattiva alice (revocando le chiavi) e promuove bob a superuser.
spechatch admin transfer-superuser --from alice --to bob
```

**File rilevanti:**

- `~/.config/spechatch/.env` — Archivio segreti globale contenente SPECHATCH_DATABASE_URL.

**Codici di uscita:** `0` Operazione amministrativa riuscita. · `1` Extra [incubator] mancante, conflitto di lock superuser o errore del database.

**Vedi anche:** [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch secret`](#spechatch-secret)

---

## `spechatch agents`

Elenca, sincronizza o installa skill e rule pack SDD inclusi o da marketplace su tutti i target configurati in spechatch.project.yml (antigravity, cursor, claude, codex, copilot). Usa `agents market` per scoprire, scansionare per sicurezza prima dell'installazione, installare e aggiornare skill da repository GitHub pubblici o indici marketplace JSON aperti.

```bash
spechatch agents <add|catalog|check|import|list|market|pull|push|registry|remove|sync>
```

### `spechatch agents add`

Abilita una o più skill e regole incluse in spechatch.project.yml.

```bash
spechatch agents add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da abilitare. |
| `--sync` | Renderizza e sincronizza immediatamente i file appena abilitati. |
| `--global` | Installa gli skill inclusi nelle directory globali utente degli IDE (senza bisogno di `spechatch.project.yml`). |
| `--ide` `CSV` | Target IDE globali per `--global`: `auto`, `all`, oppure lista separata da virgole `antigravity,claude,cursor,codex` (predefinito: `auto`). |
| `--target-dir` `PATH` | Directory di destinazione esplicita per l'installazione globale con `--global`. |
| `--force` | Sovrascrive file esistenti non gestiti durante l'uso di `--global`. |
| `--dry-run` | Anteprima delle installazioni globali pianificate senza scrivere file. |

### `spechatch agents catalog`

Esplora le skill e le regole incluse disponibili per tier.

```bash
spechatch agents catalog [--tier {core|methodology|tooling|custom}]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro tier opzionale (core, methodology, tooling o custom). |

### `spechatch agents check`

Verifica che i file target compilati degli agenti corrispondano alle sorgenti canoniche (esce con 1 in caso di deriva).

```bash
spechatch agents check [--targets TARGETS]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--targets` `TARGETS` | Override opzionale separato da virgole dei target IDE (es. cursor,claude,windsurf). |

### `spechatch agents import`

Importa regole e skill IDE brownfield in agents.compiler.source_dir.

```bash
spechatch agents import [--from {auto|antigravity|cursor|claude|copilot|windsurf|cline|roo|continue}] [--dry-run] [--force]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--from` `auto`/`antigravity`/`cursor`/`claude`/`copilot`/`windsurf`/`cline`/`roo`/`continue` | Sorgente IDE da cui importare (predefinito: rilevamento automatico di tutti gli IDE noti). |
| `--dry-run` | Mostra l'anteprima delle importazioni canoniche pianificate senza scrivere alcun file. |
| `--force` | Sovrascrive i file canonici esistenti in agents.compiler.source_dir. |

### `spechatch agents list`

Mostra lo stato di sincronizzazione delle skill e delle regole configurate.

```bash
spechatch agents list
```

### `spechatch agents market`

Scopri, scansiona per sicurezza, installa e aggiorna skill da repo GitHub pubblici o indici JSON.

```bash
spechatch agents market <install|list|search|update>
```

#### `spechatch agents market install`

Scansiona per sicurezza e installa una skill in .spechatch/packs/skills/<name>/.

```bash
spechatch agents market install <source> [skill_name] [--ref REF] [--force] [--sync] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `source` | Repo GitHub ('owner/repo' o 'owner/repo@ref') o URL di indice JSON. |
| `skill_name` | Nome della skill da installare (opzionale quando il repo contiene una sola skill). |
| `--ref` `REF` | Override di branch, tag o SHA di commit. |
| `--force` | Ignora i blocchi della scansione di sicurezza pre-installazione. |
| `--sync` | Sincronizza immediatamente la skill installata su tutti i target IDE configurati. |
| `--json` | Emette output JSON. |

#### `spechatch agents market list`

Elenca le skill disponibili in un repo GitHub pubblico ('owner/repo') o in un URL di indice JSON.

```bash
spechatch agents market list <source> [--ref REF] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `source` | Repo GitHub ('owner/repo' o 'owner/repo@ref') o URL di indice JSON. |
| `--ref` `REF` | Override di branch, tag o SHA di commit. |
| `--json` | Emette output JSON. |

#### `spechatch agents market search`

Cerca per parola chiave nei marketplace configurati in agents.marketplaces (o nei repo --source).

```bash
spechatch agents market search <query> [--source SOURCE] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `query` | Parola chiave da cercare nei nomi e nelle descrizioni delle skill. |
| `--source` `SOURCE` | Sovrascrive o specifica le sorgenti marketplace in cui cercare (ripetibile). |
| `--json` | Emette output JSON. |

#### `spechatch agents market update`

Riscarica e riscansiona le skill di marketplace installate dalle rispettive sorgenti registrate.

```bash
spechatch agents market update [skill_name] [--force] [--sync] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `skill_name` | Nome opzionale di una singola skill installata da aggiornare (aggiorna tutte se omesso). |
| `--force` | Ignora i blocchi della scansione di sicurezza pre-installazione. |
| `--sync` | Risincronizza immediatamente le skill aggiornate su tutti i target IDE configurati. |
| `--json` | Emette output JSON. |

### `spechatch agents pull`

Scarica un org agent pack versionato dal registro dell'Incubator.

```bash
spechatch agents pull <name> [--version VERSION] [--dest DEST] [--sync]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `name` | Nome dell'org pack da scaricare. |
| `--version` `VERSION` | Versione specifica da scaricare (predefinito: ultima versione pubblicata). |
| `--dest` `DEST` | Directory di destinazione opzionale (predefinito: .spechatch/packs/<name>). |
| `--sync` | Compila/sincronizza immediatamente i target degli agenti dopo il download. |

### `spechatch agents push`

Pubblica un org agent pack versionato nel registro dell'Incubator (maintainer+).

```bash
spechatch agents push <name> [--version VERSION] [--dir PACK_DIR] [--description DESCRIPTION]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `name` | Nome del pack (rispetta ^[a-z0-9][a-z0-9_-]*$). |
| `--version` `VERSION` | *(obbligatorio)* Versione SemVer per il pack pubblicato (es. 1.0.0). |
| `--dir` `PACK_DIR` | Directory sorgente da impacchettare (predefinito: .spechatch/packs/<name>). |
| `--description` `DESCRIPTION` | Breve descrizione opzionale dell'org pack. |

### `spechatch agents registry`

Elenca gli org agent pack pubblicati sul registro dell'Incubator.

```bash
spechatch agents registry [--all-versions]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--all-versions` | Mostra tutte le versioni pubblicate anziché solo l'ultima versione per pack. |

### `spechatch agents remove`

Disabilita una o più skill e regole incluse in spechatch.project.yml.

```bash
spechatch agents remove <NAME...>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da disabilitare. |

### `spechatch agents sync`

Renderizza e sincronizza le skill e le regole configurate.

```bash
spechatch agents sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dry-run` | Mostra le azioni pianificate senza modificare alcun file. |
| `--diff` | Mostra i diff unificati senza modificare alcun file. |
| `--force` | Sovrascrive i file non gestiti esistenti. |
| `--targets` `TARGETS` | Override opzionale separato da virgole dei target IDE quando agents.compiler.enabled è true (es. cursor,claude). |

**Esempi:**

```bash
# Ispeziona lo stato di sincronizzazione (synced, drifted, missing, unmanaged) per tutte le skill e regole configurate.
spechatch agents list

# Anteprima dei diff unificati per .agents/, .cursor/, .claude/, CLAUDE.md e AGENTS.md senza scrivere.
spechatch agents sync --diff

# Elenca tutte le Agent Skill (SKILL.md) pubblicate in un repository GitHub pubblico.
spechatch agents market list anthropics/skills

# Scansiona per sicurezza, installa una skill in .spechatch/packs/skills/ e sincronizza tutti gli IDE.
spechatch agents market install anthropics/skills pdf --sync
```

**File rilevanti:**

- `spechatch.project.yml` — Definisce agents.targets, agents.skills, agents.rule_packs e agents.marketplaces.
- `.spechatch/packs/skills/` — Skill di marketplace di terze parti installate e manifest di provenienza.
- `.agents/skills/` — Directory delle skill SDD di Antigravity.
- `.cursor/rules/` — Mirror delle regole .mdc di Cursor.
- `CLAUDE.md / AGENTS.md` — Istruzioni gestite consolidate per Claude Code e Codex.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch skills`](#spechatch-skills), [`spechatch rules`](#spechatch-rules), [`spechatch security`](#spechatch-security), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch approve`

Registra un'approvazione immutabile di checkpoint umano per una fase della specifica (specify, clarify, plan, tasks o implement) sul server Incubator. Le approvazioni sono legate crittograficamente ai correnti content_hash e constitution_hash della spec e richiedono una API key umana quando SPECHATCH_AUTH_ENABLED=true.

```bash
spechatch approve <SPEC_ID...> [--phase {specify|clarify|plan|tasks|implement}] [--comment COMMENT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | Uno o più ID spec da approvare (separati da spazi o virgole). |
| `--phase` `specify`/`clarify`/`plan`/`tasks`/`implement` | *(obbligatorio)* Fase del ciclo di vita SDD oggetto di approvazione. |
| `--comment` `COMMENT` | Nota opzionale del revisore. |

**Esempi:**

```bash
# Approva il piano tecnico per la spec 000012 sull'Incubator.
spechatch approve 000012 --phase plan

# Registra l'approvazione finale dell'implementazione con un commento di audit.
spechatch approve 000012 --phase implement --comment "Verified tests and migrations"
```

**Codici di uscita:** `0` Checkpoint di approvazione registrato. · `1` Spec non trovata, Incubator non raggiungibile o 403 Forbidden (API key non umana).

**Vedi anche:** [`spechatch revise`](#spechatch-revise), [`spechatch context`](#spechatch-context), [`spechatch verify`](#spechatch-verify)

---

## `spechatch ask`

Q&A deterministico senza LLM sulla documentazione ufficiale tramite l'indice localizzato `https://spechatch.dev[/<lang>]/guides/index.json` (supporta `en-US`, `it-IT`, `es-ES`, `fr-FR` con fallback automatico a `en-US`). Memorizza l'indice in cache locale con validazione ETag e ricade sul manuale integrato `spechatch man` offline o con `--offline`.

```bash
spechatch ask <question...> [--locale LOCALE] [--limit LIMIT] [--json] [--offline] [--no-cache]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `question` | Domanda o parole chiave da cercare nelle guide di `spechatch.dev/guides`. |
| `--locale` `LOCALE` | Lingua della risposta (predefinito: `en-US`; supporta `en-US`, `it-IT`, `es-ES`, `fr-FR`). |
| `--limit` `LIMIT` | Numero massimo di sezioni ordinate da restituire (`1`-`20`, predefinito: `5`). |
| `--json` | Emette output JSON strutturato (usato dalla skill core `spechatch-ask`). |
| `--offline` | Salta le richieste di rete e cerca nella cache locale o nel manuale integrato. |
| `--no-cache` | Ignora la cache locale e scarica l'indice aggiornato da `spechatch.dev`. |

**Esempi:**

```bash
spechatch ask "how do I configure sandbox"
spechatch ask "come configurare sandbox" --locale it-IT
spechatch ask "architectural decisions" --json --limit 3
spechatch ask "secret put" --offline
```

---

## `spechatch board`

Apre nel browser la Spec Board & Dependency Graph interattiva ([ Board | Graph | Decisions ]). In modalità Incubator, scambia la tua API key di progetto per un ticket monouso da 30 secondi che imposta un cookie di sessione HttpOnly (senza mai esporre chiavi API negli URL) e trasmette aggiornamenti SSE in tempo reale. Passa `--local` per visualizzare in locale su `127.0.0.1` la stessa board statica zero-XSS senza alcun server.

```bash
spechatch board [--view {board|graph}] [--no-open] [--ttl TTL] [--local] [--port PORT] [--project PROJECT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--view` `board`/`graph` | Vista iniziale da aprire (predefinito: `board`). |
| `--no-open` | Stampa l'URL di avvio senza aprire automaticamente il browser. |
| `--ttl` `TTL` | Durata della sessione browser in secondi (300..86400, predefinito: 7200). |
| `--local` | Serve la Spec Board in locale su `127.0.0.1` senza server Incubator. |
| `--port` `PORT` | Porta TCP per la modalità `--local` (predefinito: 0 per porta libera automatica). |
| `--project` `PROJECT` | Sovrascrive lo slug di progetto Incubator di destinazione. |
| `--json` | Emette output JSON leggibile da macchina. |

**Esempi:**

```bash
# Genera un ticket monouso sull'Incubator e apre la Spec Board live.
spechatch board

# Stampa un URL monouso che apre direttamente la vista Dependency Graph.
spechatch board --view graph --no-open --json

# Avvia in locale su 127.0.0.1 la Spec Board & Dependency Graph interattiva.
spechatch board --local
```

**Codici di uscita:** `0` URL generato/aperto o server di anteprima locale terminato correttamente. · `1` Configurazione mancante, Incubator non raggiungibile o API key non autorizzata.

**Vedi anche:** [`spechatch status`](#spechatch-status), [`spechatch serve`](#spechatch-serve), [`spechatch context`](#spechatch-context), [`spechatch link`](#spechatch-link)

---

## `spechatch bootstrap`

Inizializza in modo idempotente i contatori monotonici degli ID del server Incubator (ID locale più alto + 1) e fa upsert di tutte le spec locali esistenti nel ledger live della roadmap di progetto. Eseguilo una volta quando colleghi un repository locale esistente a un server Incubator o dopo la creazione di ID locali offline.

```bash
spechatch bootstrap
```

**Esempi:**

```bash
# Inizializza i contatori e importa tutte le spec locali nel progetto Incubator corrispondente a spechatch.project.yml.
spechatch bootstrap

# Esegui il bootstrap usando un file di configurazione di progetto esplicito.
spechatch --config custom.project.yml bootstrap
```

**File rilevanti:**

- `spechatch.project.yml` — Slug del progetto e definizioni dei contatori.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch serve`](#spechatch-serve), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch sync`](#spechatch-sync)

---

## `spechatch changelog`

Genera un documento Markdown deterministico in formato Keep a Changelog (o JSON strutturato) direttamente dalle specifiche completate e versionate su disco. Le release sono ordinate per SemVer decrescente e raggruppate in Features (spec, epic), Bug Fixes (bugfix, hotfix) e Other.

```bash
spechatch changelog [--version VER] [--output PATH] [--include-unreleased] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--version` `VER` | Renderizza le note di rilascio per una singola versione SemVer (es. 0.39.0). |
| `-o`, `--output` `PATH` | Scrive il Markdown renderizzato in PATH invece di stdout (es. CHANGELOG.md). |
| `--include-unreleased` | Include le spec attive non completate in una sezione [Unreleased]. |
| `--json` | Emette JSON strutturato anziché Markdown. |

**Esempi:**

```bash
# Renderizza su stdout il changelog completo di tutte le versioni completate.
spechatch changelog

# Scrive il changelog deterministico in CHANGELOG.md usando fine riga UTF-8 LF.
spechatch changelog -o CHANGELOG.md

# Renderizza le note di rilascio per una singola versione SemVer (utile per GitHub Releases).
spechatch changelog --version 0.39.0

# Emette JSON strutturato includendo le spec attive non completate sotto unreleased.
spechatch changelog --include-unreleased --json
```

**File rilevanti:**

- `spechatch.project.yml` — Percorsi del progetto e definizioni degli stati.
- `CHANGELOG.md` — Target tipico quando si passa -o / --output.

**Codici di uscita:** `0` Changelog generato con successo. · `1` Errore di configurazione o la --version richiesta non ha spec completate.

**Vedi anche:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new)

---

## `spechatch ci`

Genera un workflow GitHub Actions pronto all'uso (.github/workflows/spechatch-verify.yml) e produce report riepilogativi idempotenti in Markdown o JSON per le PR che mostrano spec toccate, avanzamento degli Acceptance Criteria (AC) e risultati di verifica/deriva.

```bash
spechatch ci <init|pr-comment|summary>
```

### `spechatch ci init`

Genera .github/workflows/spechatch-verify.yml per la verifica e il commento delle PR.

```bash
spechatch ci init [--provider {github}] [--path PATH] [--branches CSV] [--python-version VER] [--no-remote] [--no-pr-comment] [--force] [--dry-run]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--provider` `github` | Template del provider CI (predefinito: github). |
| `--path` `PATH` | Percorso del workflow di output (predefinito: .github/workflows/spechatch-verify.yml). |
| `--branches` `CSV` | Branch trigger separati da virgole (predefinito: main,develop). |
| `--python-version` `VER` | Versione di Python per setup-uv (predefinito: 3.11). |
| `--no-remote` | Omette il collegamento opzionale --remote per il caricamento della salute dei test sull'Incubator. |
| `--no-pr-comment` | Omette il passaggio di commento riepilogativo idempotente sulla PR e il permesso pull-requests: write. |
| `--force` | Sovrascrive un file di workflow esistente. |
| `--dry-run` | Stampa il workflow renderizzato su stdout senza scrivere su disco. |

### `spechatch ci pr-comment`

Genera un commento di review PR deterministico e sticky in Markdown o JSON (`000156`).

```bash
spechatch ci pr-comment [--base REF] [--lint-tests] [--coverage] [--allow-orphan] [--include-security] [--no-roadmap] [--no-footer] [--markdown] [--json] [--output PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--diff`, `--base` `REF` | Ref base Git per il diff merge-base (es. `origin/main`). |
| `--lint-tests` | Esegue i controlli statici anti-fake-green sui file di test durante la verifica. |
| `--coverage` | Include il rilevamento di copertura dei file sorgente orfani/senza spec nel commento PR (`000159`). |
| `--allow-orphan` | Sopprime i riscontri `unspecced_code_change` continuando a riportare la copertura delle spec. |
| `--include-security` | Include il riepilogo e i riscontri dell'audit di sicurezza offline. |
| `--no-roadmap` | Salta la verifica di deriva di `specs/ROADMAP.md`. |
| `--no-footer` | Omette il footer di attribuzione SpecHatch nell'output Markdown. |
| `--markdown` | Emette il commento PR sticky in GitHub-Flavored Markdown (predefinito). |
| `--json` | Emette un report `PRCommentReport` strutturato in JSON invece del Markdown. |
| `-o`, `--output` `PATH` | Scrive il commento PR generato in `PATH` invece di stdout. |

### `spechatch ci summary`

Verifica le spec ed emette un riepilogo PR in Markdown o JSON (spec toccate, avanzamento AC, segnalazioni).

```bash
spechatch ci summary [--base REF] [--no-roadmap] [--markdown] [--json] [--output PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--base` `REF` | Riferimento Git di base rispetto al quale calcolare i file modificati (es. origin/main). |
| `--no-roadmap` | Salta la verifica di deriva di specs/ROADMAP.md. |
| `--markdown` | Emette GitHub-Flavored Markdown con marker idempotente per commento PR (predefinito). |
| `--json` | Emette JSON strutturato anziché Markdown. |
| `-o`, `--output` `PATH` | Scrive il riepilogo renderizzato in PATH in aggiunta/invece di stdout. |

**Esempi:**

```bash
# Genera .github/workflows/spechatch-verify.yml con commento PR e sincronizzazione Incubator opzionale.
spechatch ci init

# Anteprima di un workflow GitHub Actions standalone senza scrivere su disco.
spechatch ci init --branches main --no-remote --dry-run

# Verifica le spec rispetto a origin/main e scrive un commento riepilogativo PR idempotente.
spechatch ci summary --base origin/main --markdown -o spechatch-pr-summary.md

# Emette JSON strutturato con spec toccate, conteggi AC e segnalazioni di verifica.
spechatch ci summary --json
```

**File rilevanti:**

- `.github/workflows/spechatch-verify.yml` — Workflow GitHub Actions generato per impostazione predefinita.
- `spechatch.project.yml` — Percorsi del progetto, test runner e modalità di verifica.

**Codici di uscita:** `0` Workflow generato o riepilogo di verifica CI superato. · `1` Il workflow esiste già (senza --force) oppure verifica strict fallita.

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch claim`

Acquisisce, rinnova o rilascia un lease TTL consultivo soft su una specifica nell'Incubator affinché sviluppatori o agenti AI in parallelo non prendano in carico contemporaneamente la stessa spec. I lease scaduti si rilasciano automaticamente.

```bash
spechatch claim <SPEC_ID...> [--ttl TTL] [--force] [--release]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | Uno o più ID spec su cui fare claim o release (separati da spazi o virgole). |
| `--ttl` `TTL` | TTL del lease in secondi (predefinito 1800). |
| `--force` | Sovrascrive un lease attivo esistente. |
| `--release` | Rilascia il lease attivo su questa spec. |

**Esempi:**

```bash
# Acquisisce o rinnova un lease consultivo di 60 minuti sulla spec 000015.
spechatch claim 000015 --ttl 3600

# Rilascia esplicitamente il tuo lease attivo sulla spec 000015.
spechatch claim 000015 --release
```

**Codici di uscita:** `0` Lease acquisito, rinnovato o rilasciato. · `1` Spec già in lease da un altro attore (usa --force per subentrare) oppure Incubator non raggiungibile.

**Vedi anche:** [`spechatch context`](#spechatch-context), [`spechatch epic`](#spechatch-epic), [`spechatch step`](#spechatch-step)

---

## `spechatch clarify`

Analizza una specifica alla ricerca di ambiguità (fase SDD Clarify — elimina la tassa di ambiguità): individua marker numerati [NEEDS CLARIFICATION], segnaposto TBD/TODO, Acceptance Criteria GIVEN/WHEN/THEN mancanti o vaghi e sezioni Out of Scope mancanti. Supporta la risoluzione interattiva (--interactive) o scriptata (--answer N=TEXT) con registro Q&A datato ## Clarifications e transizione protetta a status: clarified (--mark-clarified).

```bash
spechatch clarify <SPEC_ID...> [--interactive] [--answer N=TEXT] [--mark-clarified] [--remote] [--local] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | Uno o più ID di specifica target (separati da spazi o virgole, es. 000052 BUG-0001). |
| `--interactive` | Chiede interattivamente di risolvere ciascun marker [NEEDS CLARIFICATION]. |
| `--answer` `N=TEXT` | Risolve il marker #N in modo non interattivo (ripetibile, es. --answer 1='30m TTL'). |
| `--mark-clarified` | Imposta lo status del frontmatter su 'clarified' e sincronizza ROADMAP.md quando restano 0 ambiguità bloccanti. |
| `--remote` | Fa upsert della spec chiarita sul ledger dell'Incubator. |
| `--local` | Mantiene locale la transizione di stato anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emette il report clarify in JSON leggibile da macchina. |

**Esempi:**

```bash
# Analizza la spec 000052 per ambiguità irrisolte, AC vaghi e sezioni mancanti.
spechatch clarify 000052

# Risolve interattivamente ogni marker [NEEDS CLARIFICATION] e promuove a clarified.
spechatch clarify 000052 --interactive --mark-clarified

# Risolve il marker #1 in modo non interattivo, registra Q&A, passa a clarified e sincronizza la roadmap.
spechatch clarify 000052 --answer 1='Use 30m TTL' --mark-clarified

# Emette l'output JSON strutturato dell'audit clarify per CI o agenti AI.
spechatch clarify 000052 --json
```

**File rilevanti:**

- `specs/<id>-<slug>/specification.md` — Specifica principale analizzata e aggiornata.
- `specs/ROADMAP.md` — Sincronizzata quando --mark-clarified aggiorna lo stato.

**Codici di uscita:** `0` La specifica ha 0 ambiguità bloccanti ed è pronta per clarified. · `1` Restano ambiguità bloccanti, ID spec/marker non valido o errore di configurazione.

**Vedi anche:** [`spechatch new`](#spechatch-new), [`spechatch test`](#spechatch-test), [`spechatch verify`](#spechatch-verify), [`spechatch approve`](#spechatch-approve)

---

## `spechatch completion`

Genera o installa script nativi di completamento automatico della shell a zero dipendenze per zsh, bash o fish, derivati direttamente dal parser CLI live. Gli script completano tutti i comandi principali, i sottocomandi annidati, i flag di opzione, le scelte di valori (--lang, --phase, --transport, man <command>, new <kind>), i percorsi file/directory e gli ID attivi di spec/epic da specs/ con risposta istantanea al Tab.

```bash
spechatch completion <shell> [--install] [--dir PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `shell` (`zsh`, `bash`, `fish`, `powershell`) | Shell target (zsh, bash o fish). |
| `--install` | Installa lo script di completamento nella directory di completamento utente della shell. |
| `--dir` `PATH` | Directory di destinazione personalizzata per --install. |

**Esempi:**

```bash
# Attiva dinamicamente i completamenti zsh nella shell corrente (aggiungi a ~/.zshrc).
eval "$(spechatch completion zsh)"

# Installa _spechatch in ~/.zsh/completions/ per il caricamento automatico tramite fpath.
spechatch completion zsh --install

# Installa i completamenti bash in ~/.local/share/bash-completion/completions/spechatch.
spechatch completion bash --install

# Installa i completamenti fish in ~/.config/fish/completions/spechatch.fish.
spechatch completion fish --install
```

**File rilevanti:**

- `~/.zsh/completions/_spechatch` — Destinazione predefinita di installazione del completamento zsh.
- `~/.local/share/bash-completion/completions/spechatch` — Destinazione predefinita di installazione del completamento bash.
- `~/.config/fish/completions/spechatch.fish` — Destinazione predefinita di installazione del completamento fish.

**Codici di uscita:** `0` Script di completamento stampato o installato con successo. · `1` Shell non supportata o errore di scrittura su filesystem durante --install.

**Vedi anche:** [`spechatch man`](#spechatch-man), [`spechatch create`](#spechatch-create)

---

## `spechatch config`

Ispeziona, valida e modifica spechatch.project.yml in sicurezza dalla CLI senza modificare YAML a mano. Supporta query con dot-path (show, get, path), modifiche validate dallo schema (set, add, remove, unset) con --dry-run e --json e rilevamento rigoroso di chiavi sconosciute (validate).

```bash
spechatch config <add|get|path|remove|set|show|unset|validate>
```

### `spechatch config add`

Aggiunge in modo idempotente valori univoci a una chiave di tipo lista in spechatch.project.yml.

```bash
spechatch config add <key> <values...> [--dry-run] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Chiave dot-path di tipo lista (es. agents.targets). |
| `values` | Uno o più valori da aggiungere. |
| `--dry-run` | Valida senza scrivere su disco. |
| `--json` | Emette output JSON. |

### `spechatch config get`

Legge un singolo valore dot-path da spechatch.project.yml.

```bash
spechatch config get <key> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Chiave dot-path (es. locale, agents.compiler.enabled). |
| `--json` | Emette output JSON. |

### `spechatch config path`

Stampa il percorso risolto di spechatch.project.yml.

```bash
spechatch config path
```

### `spechatch config remove`

Rimuove valori da una chiave di tipo lista in spechatch.project.yml.

```bash
spechatch config remove <key> <values...> [--dry-run] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Chiave dot-path di tipo lista (es. agents.targets). |
| `values` | Uno o più valori da rimuovere. |
| `--dry-run` | Valida senza scrivere su disco. |
| `--json` | Emette output JSON. |

### `spechatch config set`

Valida e imposta una chiave dot-path in spechatch.project.yml.

```bash
spechatch config set <key> <value> [--dry-run] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Chiave dot-path (es. agents.compiler.enabled, mode). |
| `value` | Nuovo valore (coercizione YAML/JSON applicata in base al tipo di schema). |
| `--dry-run` | Valida senza scrivere su disco. |
| `--json` | Emette output JSON. |

### `spechatch config show`

Visualizza la configurazione validata di spechatch.project.yml (o un sottoalbero).

```bash
spechatch config show [--section PATH] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--section` `PATH` | Sottoalbero dot-path opzionale da visualizzare (es. agents.compiler, tests). |
| `--json` | Emette output JSON. |

### `spechatch config unset`

Rimuove una voce di mappa dinamica o ripristina un campo opzionale al suo valore predefinito nello schema.

```bash
spechatch config unset <key> [--dry-run] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Chiave dot-path (es. tests.runners.pytest, secret_prefix). |
| `--dry-run` | Valida senza scrivere su disco. |
| `--json` | Emette output JSON. |

### `spechatch config validate`

Valida spechatch.project.yml rispetto allo schema ProjectConfig e segnala chiavi sconosciute.

```bash
spechatch config validate [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--json` | Emette output JSON. |

**Esempi:**

```bash
# Mostra solo il sottoalbero di configurazione agents.compiler come YAML.
spechatch config show --section agents.compiler

# Abilita il Compilatore universale di agenti e valida spechatch.project.yml prima di scrivere.
spechatch config set agents.compiler.enabled true

# Aggiunge in modo idempotente nuovi target IDE a agents.targets.
spechatch config add agents.targets windsurf cline

# Valida spechatch.project.yml rispetto a ProjectConfig e segnala eventuali chiavi sconosciute o refusi.
spechatch config validate
```

**File rilevanti:**

- `spechatch.project.yml` — Manifest di configurazione del progetto (sovrascrivibile tramite --config o SPECHATCH_CONFIG).

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch init`](#spechatch-init), [`spechatch doctor`](#spechatch-doctor), [`spechatch secret`](#spechatch-secret)

---

## `spechatch constitute`

Genera un file constitution.md iniziale di Fase 0 in paths.constitution_file (predefinito specs/constitution.md) basato su spechatch.project.yml, su una scansione opzionale del repository e sul locale BCP 47 attivo. Risolve i template nell'ordine: --template > .spechatch/templates/constitution.md > renderer localizzato integrato.

```bash
spechatch constitute [--scan] [--template TEMPLATE] [--force]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--scan` | Scansiona il repository per pre-popolare i dettagli dello stack tecnologico in constitution.md. |
| `--template` `TEMPLATE` | Percorso opzionale di un file template Markdown personalizzato per la constitution. |
| `--force` | Sovrascrive un file constitution esistente. |

**Esempi:**

```bash
# Scansiona linguaggi, framework e package manager del repo e scrive specs/constitution.md.
spechatch constitute --scan

# Rigenera specs/constitution.md usando il template iniziale italiano (it-IT).
spechatch --lang it-IT constitute --force

# Renderizza constitution.md da un template Markdown personalizzato con token {{project}}.
spechatch constitute --template templates/custom-constitution.md --force
```

**File rilevanti:**

- `specs/constitution.md` — Output predefinito della constitution ingegneristica di Fase 0.
- `.spechatch/templates/constitution.md` — Override opzionale della constitution locale al progetto.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch init`](#spechatch-init), [`spechatch new`](#spechatch-new), [`spechatch create`](#spechatch-create)

---

## `spechatch context`

Recupera il contesto strutturato di orientamento del progetto dal server Incubator, incluse spec attive, lease TTL attivi, spec in regressione, avanzamento dell'epic padre, spec upstream depends_on, spec sorelle attive e hash SHA-256 del file locale constitution.md.

```bash
spechatch context [--spec SPEC_ID] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--spec` `SPEC_ID` | ID opzionale della spec su cui focalizzarsi. |
| `--json` | Emette output JSON. |

**Esempi:**

```bash
# Mostra spec attive di progetto, lease attivi ed eventuali spec in regressione.
spechatch context

# Emette contesto di orientamento leggibile da macchina focalizzato sulla spec 000018.
spechatch context --spec 000018 --json
```

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch epic`](#spechatch-epic), [`spechatch claim`](#spechatch-claim), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch create`

Genera documenti di progetto di alto livello e strumenti per sviluppatori al di fuori delle singole spec, inclusi blueprint architetturali ('create blueprint') e blocchi di scorciatoie Makefile sh-* privi di collisioni ('create makefile'). Funziona anche prima di 'spechatch init'.

```bash
spechatch create <blueprint|justfile|makefile>
```

### `spechatch create blueprint`

Crea un file Markdown di blueprint da un template integrato o personalizzato.

```bash
spechatch create blueprint [--name NAME] [--template TEMPLATE] [--output OUTPUT] [--force]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--name` `NAME` | *(obbligatorio)* Titolo/nome del blueprint. |
| `--template` `TEMPLATE` | Percorso opzionale di un file template Markdown personalizzato. |
| `--output` `OUTPUT` | Percorso opzionale del file di output (predefinito <slug>-blueprint.md). |
| `--force` | Sovrascrive un file blueprint esistente. |

### `spechatch create justfile`

Genera o accoda un justfile multipiattaforma con ricette spechatch sh-*.

```bash
spechatch create justfile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force] [--dry-run]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dir` `PATH` | Directory di destinazione in cui creare il justfile (predefinito: root del progetto). |
| `--output` `PATH` | Nome o percorso del file di output (predefinito: justfile dentro --dir). |
| `--runner` `CMD` | Sovrascrive il prefisso del comando spechatch (rileva automaticamente 'uv run spechatch' o 'spechatch'). |
| `--local-only` | Include solo le ricette Local SDD standalone (omette le ricette Incubator). |
| `--append` | Accoda o aggiorna in modo non distruttivo il blocco gestito spechatch in un justfile esistente. |
| `--force` | Sovrascrive completamente un justfile esistente. |
| `--dry-run` | Anteprima del justfile renderizzato senza scrivere su disco. |

### `spechatch create makefile`

Genera o accoda un Makefile con scorciatoie rapide spechatch sh-*.

```bash
spechatch create makefile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dir` `PATH` | Directory di destinazione in cui creare il Makefile (predefinito: root del progetto). |
| `--output` `PATH` | Nome o percorso del file di output (predefinito: Makefile dentro --dir). |
| `--runner` `CMD` | Sovrascrive il prefisso del comando spechatch (rileva automaticamente 'uv run spechatch' o 'spechatch'). |
| `--local-only` | Include solo le scorciatoie Local SDD standalone (omette i target Incubator). |
| `--append` | Accoda o aggiorna in modo non distruttivo il blocco gestito spechatch in un Makefile esistente. |
| `--force` | Sovrascrive completamente un Makefile esistente. |

**Esempi:**

```bash
# Genera payments-platform-blueprint.md nel locale attivo.
spechatch create blueprint --name "Payments Platform"

# Accoda o aggiorna in modo idempotente le scorciatoie gestite sh-* di spechatch nel Makefile esistente.
spechatch create makefile --append

# Crea makefiles/Makefile solo con le scorciatoie Local SDD standalone.
spechatch create makefile --dir makefiles --local-only
```

**File rilevanti:**

- `.spechatch/templates/blueprint.md` — Override opzionale del template blueprint locale al progetto.
- `Makefile` — Target predefinito per 'spechatch create makefile'.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch init`](#spechatch-init), [`spechatch constitute`](#spechatch-constitute), [`spechatch new`](#spechatch-new)

---

## `spechatch decisions`

Gestisci la memoria di prima classe delle decisioni architetturali su file Markdown dedicati (`paths.decisions_dir`, predefinito `specs/decisions/DEC-0001-<slug>.md`) e sul frontmatter YAML inline delle spec (`decisions:`). Registra perché è stato scelto un approccio, quali alternative sono state scartate, quali spec sono coinvolte e quali glob di file governa. Solo le decisioni `active` vengono esposte automaticamente da `spechatch_context` (MCP) così le nuove sessioni degli agenti AI non annullano scelte deliberate senza inquinare i prompt con cronologia sostituita o deprecata.

```bash
spechatch decisions <add|deprecate|list|show|supersede>
```

### `spechatch decisions add`

Registra una nuova decisione architetturale attiva (file standalone per impostazione predefinita, oppure `--inline`).

```bash
spechatch decisions add [SPEC_ID] [--interactive] [--choice CHOICE] [--reason REASON] [--rejected ALT] [--scope GLOB] [--specs SPEC_IDS] [--id DEC_ID] [--inline] [--version VERSION] [--author HANDLE] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | ID opzionale della spec target (collega la decisione standalone, oppure scrive inline con `--inline`). |
| `-i`, `--interactive` | Avvia il wizard interattivo con ricerca file `?keyword` e anteprima live dei glob. |
| `--choice` `CHOICE` | La scelta architetturale adottata. |
| `--reason` `REASON` | Perché questa scelta è stata preferita alle alternative. |
| `--rejected` `ALT` | Alternativa scartata (ripetibile). |
| `--scope` `GLOB` | Percorso relativo al repo o glob governato da questa decisione (ripetibile). |
| `--specs` `SPEC_IDS` | ID delle spec coinvolte, separati da virgola o ripetibili (es. `--specs 000070,000072`). |
| `--id` `DEC_ID` | ID esplicito conforme a `counters.decision` (auto-alloca `DEC-0001` se omesso). |
| `--inline` | Scrive nel frontmatter YAML della spec `SPEC_ID` invece di creare un file standalone. |
| `--version` `VERSION` | Sovrascrive la versione progetto registrata (rilevata automaticamente se omessa). |
| `--author` `HANDLE` | Sovrascrive l'handle autore della decisione. |
| `--json` | Stampa la decisione creata in formato JSON. |
| `--remote` | Alloca l'ID atomicamente e sincronizza con il server Incubator. |
| `--local` | Forza la modalità solo locale anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions deprecate`

Marca una decisione esistente come deprecata senza una decisione sostitutiva.

```bash
spechatch decisions deprecate <DEC_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `DEC_ID` | ID della decisione da deprecare. |
| `--reason` `REASON` | Motivazione opzionale che spiega perché la decisione viene deprecata. |
| `--json` | Stampa la decisione aggiornata in formato JSON. |
| `--remote` | Sincronizza lo stato aggiornato sul server Incubator. |
| `--local` | Forza la modalità solo locale anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions list`

Elenca le decisioni architetturali nel repository (per impostazione predefinita solo quelle attive).

```bash
spechatch decisions list [--status {active|superseded|deprecated|all}] [--file PATH] [--spec SPEC_ID] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--status` `active`/`superseded`/`deprecated`/`all` | Filtra per stato della decisione (predefinito: `active`). |
| `--file` `PATH` | Mostra le decisioni il cui scope corrisponde a `PATH` (incluse le decisioni di progetto). |
| `--spec` `SPEC_ID` | Filtra le decisioni collegate a uno specifico ID di spec. |
| `--json` | Stampa le decisioni corrispondenti in formato JSON. |

### `spechatch decisions show`

Mostra dettagli completi, motivazione e file del repo attualmente corrispondenti per una decisione.

```bash
spechatch decisions show <DEC_ID> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `DEC_ID` | ID della decisione (es. `DEC-0001`). |
| `--json` | Stampa dettagli della decisione e file corrispondenti in formato JSON. |

### `spechatch decisions supersede`

Marca una decisione esistente come sostituita da un nuovo ID di decisione.

```bash
spechatch decisions supersede <DEC_ID> [--by NEW_DEC_ID] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `DEC_ID` | ID della decisione da sostituire. |
| `--by` `NEW_DEC_ID` | *(obbligatorio)* ID della decisione sostitutiva. |
| `--json` | Stampa la decisione aggiornata in formato JSON. |
| `--remote` | Sincronizza lo stato aggiornato sul server Incubator. |
| `--local` | Forza la modalità solo locale anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Esempi:**

```bash
# Elenca tutte le decisioni architetturali attive tra file standalone e spec.
spechatch decisions list

# Mostra motivazione completa, spec coinvolte e file corrispondenti allo scope per DEC-0001.
spechatch decisions show DEC-0001

# Avvia il wizard interattivo con ricerca ?keyword e anteprima glob live.
spechatch decisions add -i

# Crea un file decisione standalone con ID DEC-0001 allocato automaticamente.
spechatch decisions add --choice "Use pydantic-settings" --rejected "Direct os.getenv()" --reason "Typed validation and test isolation" --scope "src/spechatch/**" --specs 000070,000073

# Registra una decisione inline nel frontmatter YAML di una spec.
spechatch decisions add 000070 --inline --choice "Use pydantic-settings" --reason "Inline legacy mode"

# Marca DEC-0001 come sostituita da DEC-0002 così le nuove sessioni non applicano più la scelta obsoleta.
spechatch decisions supersede DEC-0001 --by DEC-0002

# Marca DEC-0001 come deprecata senza una decisione sostitutiva.
spechatch decisions deprecate DEC-0001 --reason "Adapter legacy rimosso"
```

**File rilevanti:**

- `specs/decisions/DEC-*.md` — Documenti standalone delle decisioni architetturali (predefinito).
- `.spechatch/templates/decision.md` — Template Markdown opzionale specifico di progetto.
- `specs/**/specification.md` — Elenco `decisions:` inline legacy nel frontmatter YAML.

**Codici di uscita:** `0` Comando riuscito. · `1` ID spec/decisione sconosciuto, formato contatore non valido, ID duplicato o errore di validazione.

**Vedi anche:** [`spechatch context`](#spechatch-context), [`spechatch status`](#spechatch-status), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch doctor`

Esegue un audit diagnostico di sola lettura con un solo comando su questo workspace spechatch. Controlla la validità di spechatch.project.yml, la presenza di constitution.md, la verifica di spec e roadmap, lo stato dell'hook git pre-commit gestito, la deriva di sincronizzazione di skill/regole degli agenti, i permessi dei file segreti (0600) e il riepilogo d'ambiente (senza mai stampare i valori dei segreti), i completamenti shell e le pagine man installate, nonché la salute HTTP/DB live dell'Incubator.

```bash
spechatch doctor [--skip-remote] [--timeout TIMEOUT] [--strict] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--skip-remote` | Salta il controllo HTTP/DB dell'Incubator (per workspace offline). |
| `--timeout` `TIMEOUT` | Timeout HTTP in secondi per il controllo dell'Incubator (predefinito: 5.0). |
| `--strict` | Tratta i warning come errori (codice di uscita 1). |
| `--json` | Stampa il report diagnostico come JSON leggibile da macchina. |

**Esempi:**

```bash
# Esegue tutti gli 8 controlli diagnostici del workspace e stampa suggerimenti operativi per eventuali warning.
spechatch doctor

# Esegue diagnostica locale offline ed emette un report JSON leggibile da macchina.
spechatch doctor --skip-remote --json

# Fallisce con codice di uscita 1 su qualsiasi warning oltre che sugli errori (ideale per controlli CI).
spechatch doctor --strict
```

**Codici di uscita:** `0` Nessun errore rilevato (e nessun warning quando --strict è impostato). · `1` Uno o più errori rilevati (o warning quando --strict è impostato).

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch agents`](#spechatch-agents), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch epic`

Ispeziona iniziative Epic multi-spec tracciate nell'Incubator. Mostra l'avanzamento aggregato calcolato dinamicamente (done/total, active, ready, blocked, derived_status) ed elenca le spec figlie sbloccate e senza lease pronte per l'assegnazione in parallelo.

```bash
spechatch epic <next|status>
```

### `spechatch epic next`

Elenca le spec figlie sbloccate pronte per il prossimo passo.

```bash
spechatch epic next <epic_id> [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `epic_id` | ID dell'epic (es. E-0001). |
| `--remote` | Interroga le spec figlie sbloccate e senza lease dal server Incubator. |
| `--local` | Calcola le spec figlie pronte in locale anche se SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

### `spechatch epic status`

Mostra il riepilogo dinamico dell'avanzamento per un epic.

```bash
spechatch epic status <epic_id> [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `epic_id` | ID dell'epic (es. E-0001). |
| `--remote` | Interroga l'avanzamento live dell'epic dal server Incubator. |
| `--local` | Calcola l'avanzamento dell'epic in locale anche se SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

**Esempi:**

```bash
# Mostra l'avanzamento aggregato e lo stato derivato per l'epic E-0001.
spechatch epic status E-0001

# Elenca le spec figlie le cui dipendenze upstream depends_on sono completate e senza lease attivo.
spechatch epic next E-0001
```

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch context`](#spechatch-context), [`spechatch claim`](#spechatch-claim), [`spechatch new`](#spechatch-new)

---

## `spechatch estimate`

Helper offline-first di stima della complessità in Fibonacci per spec, epic, bugfix e hotfix. Supporta carte Fibonacci rigide (`1, 2, 3, 5, 8, 13, 21`) con avvisi di split a `>= 13`, aggregazione dei tag `[N]` da `tasks.md` tramite `--from-tasks`, rimozione delle stime ed elenco di ancore di calibrazione per Human-AI Planning Poker (`spechatch-planning-poker`).

```bash
spechatch estimate <target> [points] [--from-tasks] [--clear] [--no-sync] [--json] [--config CONFIG]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `target` | ID spec/epic (es. `'000145'`), `'calibrate'` o `'clear'`. |
| `points` | Carta Fibonacci (1, 2, 3, 5, 8, 13, 21), oppure ID spec quando `target` è `'clear'`. |
| `--from-tasks` | Somma i tag opzionali `[N]` in `tasks.md` e arrotonda per eccesso alla carta Fibonacci più vicina. |
| `--clear` | Rimuove il campo `estimate` dal frontmatter della spec di destinazione. |
| `--no-sync` | Salta la rigenerazione automatica di `specs/ROADMAP.md` dopo l'aggiornamento della stima. |
| `--json` | Emette output JSON strutturato. |
| `--config` `CONFIG` | Percorso di `spechatch.project.yml` (predefinito: `spechatch.project.yml`). |

**Esempi:**

```bash
# Assegna una stima Fibonacci di 5 punti alla spec 000145 e sincronizza ROADMAP.md.
spechatch estimate 000145 5

# Somma i tag `[N]` in tasks.md e salva la carta Fibonacci più vicina.
spechatch estimate 000145 --from-tasks

# Elenca le spec completate stimate raggruppate per carta Fibonacci come ancore di Planning Poker.
spechatch estimate calibrate --json

# Rimuove il campo `estimate:` dal frontmatter della spec 000145.
spechatch estimate clear 000145
```

**File rilevanti:**

- `specs/ROADMAP.md` — Mostra automaticamente una colonna Punti localizzata quando esistono stime.

**Codici di uscita:** `0` Stima aggiornata, rimossa o ancore di calibrazione stampate correttamente. · `1` Carta Fibonacci non valida, spec mancante, nessun tag punti o errore di configurazione.

**Vedi anche:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch retro`](#spechatch-retro), [`spechatch skills`](#spechatch-skills)

---

## `spechatch git`

Helper offline-first per flussi Git basati sui metadati locali di SpecHatch. Attualmente fornisce `spechatch git pr` per generare titoli di Pull Request deterministici e descrizioni Markdown pronte da incollare a partire da un intervallo di branch (`--from-branch` -> `--to-branch`) usando template `{{placeholder}}` o template Markdown come `.github/PULL_REQUEST_TEMPLATE.md`.

```bash
spechatch git <pr>
```

### `spechatch git pr`

Genera un titolo PR deterministico e una descrizione PR basata su template da un intervallo di branch Git.

```bash
spechatch git pr [--title] [--description] [--from-branch FROM_BRANCH] [--to-branch TO_BRANCH] [--template TEMPLATE] [--no-auto-check] [--output OUTPUT] [--json] [--lang LANG] [--config CONFIG]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--title` | Stampa solo il titolo PR suggerito (se omesso insieme a `--description`, stampa entrambi). |
| `--description` | Stampa solo la descrizione PR Markdown (se omesso insieme a `--title`, stampa entrambi). |
| `--from-branch` `FROM_BRANCH` | Branch sorgente o ref Git (predefinito: `git.default_from_branch` o branch HEAD corrente). |
| `--to-branch` `TO_BRANCH` | Branch base di destinazione o ref Git (predefinito: `git.default_merge_branch`, `git.default_base_branch` o rilevamento automatico). |
| `--template` `TEMPLATE` | Percorso di un file template PR (sovrascrive `git.pr_template`). |
| `--no-auto-check` | Mantiene le voci checklist del template non spuntate (`- [ ]`) invece di spuntarle automaticamente (`- [x]`). |
| `-o`, `--output` `OUTPUT` | Scrive l'output PR generato in un file UTF-8 invece di stdout. |
| `--json` | Emette output JSON strutturato invece di Markdown/testo. |
| `--lang` `LANG` | Override del locale per il template PR di fallback integrato (es. `en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`). |
| `--config` `CONFIG` | Percorso di `spechatch.project.yml` (predefinito: `spechatch.project.yml`). |

**Esempi:**

```bash
# Genera sia il titolo PR suggerito sia la descrizione pronta da incollare per il branch corrente.
spechatch git pr

# Genera solo la descrizione Markdown per una PR di release da develop a main.
spechatch git pr --description --from-branch develop --to-branch main

# Stampa solo il titolo PR su una riga (adatto alle pipe su macOS, Linux e Windows).
spechatch git pr --title

# Renderizza usando un template personalizzato e scrive Markdown UTF-8 su pr.md.
spechatch git pr --description --template .spechatch/templates/release-pr.md -o pr.md
```

**File rilevanti:**

- `spechatch.project.yml` — Impostazioni predefinite opzionali `git:` (`default_base_branch`, `default_merge_branch`, `pr_template`, `auto_check_checklist`).
- `.github/PULL_REQUEST_TEMPLATE.md` — Template Markdown PR predefinito rilevato automaticamente quando presente.

**Codici di uscita:** `0` Titolo e/o descrizione PR generati correttamente. · `1` Non è un repository Git, branch/ref non valido, template mancante o errore di configurazione.

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch changelog`](#spechatch-changelog), [`spechatch link`](#spechatch-link)

---

## `spechatch hatch`

Scoperta deterministica senza LLM di codebase brownfield e generazione di specifiche `draft` iniziali. Analizza moduli Python (AST stdlib), TypeScript/JavaScript, Go, Rust e PHP per route HTTP, comandi CLI, modelli, simboli pubblici e test collegati. Esegue in sola lettura di default; usa `--write`, `--all` o `-i` per creare draft con `tests.paths` e marcatori `[NEEDS CLARIFICATION]`.

```bash
spechatch hatch [paths] [--write] [--all] [--interactive] [--dry-run] [--force] [--epic EPIC_ID] [--lang LANG] [--json] [--limit LIMIT] [--lang-filter LANG_FILTER]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `paths` | File o directory opzionali del repository da ispezionare. |
| `--write` | Genera spec `draft` su disco per i candidati individuati. |
| `--all` | Genera spec `draft` per tutti i candidati individuati (rispetta `--limit` e `--dry-run`). |
| `-i`, `--interactive` | Scegli interattivamente quali candidati trasformare in spec `draft`. |
| `--dry-run` | Anteprima dei candidati senza scrivere file. |
| `--force` | Rigenera candidati anche se già presenti in `hatched_from`. |
| `--epic` `EPIC_ID` | Collega le spec generate a un epic padre (es. `E-0001`). |
| `--lang` `LANG` | Locale BCP 47 opzionale per le spec generate. |
| `--json` | Emette report JSON strutturato. |
| `--limit` `LIMIT` | Numero massimo di candidati da restituire o generare. |
| `--lang-filter` `LANG_FILTER` | Limita la scoperta a un linguaggio (`python`, `typescript`, `go`, `rust`, `php`). |

---

## `spechatch healthcheck`

Verifica disponibilità del server Incubator, versione, modalità di autenticazione e latenza live del database (eseguendo SELECT 1 tramite GET /api/spechatch/v1/health). Funziona con 'spechatch serve' locale, container Docker e deployment remoti. Passa --db per fare ping diretto su SPECHATCH_DATABASE_URL senza un server in esecuzione (ideale per risvegliare database Neon in scale-to-zero).

```bash
spechatch healthcheck [--db] [--timeout TIMEOUT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--db` | Esegue un ping diretto su SPECHATCH_DATABASE_URL (SELECT 1) senza richiedere un server in esecuzione. |
| `--timeout` `TIMEOUT` | Timeout della richiesta HTTP in secondi (predefinito: 15.0 per risvegli DB scale-to-zero). |
| `--json` | Stampa i risultati dell'healthcheck come JSON leggibile da macchina. |

**Esempi:**

```bash
# Verifica il server Incubator in esecuzione e il relativo database su SPECHATCH_URL.
spechatch healthcheck

# Esegue ping diretto su SPECHATCH_DATABASE_URL (SELECT 1) ed emette metriche di latenza in JSON.
spechatch healthcheck --db --json

# Consente fino a 30 secondi per il risveglio di un database serverless in sospensione.
spechatch healthcheck --timeout 30
```

**Codici di uscita:** `0` Server e database (o ping diretto del database) hanno risposto in stato healthy. · `1` Server non raggiungibile, database degradato (HTTP 503) o extra [incubator] mancante per --db.

**Vedi anche:** [`spechatch ping`](#spechatch-ping), [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin)

---

## `spechatch incubator`

Genera file di deployment Docker basati su PyPI (init) e gestisce utenti Incubator, API key, progetti, appartenenze RBAC per progetto e log di audit via HTTP (user, key, project, member, audit).

```bash
spechatch incubator <audit|init|key|member|project|user>
```

### `spechatch incubator audit`

Visualizza gli eventi recenti di audit autenticazione e amministrazione dell'Incubator (superuser).

```bash
spechatch incubator audit [--limit LIMIT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--limit` `LIMIT` | Numero massimo di eventi di audit da recuperare (predefinito: 50). |
| `--json` | Emette output JSON. |

### `spechatch incubator init`

Genera un Dockerfile basato su PyPI e un .dockerignore per l'auto-hosting dell'Incubator.

```bash
spechatch incubator init [--path DIR] [--filename NAME] [--version VER] [--force]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--path` `DIR` | Directory di destinazione per i file Docker generati (predefinito: directory di lavoro corrente). |
| `--filename` `NAME` | Nome del Dockerfile da creare (predefinito: Dockerfile; es. Dockerfile.spechatch). |
| `--version` `VER` | Fissa la versione PyPI di spechatch nel Dockerfile (predefinito: versione installata; oppure 'latest'). |
| `--force` | Sovrascrive Dockerfile e .dockerignore esistenti se presenti. |

### `spechatch incubator key`

Gestisce le API key dell'Incubator (shk_*).

```bash
spechatch incubator key <create|list|revoke>
```

#### `spechatch incubator key create`

Genera una nuova API key (mostrata una sola volta).

```bash
spechatch incubator key create <user> [--name NAME] [--actor-type {human|agent|ci}] [--scopes SCOPES] [--expires-days EXPIRES_DAYS] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `user` | ID utente (usr_*) o username. |
| `--name` `NAME` | *(obbligatorio)* Etichetta descrittiva per la API key. |
| `--actor-type` `human`/`agent`/`ci` | Tipo di attore (predefinito: human; le approvazioni richiedono human). |
| `--scopes` `SCOPES` | Sottoinsieme opzionale di scope separati da virgole (es. projects:create). |
| `--expires-days` `EXPIRES_DAYS` | Scadenza opzionale della chiave in giorni (1-365). |
| `--json` | Emette output JSON. |

#### `spechatch incubator key list`

Elenca le API key di un utente.

```bash
spechatch incubator key list <user> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `user` | ID utente (usr_*) o username. |
| `--json` | Emette output JSON. |

#### `spechatch incubator key revoke`

Revoca immediatamente una API key.

```bash
spechatch incubator key revoke <key_id>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key_id` | ID della API key (key_*). |

### `spechatch incubator member`

Gestisce le appartenenze RBAC per progetto (maintainer+/owner/superuser).

```bash
spechatch incubator member <add|list|remove>
```

#### `spechatch incubator member add`

Assegna o aggiorna il ruolo di un utente su un progetto.

```bash
spechatch incubator member add <project> <user> [--role {owner|maintainer|developer|viewer}] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `project` | Slug del progetto. |
| `user` | ID utente (usr_*) o username. |
| `--role` `owner`/`maintainer`/`developer`/`viewer` | *(obbligatorio)* Ruolo a livello di progetto da concedere. |
| `--json` | Emette output JSON. |

#### `spechatch incubator member list`

Elenca i membri di un progetto.

```bash
spechatch incubator member list <project> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `project` | Slug del progetto. |
| `--json` | Emette output JSON. |

#### `spechatch incubator member remove`

Rimuove un utente da un progetto.

```bash
spechatch incubator member remove <project> <user>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `project` | Slug del progetto. |
| `user` | ID utente (usr_*) o username. |

### `spechatch incubator project`

Gestisce i progetti dell'Incubator.

```bash
spechatch incubator project <activate|create|deactivate|list|show|update>
```

#### `spechatch incubator project activate`

Riattiva un progetto archiviato (owner/superuser).

```bash
spechatch incubator project activate <slug> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `slug` | Slug del progetto. |
| `--json` | Emette output JSON. |

#### `spechatch incubator project create`

Crea un nuovo progetto (superuser).

```bash
spechatch incubator project create <slug> [--name NAME] [--description DESCRIPTION] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `slug` | Slug univoco minuscolo del progetto (es. my-app). |
| `--name` `NAME` | Nome visualizzato (predefinito: slug). |
| `--description` `DESCRIPTION` | Descrizione opzionale del progetto. |
| `--json` | Emette output JSON. |

#### `spechatch incubator project deactivate`

Disattiva/archivia un progetto (owner/superuser).

```bash
spechatch incubator project deactivate <slug> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `slug` | Slug del progetto. |
| `--json` | Emette output JSON. |

#### `spechatch incubator project list`

Elenca i progetti accessibili.

```bash
spechatch incubator project list [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--json` | Emette output JSON. |

#### `spechatch incubator project show`

Mostra i dettagli di un progetto.

```bash
spechatch incubator project show <slug> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `slug` | Slug del progetto. |
| `--json` | Emette output JSON. |

#### `spechatch incubator project update`

Aggiorna nome, descrizione o stato di un progetto (owner/superuser).

```bash
spechatch incubator project update <slug> [--name NAME] [--description DESCRIPTION] [--active] [--inactive] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `slug` | Slug del progetto. |
| `--name` `NAME` | Nome visualizzato aggiornato. |
| `--description` `DESCRIPTION` | Descrizione aggiornata. |
| `--active` | Contrassegna il progetto come attivo. |
| `--inactive` | Contrassegna il progetto come inattivo. |
| `--json` | Emette output JSON. |

### `spechatch incubator user`

Gestisce gli account utente dell'Incubator (superuser).

```bash
spechatch incubator user <activate|create|deactivate|list|update>
```

#### `spechatch incubator user activate`

Attiva un account utente disattivato.

```bash
spechatch incubator user activate <user> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `user` | ID utente (usr_*) o username. |
| `--json` | Emette output JSON. |

#### `spechatch incubator user create`

Crea un nuovo account utente.

```bash
spechatch incubator user create <username> [--full-name FULL_NAME] [--role {member|superuser}] [--password PASSWORD] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `username` | Username univoco. |
| `--full-name` `FULL_NAME` | Nome visualizzato opzionale. |
| `--role` `member`/`superuser` | Ruolo utente globale (predefinito: member). |
| `--password` `PASSWORD` | Password iniziale (richiesta in modo sicuro tramite getpass se omessa). |
| `--json` | Emette output JSON. |

#### `spechatch incubator user deactivate`

Disattiva un account utente (blocca la disattivazione dell'ultimo superuser attivo).

```bash
spechatch incubator user deactivate <user> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `user` | ID utente (usr_*) o username. |
| `--json` | Emette output JSON. |

#### `spechatch incubator user list`

Elenca tutti gli account utente.

```bash
spechatch incubator user list [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--json` | Emette output JSON. |

#### `spechatch incubator user update`

Aggiorna profilo, ruolo o stato di un utente.

```bash
spechatch incubator user update <user> [--full-name FULL_NAME] [--role {member|superuser}] [--active] [--inactive] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `user` | ID utente (usr_*) o username. |
| `--full-name` `FULL_NAME` | Nome visualizzato aggiornato. |
| `--role` `member`/`superuser` | Ruolo globale aggiornato. |
| `--active` | Contrassegna l'utente come attivo. |
| `--inactive` | Contrassegna l'utente come inattivo. |
| `--json` | Emette output JSON. |

**Esempi:**

```bash
# Genera Dockerfile.spechatch accanto a un Dockerfile di progetto esistente.
spechatch incubator init --filename Dockerfile.spechatch

# Crea un nuovo account utente Incubator (solo superuser).
spechatch incubator user create alice --role member

# Genera una API key una tantum shk_* per alice.
spechatch incubator key create alice --name laptop --actor-type human

# Crea un nuovo progetto sull'Incubator (solo superuser).
spechatch incubator project create billing --name 'Billing API'

# Assegna ad alice il ruolo developer sul progetto billing.
spechatch incubator member add billing alice --role developer

# Ispeziona i 25 eventi più recenti di audit auth/admin (solo superuser).
spechatch incubator audit --limit 25
```

**File rilevanti:**

- `Dockerfile` — Immagine container non-root basata su PyPI generata da `incubator init`.
- `.dockerignore` — Esclude VCS, virtualenv e segreti locali .env dalle build.

**Codici di uscita:** `0` Operazione riuscita. · `1` Permesso negato (403), conflitto (409), argomenti non validi o server non raggiungibile.

**Vedi anche:** [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch init`

Genera spechatch.project.yml nella root del repository con percorsi, tipi di spec, contatori monotonici, locale BCP 47 predefinito, stati, target agenti e, facoltativamente, test runner ed entrypoint Makefile rilevati automaticamente.

```bash
spechatch init [--scan] [--force] [--project PROJECT] [--lang INIT_LANG] [--auto-packs] [--packs NAMES]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--scan` | Scansiona il repository per pre-popolare metadati di progetto, runner ed entrypoint. |
| `--force` | Sovrascrive uno spechatch.project.yml esistente. |
| `--project` `PROJECT` | Slug esplicito del progetto (predefinito: nome rilevato o nome directory). |
| `--lang` `INIT_LANG` | Locale predefinito del progetto scritto in spechatch.project.yml (en-US, es-ES, it-IT, fr-FR, de-DE). |
| `--auto-packs` | Abilita automaticamente i rule pack Tier 2 rilevati dallo stack (da usare con --scan). |
| `--packs` `NAMES` | Skill o rule pack inclusi, separati da virgole, da abilitare in spechatch.project.yml. |

**Esempi:**

```bash
# Scansiona il repository per linguaggi, target Makefile e test runner per pre-popolare la configurazione.
spechatch init --scan

# Crea spechatch.project.yml con slug 'acme-api' e template in italiano (it-IT).
spechatch init --project acme-api --lang it-IT
```

**File rilevanti:**

- `spechatch.project.yml` — File principale di configurazione del repository.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch constitute`](#spechatch-constitute), [`spechatch agents`](#spechatch-agents), [`spechatch create`](#spechatch-create)

---

## `spechatch inspect`

Ispeziona una o tutte le specifiche per verificare la conformità strutturale rispetto ai template configurati (rispettando prima gli override personalizzati in paths.templates_dir, poi i template localizzati integrati). Verifica gli artefatti fratelli richiesti, le chiavi del frontmatter, i titoli delle sezioni H2 (normalizzando la numerazione opzionale) e il testo boilerplate del template non compilato.

```bash
spechatch inspect [SPEC_ID] [--kind KIND] [--active-only] [--strict] [--lang LANG] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | ID spec opzionale/i da ispezionare (separati da spazi o virgole). Ispeziona tutto se omesso. |
| `--kind` `KIND` | Filtra l'ispezione a un tipo specifico di spec (es. spec, bugfix, hotfix, epic). |
| `--active-only` | Salta le spec terminali/chiuse (done, archived, rejected, deprecated). |
| `--strict` | Tratta i warning (come segnaposto del template non compilati) come errori. |
| `--lang` `LANG` | Sovrascrive il locale del template per l'ispezione (es. en-US, it-IT, es-ES, fr-FR, de-DE). |
| `--json` | Emette il report di conformità del template in JSON leggibile da macchina. |

**Esempi:**

```bash
# Ispeziona la spec 000055 rispetto al suo template configurato.
spechatch inspect 000055

# Ispeziona tutte le spec non chiuse e fallisce su warning come segnaposto non compilati.
spechatch inspect --active-only --strict

# Ispeziona tutte le spec bugfix ed emette output JSON strutturato di conformità.
spechatch inspect --kind bugfix --json
```

**File rilevanti:**

- `.spechatch/templates/` — Override opzionali dei template di progetto verificati prima di quelli integrati.
- `specs/` — File di specifica controllati per la conformità al template.

**Codici di uscita:** `0` Tutte le spec ispezionate sono conformi ai rispettivi template configurati. · `1` Una o più spec presentano errori di conformità al template, oppure ID spec sconosciuto.

**Vedi anche:** [`spechatch clarify`](#spechatch-clarify), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch install-hooks`

Installa o disinstalla uno shim gestito .git/hooks/pre-commit (supporta sia repository standard sia git worktree) che esegue 'spechatch verify --staged' prima di ogni commit.

```bash
spechatch install-hooks [--force] [--uninstall]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--force` | Sovrascrive un hook pre-commit non gestito esistente. |
| `--uninstall` | Rimuove l'hook pre-commit gestito. |

**Esempi:**

```bash
# Installa l'hook pre-commit di verifica gestito.
spechatch install-hooks

# Rimuove in modo pulito l'hook pre-commit gestito.
spechatch install-hooks --uninstall
```

**File rilevanti:**

- `.git/hooks/pre-commit` — Script hook pre-commit gestito.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch lessons`

Gestisce la memoria retrospettiva Git-first delle Lessons Learned (`paths.lessons_dir`, predefinito `specs/lessons/LL-0001-<slug>.md`). Registra insidie reali del codebase, cause radice e guardrail di prevenzione associati a glob di file così che `spechatch_context`, `spechatch search`, `spechatch verify`, `specs/ROADMAP.md` e la Live Spec Board li mostrino automaticamente. Promuove le lezioni ricorrenti in regole `.agents/rules/` o decisioni `DEC-*` (richiede conferma esplicita o `--yes`).

```bash
spechatch lessons <add|list|promote|retire|show>
```

### `spechatch lessons add`

Registra una nuova lezione appresa retrospettiva (`LL-*`).

```bash
spechatch lessons add [--title TITLE] [--severity {low|medium|high|critical}] [--source-spec SPEC_ID] [--scope GLOB] [--tag TAG] [--error-signature ERROR_SIGNATURE] [--what-happened WHAT_HAPPENED] [--root-cause ROOT_CAUSE] [--prevention PREVENTION] [--verification VERIFICATION] [--author AUTHOR] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--title` `TITLE` | *(obbligatorio)* Titolo conciso della lezione. |
| `--severity` `low`/`medium`/`high`/`critical` | Gravità della lezione (predefinito: `medium`). |
| `--source-spec` `SPEC_ID` | ID della spec, bugfix o hotfix di origine (es. `HF-0027`). |
| `--scope` `GLOB` | Percorso relativo al repo o glob a cui si applica la lezione (ripetibile). |
| `--tag` `TAG` | Tag di categorizzazione (ripetibile). |
| `--error-signature` `ERROR_SIGNATURE` | Sottostringa opzionale o `'re:<pattern>'` per il matching degli errori JUnit. |
| `--what-happened` `WHAT_HAPPENED` | Riepilogo dell'incidente o insidia. |
| `--root-cause` `ROOT_CAUSE` | Causa radice tecnica. |
| `--prevention` `PREVENTION` | Guardrail o pattern concreto di prevenzione. |
| `--verification` `VERIFICATION` | Test o controllo che verifica la correzione. |
| `--author` `AUTHOR` | Handle dell'autore. |
| `--json` | Restituisce la lezione creata in formato JSON. |
| `--remote` | Sincronizza la lezione sul server Incubator. |
| `--local` | Mantiene la lezione solo in locale (salta auto-sync Incubator). |

### `spechatch lessons list`

Elenca le lezioni apprese (predefinito: solo attive).

```bash
spechatch lessons list [--status {active|promoted|retired|all}] [--severity {low|medium|high|critical}] [--tag TAG] [--path PATH] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--status` `active`/`promoted`/`retired`/`all` | Filtra per stato della lezione (predefinito: `active`). |
| `--severity` `low`/`medium`/`high`/`critical` | Filtra per gravità. |
| `--tag` `TAG` | Filtra per tag. |
| `--path` `PATH` | Mostra le lezioni il cui `scope` corrisponde a `PATH`. |
| `--json` | Restituisce le lezioni corrispondenti in JSON. |

### `spechatch lessons promote`

Promuove una lezione ricorrente a regola `.agents/rules/` o decisione `DEC-*`.

```bash
spechatch lessons promote <LL_ID> [--to {rule|decision}] [--yes] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `LL_ID` | ID lezione (es. `LL-0001`). |
| `--to` `rule`/`decision` | *(obbligatorio)* Destinazione della promozione: `'rule'` (`.agents/rules/`) o `'decision'` (`DEC-*`). |
| `--yes` | Conferma in modo non interattivo la scrittura della regola o decisione promossa. |
| `--json` | Restituisce i metadati della lezione promossa in JSON. |
| `--remote` | Sincronizza la lezione sul server Incubator. |
| `--local` | Mantiene la lezione solo in locale (salta auto-sync Incubator). |

### `spechatch lessons retire`

Ritira una lezione appresa obsoleta.

```bash
spechatch lessons retire <LL_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `LL_ID` | ID lezione (es. `LL-0001`). |
| `--reason` `REASON` | Motivo opzionale del ritiro. |
| `--json` | Restituisce la lezione ritirata in JSON. |
| `--remote` | Sincronizza la lezione sul server Incubator. |
| `--local` | Mantiene la lezione solo in locale (salta auto-sync Incubator). |

### `spechatch lessons show`

Mostra tutti i dettagli e il corpo completo di una lezione appresa.

```bash
spechatch lessons show <LL_ID> [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `LL_ID` | ID lezione (es. `LL-0001`). |
| `--json` | Restituisce i dettagli della lezione in JSON. |

**Esempi:**

```bash
# Elenca tutte le lezioni attive nel repository.
spechatch lessons list

# Elenca le lezioni attive il cui scope corrisponde a un file specifico.
spechatch lessons list --path src/spechatch/incubator/database.py --json

# Registra una nuova lezione retrospettiva con scope (LL-0001).
spechatch lessons add --title "Publish SSE strictly after DB commit" --severity high --source-spec HF-0027 --scope "src/spechatch/incubator/**"

# Mostra metadati completi e corpo di una lezione.
spechatch lessons show LL-0001

# Promuove una lezione ricorrente in un file regola .agents/rules/.
spechatch lessons promote LL-0001 --to rule --yes

# Ritira una lezione obsoleta affinché non venga più proposta.
spechatch lessons retire LL-0001 --reason "Legacy code removed"
```

**File rilevanti:**

- `specs/lessons/LL-*.md` — Documenti standalone delle lezioni retrospettive (predefinito).
- `.spechatch/templates/lesson.md` — Template Markdown opzionale per le lezioni del progetto.

**Codici di uscita:** `0` Comando completato con successo. · `1` ID lezione sconosciuto, regex `error_signature` non valida, conferma mancante o errore di validazione.

**Vedi anche:** [`spechatch decisions`](#spechatch-decisions), [`spechatch search`](#spechatch-search), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch link`

Collega una o più specifiche SpecHatch a issue tracker esterni, pull/merge request, GitHub Projects, documenti di design o incident record direttamente nel frontmatter Markdown in Git (`links:`) senza alcuna API key esterna. Rileva automaticamente 13 provider integrati (`jira`, `github`, `gitlab`, `linear`, `azure-devops`, `shortcut`, `bitbucket`, `youtrack`, `confluence`, `notion`, `figma`, `sentry`, `pagerduty`) più URL personalizzati ed espande le abbreviazioni `trackers.<provider>.base_url` configurate in `spechatch.project.yml`.

```bash
spechatch link <add|list|remove>
```

### `spechatch link add`

Collega una o più spec a un URL esterno o a un'abbreviazione di tracker configurata.

```bash
spechatch link add <SPEC_ID... URL_OR_REF...> [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--relation {blocks|fixes|implements|references|tracks}] [--title TITLE] [--remote] [--local] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID... URL_OR_REF` | Uno o più ID spec seguiti dall'URL esterno o dalla chiave abbreviata configurata. |
| `--provider` `azure-devops`/…/`youtrack` | Sovrascrive il provider esterno rilevato (es. `jira`, `github`, `linear`, `custom`). |
| `--kind` `custom`/…/`project` | Sovrascrive il tipo di link rilevato (`issue`, `pr`, `mr`, `project`, `doc`, `design`, `incident`, `custom`). |
| `--relation` `blocks`/`fixes`/`implements`/`references`/`tracks` | Relazione semantica rispetto alla spec (predefinito: `tracks`). |
| `--title` `TITLE` | Titolo leggibile opzionale per il riferimento esterno. |
| `--remote` | Sincronizza i link aggiunti sul server Incubator configurato. |
| `--local` | Forza l'aggiornamento solo locale anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Emette output JSON leggibile da macchina. |

### `spechatch link list`

Elenca i link esterni di una spec o esegue una ricerca inversa delle spec per riferimento esterno.

```bash
spechatch link list [spec_id] [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--ref REF] [--remote] [--local] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `spec_id` | ID spec opzionale per filtrare (ometti per elencare o cercare su tutte le spec). |
| `--provider` `azure-devops`/…/`youtrack` | Filtra i link per provider. |
| `--kind` `custom`/…/`project` | Filtra i link per tipo. |
| `--ref` `REF` | Ricerca inversa delle spec collegate a uno specifico riferimento esterno (es. `PROJ-123`, `#42`). |
| `--remote` | Interroga i link su tutti i branch tramite il server Incubator configurato. |
| `--local` | Interroga solo il frontmatter Git locale (predefinito). |
| `--json` | Emette output JSON leggibile da macchina. |

### `spechatch link remove`

Rimuove un riferimento esterno collegato (per ref o URL) da una o più spec.

```bash
spechatch link remove <SPEC_ID... REF_OR_URL...> [--remote] [--local] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID... REF_OR_URL` | Uno o più ID spec seguiti dal riferimento esterno o URL da rimuovere. |
| `--remote` | Elimina i link corrispondenti sul server Incubator configurato. |
| `--local` | Forza la rimozione solo locale anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Emette output JSON leggibile da macchina. |

**Esempi:**

```bash
# Collega la spec 000042 a una issue GitHub con rilevamento automatico di provider, tipo e ref.
spechatch link add 000042 https://github.com/acme/app/issues/17

# Collega due spec contemporaneamente usando un'abbreviazione Jira configurata.
spechatch link add 000042 000043 PROJ-123 --relation implements

# Ricerca inversa di tutte le spec locali collegate al ticket Jira PROJ-123.
spechatch link list --ref PROJ-123

# Rimuove PROJ-123 dal frontmatter della spec 000042.
spechatch link remove 000042 PROJ-123
```

**Codici di uscita:** `0` Link aggiunto, rimosso o elencato correttamente. · `1` ID spec sconosciuto, URL non sicuro o abbreviazione tracker non riconosciuta.

**Vedi anche:** [`spechatch new`](#spechatch-new), [`spechatch config`](#spechatch-config), [`spechatch search`](#spechatch-search), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch understand`](#spechatch-understand)

---

## `spechatch man`

Renderizza, visualizza, installa o esporta dinamicamente pagine di manuale Unix roff/troff (spechatch(1) e spechatch-<command>(1)) o GitHub-Flavored Markdown (--markdown) derivati direttamente dal parser CLI live e da SpechatchSettings affinché la documentazione non si disallinei mai rispetto alla versione installata.

```bash
spechatch man [COMMAND] [--raw] [--install] [--markdown] [--dir PATH] [--output PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `COMMAND` | Nome opzionale del sottocomando (es. new, roadmap, secret). Ometti per spechatch(1). |
| `--raw` | Stampa il sorgente roff/troff grezzo della pagina man su stdout invece di aprire il pager. |
| `--install` | Installa localmente spechatch.1 e tutte le pagine man spechatch-<command>.1. |
| `--markdown` | Esporta il riferimento GitHub-Flavored Markdown (intera CLI o singolo COMMAND) su stdout o -o PATH. |
| `--dir` `PATH` | Directory di destinazione per --install (predefinito ~/.local/share/man/man1). |
| `-o`, `--output` `PATH` | Scrive l'output --markdown in PATH invece di stdout (es. docs/cli-reference.md). |

**Esempi:**

```bash
# Apre la pagina di manuale principale spechatch(1) nel pager man di sistema.
spechatch man
# Apre la pagina di manuale dedicata a 'spechatch new'.
spechatch man new

# Installa spechatch.1 e tutte le pagine spechatch-<cmd>.1 in ~/.local/share/man/man1.
spechatch man --install

# Esporta il riferimento CLI completo come GitHub-Flavored Markdown deterministico.
spechatch man --markdown -o docs/cli-reference.md

# Stampa su stdout il riferimento Markdown per un singolo comando ('spechatch ci').
spechatch man ci --markdown
```

**File rilevanti:**

- `~/.local/share/man/man1/` — Directory predefinita di installazione locale delle pagine man.
- `docs/cli-reference.md` — Target tipico quando si passa --markdown -o.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch init`](#spechatch-init), [`spechatch mcp`](#spechatch-mcp), [`spechatch ci`](#spechatch-ci)

---

## `spechatch mcp`

Avvia il server nativo Model Context Protocol (MCP) per agenti di coding AI (Antigravity, Cursor, Claude Code). Espone le risorse spechatch://constitution, spechatch://roadmap e spechatch://config più tool strutturati local-first e per Incubator. Richiede l'extra opzionale [mcp].

```bash
spechatch mcp [--transport {stdio|streamable-http}] [--host HOST] [--port PORT] [--profile {full|core}]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--transport` `stdio`/`streamable-http` | Modalità di trasporto MCP (predefinito: stdio). |
| `--host` `HOST` | Host di bind quando si usa --transport streamable-http (predefinito: 127.0.0.1). |
| `--port` `PORT` | Porta di bind quando si usa --transport streamable-http (predefinito: 8788). |
| `--profile` `full`/`core` | Profilo di esposizione dei tool MCP: `full` (predefinito, tutti i 11 tool) o `core` (5 tool essenziali: context, new_spec, clarify, verify, roadmap_sync). Sovrascrive `SPECHATCH_MCP_PROFILE`. |

**Esempi:**

```bash
# Avvia il server MCP su stdio (modalità standard per mcp_config.json dell'editor).
spechatch mcp

# Avvia il server MCP esponendo solo i 5 tool SDD essenziali.
spechatch mcp --profile core

# Avvia il server MCP su Streamable HTTP su localhost:8788.
spechatch mcp --transport streamable-http --host 127.0.0.1 --port 8788
```

**File rilevanti:**

- `~/.gemini/config/mcp_config.json` — Configurazione globale del server MCP di Antigravity.

**Codici di uscita:** `0` Server MCP terminato in modo pulito. · `1` Extra opzionale [mcp] non installato o configurazione fallita.

**Vedi anche:** [`spechatch agents`](#spechatch-agents), [`spechatch context`](#spechatch-context), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch new`

Genera una nuova specifica (spec, epic, bugfix, hotfix, brainstorm, nice-to-have o code-review) usando i contatori configurati, il locale BCP 47 attivo, eventuali override in .spechatch/templates/ e l'handle predefinito SPECHATCH_AUTHOR. Alloca ID sequenziali in locale per impostazione predefinita, atomicamente tramite l'Incubator con --remote, oppure ID DRAFT-* privi di collisioni con --offline.

```bash
spechatch new <kind> <title> [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--offline] [--remote] [--local] [--id ID] [--no-hooks]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `kind` | Tipo di spec (es. spec, epic, bugfix, hotfix, brainstorm). |
| `title` | Titolo leggibile della spec. |
| `--epic` `EPIC` | ID dell'epic di appartenenza (es. E-0001). |
| `--depends-on` `DEPENDS_ON` | ID delle spec upstream separati da virgole. |
| `--version` `SPEC_VERSION` | Versione SemVer target o rilasciata (es. 0.4.1). |
| `--author` `AUTHOR` | Handle dell'autore (predefinito: SPECHATCH_AUTHOR se impostato). |
| `--offline` | Alloca un ID non collidente DRAFT-YYYYMMDD-<slug> senza avanzare i contatori. |
| `--remote` | Alloca l'ID spec atomicamente dal server incubator configurato. |
| `--local` | Forza la creazione solo locale anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--id` `ID` | Override esplicito dell'ID spec. |
| `--no-hooks` | Salta gli hook before-spec e after-spec configurati. |

**Esempi:**

```bash
# Genera una spec multi-file (specification.md, plan.md, tasks.md) con il prossimo ID locale.
spechatch new spec "OAuth2 PKCE Login"

# Alloca un ID sequenziale atomico BUG-* dall'Incubator e fa upsert immediatamente.
spechatch new bugfix "Fix null pointer in parser" --remote

# Crea una spec offline in spagnolo DRAFT-* da riconciliare in seguito con 'spechatch sync'.
spechatch --lang es-ES new spec "Pagos con Tarjeta" --offline
```

**File rilevanti:**

- `specs/` — Directory predefinita per le spec generate.
- `.spechatch/templates/` — Override opzionali dei template Markdown locali al progetto.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch sync`](#spechatch-sync), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch ping`

Alias conciso per 'spechatch healthcheck'. Verifica il server Incubator in esecuzione e il relativo database (SELECT 1) su SPECHATCH_URL, oppure esegue ping diretto su SPECHATCH_DATABASE_URL quando viene passato --db.

```bash
spechatch ping [--db] [--timeout TIMEOUT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--db` | Esegue un ping diretto su SPECHATCH_DATABASE_URL (SELECT 1) senza richiedere un server in esecuzione. |
| `--timeout` `TIMEOUT` | Timeout della richiesta HTTP in secondi (predefinito: 15.0 per risvegli DB scale-to-zero). |
| `--json` | Stampa i risultati dell'healthcheck come JSON leggibile da macchina. |

**Esempi:**

```bash
# Controlla la salute HTTP + database dell'Incubator e mostra la latenza di round-trip.
spechatch ping

# Risveglia e verifica direttamente un database scale-to-zero (es. Neon) senza server.
spechatch ping --db
```

**Codici di uscita:** `0` Il target ha risposto in stato healthy. · `1` Target non raggiungibile, degradato o extra [incubator] mancante per --db.

**Vedi anche:** [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch serve`](#spechatch-serve)

---

## `spechatch promote`

Promuove una spec di ideazione ('brainstorm' BS-* o 'nice-to-have' NTH-*) in una 'spec' o 'epic' completa ed eseguibile preservando il documento sorgente e l'intera traccia di audit. Aggiunge collegamenti incrociati promoted_from/promoted_to, accoda un riferimento Origin alla nuova spec, contrassegna la spec sorgente come completata e sincronizza specs/ROADMAP.md (più allocazione ID e upsert opzionali sull'Incubator con --remote).

```bash
spechatch promote <spec_id> [--to {spec|epic}] [--title TITLE] [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--remote] [--local] [--id ID] [--force] [--no-hooks]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `spec_id` | ID della spec sorgente brainstorm o nice-to-have (es. BS-0001, NTH-0001). |
| `--to` `spec`/`epic` | Tipo di spec di destinazione: spec (predefinito) o epic. |
| `--title` `TITLE` | Override opzionale del titolo per la spec promossa (predefinito: titolo sorgente). |
| `--epic` `EPIC` | ID dell'epic di appartenenza (es. E-0001). |
| `--depends-on` `DEPENDS_ON` | ID delle spec upstream separati da virgole. |
| `--version` `SPEC_VERSION` | Versione SemVer target (es. 0.27.0). |
| `--author` `AUTHOR` | Handle dell'autore (predefinito: SPECHATCH_AUTHOR o autori della sorgente). |
| `--remote` | Alloca atomicamente l'ID di destinazione dall'incubator e fa upsert di entrambe le spec. |
| `--local` | Forza la promozione solo locale anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--id` `ID` | Override esplicito dell'ID della spec di destinazione. |
| `--force` | Consente di ripromuovere una spec che ha già promoted_to impostato. |
| `--no-hooks` | Salta gli hook after-spec configurati. |

**Esempi:**

```bash
# Promuove il brainstorm BS-0001 a una spec multi-artefatto completa e sincronizza ROADMAP.md.
spechatch promote BS-0001 --version 0.27.0

# Promuove il nice-to-have NTH-0002 a un epic con allocazione remota atomica dell'ID.
spechatch promote NTH-0002 --to epic --remote

# Ripromuove BS-0001 con un titolo personalizzato anche se già promosso in precedenza.
spechatch promote BS-0001 --title "Optional Agent Packs Phase A" --force
```

**Codici di uscita:** `0` Spec sorgente promossa e ROADMAP.md sincronizzata. · `1` Spec non trovata, tipo non promovibile, già promossa senza --force o errore remoto.

**Vedi anche:** [`spechatch new`](#spechatch-new), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch resolve`

Risolve in modo deterministico i conflitti SDD post-merge in repository standalone o multi-branch: rinumera gli ID spec duplicati (mantenendo la spec più vecchia o quella indicata con --keep), rigenera specs/ROADMAP.md in conflitto e segnala eventuali file spec che contengono marker di conflitto Git irrisolti nel testo senza modificarli.

```bash
spechatch resolve [--dry-run] [--keep PATH] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dry-run` | Anteprima della rinumerazione pianificata e della rigenerazione della roadmap senza scrivere file. |
| `--keep` `PATH` | Percorso della spec che deve mantenere il proprio ID originale nella risoluzione di un duplicato (ripetibile). |
| `--json` | Emette il report di risoluzione in JSON leggibile da macchina. |

**Esempi:**

```bash
# Anteprima della rinumerazione degli ID duplicati e della rigenerazione della roadmap pianificate.
spechatch resolve --dry-run

# Risolve l'ID duplicato 000005 mantenendo specs/000005-search su 000005.
spechatch resolve --keep specs/000005-search
```

**File rilevanti:**

- `specs/ROADMAP.md` — Rigenerata in modo pulito quando in conflitto o in deriva.

**Codici di uscita:** `0` Repository pulito oppure tutti i conflitti di ID duplicati e roadmap sono stati risolti. · `1` Restano marker di conflitto Git irrisolti nel testo dei file spec, oppure errore di configurazione.

**Vedi anche:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch sync`](#spechatch-sync)

---

## `spechatch revalidate`

Aggiorna gli `upstream_hashes` registrati nel frontmatter YAML delle spec a valle dopo aver revisionato le modifiche alle spec a monte dichiarate in `depends_on:`. Azzera gli avvisi `needs_revalidation` in `spechatch verify`, `spechatch_context`, `specs/ROADMAP.md` e nella Live Spec Board senza toccare branch non correlati.

```bash
spechatch revalidate [SPEC_ID] [--all-stale] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | ID delle spec da rivalidare (es. `000042`). |
| `--all-stale` | Rivalida tutte le spec attualmente contrassegnate come da rivalidare. |
| `--json` | Restituisce gli ID delle spec rivalidate e gli hash aggiornati in JSON. |

**Esempi:**

```bash
# Aggiorna upstream_hashes sulla spec 000042 e sincronizza specs/ROADMAP.md.
spechatch revalidate 000042

# Rivalida tutte le spec attualmente obsolete e stampa un riepilogo JSON.
spechatch revalidate --all-stale --json
```

**File rilevanti:**

- `specs/**/specification.md` — Frontmatter YAML delle spec a valle (`upstream_hashes`).

**Codici di uscita:** `0` Rivalidazione completata con successo. · `1` ID spec sconosciuto o frontmatter non valido.

**Vedi anche:** [`spechatch revise`](#spechatch-revise), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch revise`

Apre una nuova revisione vivente della specifica (rev + 1) con un Change Delta strutturato (Added / Modified / Removed) sull'Incubator, accoda la sezione Change Delta al file Markdown locale della spec (salvo --no-local-delta) e riapre una spec 'done' riportandola a 'in_progress'.

```bash
spechatch revise <spec_id> [--summary SUMMARY] [--added ADDED] [--modified MODIFIED] [--removed REMOVED] [--no-local-delta]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `spec_id` | ID della spec da revisionare. |
| `--summary` `SUMMARY` | *(obbligatorio)* Riepilogo della revisione. |
| `--added` `ADDED` | Requisito aggiunto. |
| `--modified` `MODIFIED` | Requisito modificato. |
| `--removed` `REMOVED` | Requisito rimosso. |
| `--no-local-delta` | Non accoda la sezione Change Delta al file markdown locale. |

**Esempi:**

```bash
# Registra il delta di revisione sull'Incubator e lo accoda alla spec 000012.
spechatch revise 000012 --summary "Add rate limiting" --added "100 req/min limit"

# Registra la revisione sull'Incubator senza modificare il Markdown locale.
spechatch revise 000012 --summary "Clarify retry policy" --modified "Exponential backoff" --no-local-delta
```

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch approve`](#spechatch-approve), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch retro`

Genera un report di retrospettiva deterministico e offline-first per sprint, release o epic (Markdown, JSON o testo) dai dati locali del ciclo di vita SDD: delivery e rapporto difetti, punti di attrito (stalli del repair loop, revisioni post-merge `Change Delta`, spec bloccate/obsolete), memoria `DEC-*`/`LL-*` raccolta e difetti privi di lezioni retrospettive.

```bash
spechatch retro [--since SINCE] [--from DATE_FROM] [--to DATE_TO] [--epic EPIC] [--format {markdown|json|text}] [--output OUTPUT] [--config CONFIG]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--since` `SINCE` | Finestra temporale relativa (es. `7d`, `2w`, `1m`). Mutuamente esclusiva con `--from`. |
| `--from` `DATE_FROM` | Data iniziale (`YYYY-MM-DD`, inclusa). |
| `--to` `DATE_TO` | Data finale (`YYYY-MM-DD`, inclusa). |
| `--epic` `EPIC` | Filtra la retrospettiva su un singolo epic ID (es. `E-0009`). |
| `--format` `markdown`/`json`/`text` | Formato output: `markdown` (default), `json` o `text`. |
| `-o`, `--output` `OUTPUT` | Scrive il report su file invece che su stdout. |
| `--config` `CONFIG` | Percorso di `spechatch.project.yml`. |

**Esempi:**

```bash
# Genera una retrospettiva Markdown degli ultimi 14 giorni.
spechatch retro --since 14d

# Emette una retrospettiva JSON per l'epic E-0009.
spechatch retro --epic E-0009 --format json

# Salva la retrospettiva mensile in reports/retro.md.
spechatch retro --since 1m -o reports/retro.md
```

**Codici di uscita:** `0` Report generato con successo. · `1` Errore di configurazione o argomenti data/filtro non validi.

**Vedi anche:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch decisions`](#spechatch-decisions), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch roadmap`

Renderizza o confronta in modo deterministico paths.roadmap_file (predefinito specs/ROADMAP.md) raggruppato per tipo di spec (Epics, Specs, Bugfixes, Hotfixes, ecc.) nel locale BCP 47 attivo. Passa --remote su 'roadmap sync' per fare anche upsert di tutte le spec locali nel database dell'Incubator, e combinalo con --prune (maintainer+) per rimuovere le righe orfane del ledger remoto e riconciliare con Git i contatori per tipo dell'Incubator.

```bash
spechatch roadmap <diff|sync>
```

### `spechatch roadmap diff`

Controlla la deriva tra le spec su disco e il file roadmap.

```bash
spechatch roadmap diff
```

### `spechatch roadmap summarize`

Genera un report riepilogativo orientato al pubblico delle specifiche implementate e attive.

```bash
spechatch roadmap summarize [--audience {engineering|stakeholders}] [--format {markdown|html|json|text|csv}] [--from YYYY-MM-DD] [--since DURATION] [--to YYYY-MM-DD] [--status STATUS] [--epic EPIC_ID] [--sort {newest|oldest}] [--mode {chronological|grouped}] [--output PATH] [--notify] [--webhook WEBHOOK_ID] [--webhook-url URL] [--webhook-format {json|slack|discord|teams}] [--webhook-secret SECRET]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--audience` `engineering`/`stakeholders` | Pubblico target: `engineering` (predefinito) o `stakeholders`. |
| `--format` `markdown`/`html`/`json`/`text`/`csv` | Formato di output: `markdown` (predefinito), `html`, `json`, `text` o `csv`. |
| `--from` `YYYY-MM-DD` | Data iniziale inclusiva (`YYYY-MM-DD`) sulla data di aggiornamento/creazione della spec. |
| `--since` `DURATION` | Finestra iniziale relativa (es. `7d`, `2w`, `1m`); mutualmente esclusiva con `--from`. |
| `--to` `YYYY-MM-DD` | Data finale inclusiva (`YYYY-MM-DD`) sulla data di aggiornamento/creazione della spec. |
| `--status` `STATUS` | Filtra per stato (ripetibile o separato da virgola, es. `--status done`). |
| `--epic` `EPIC_ID` | Filtra il report a un epic specifico e alle sue spec figlie (es. `E-0003`). |
| `--sort` `newest`/`oldest` | Ordina specifiche ed evidenze webhook per data/ID: `newest` o `oldest` (i webhook usano `newest` come predefinito). |
| `--mode` `chronological`/`grouped` | Layout delle evidenze webhook: `chronological` (predefinito, elenco unico ordinato per data) o `grouped` (Shipped Epics + Recent Highlights). |
| `-o`, `--output` `PATH` | Scrive il report generato in `PATH` invece che su stdout. |
| `--notify` | Invia un evento `roadmap.summarized` ai webhook dell'Incubator corrispondenti. |
| `--webhook` `WEBHOOK_ID` | Invia a un singolo webhook registrato sull'Incubator (richiede `--notify`; evita il fan-out su `*`). |
| `--webhook-url` `URL` | Invio standalone Git-only: esegue POST diretto della sintesi a un URL webhook (senza Incubator). |
| `--webhook-format` `json`/`slack`/`discord`/`teams` | Formato payload per l'invio standalone `--webhook-url` (predefinito: `json`). |
| `--webhook-secret` `SECRET` | Segreto opzionale per firma HMAC-SHA256 (`X-SpecHatch-Signature-256`) con `--webhook-url`. |

### `spechatch roadmap sync`

Scrive il file roadmap deterministico.

```bash
spechatch roadmap sync [--dry-run] [--remote] [--local] [--prune] [--changelog] [--no-changelog]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dry-run` | Anteprima del diff della roadmap senza scrivere su disco. |
| `--remote` | Fa anche upsert di tutte le spec locali nel ledger del database incubator. |
| `--local` | Aggiorna solo il ROADMAP.md locale, anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--prune` | Elimina le righe spec orfane dell'Incubator e riconcilia gli SpecCounter per allinearli a Git (richiede --remote o auto-sync). |
| `--changelog` | Rigenera anche paths.changelog_file dalle spec completate (sovrascrive changelog.auto_sync). |
| `--no-changelog` | Salta la rigenerazione automatica di CHANGELOG.md anche quando changelog.auto_sync è true. |

**Esempi:**

```bash
# Aggiorna in modo deterministico specs/ROADMAP.md da tutte le spec su disco.
spechatch roadmap sync

# Aggiorna specs/ROADMAP.md e fa upsert dei metadati di ogni spec nell'Incubator.
spechatch roadmap sync --remote

# Anteprima delle righe orfane del ledger Incubator e dei reset dei contatori senza modificare lo stato remoto.
spechatch roadmap sync --remote --prune --dry-run

# Fa upsert delle spec locali, elimina le righe orfane del ledger remoto e riconcilia i contatori dell'Incubator.
spechatch roadmap sync --remote --prune

# Esce con 0 se specs/ROADMAP.md corrisponde al disco, altrimenti stampa un diff unificato ed esce con 1.
spechatch roadmap diff

# Invia un evento roadmap.summarized ai webhook dell'Incubator corrispondenti (oppure passa --webhook ID per un solo canale).
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# Invio standalone Git-only: esegue POST diretto di una Adaptive Card Teams senza server Incubator.
spechatch roadmap summarize --since 7d --audience stakeholders --webhook-url https://hooks.example.com --webhook-format teams
```

**File rilevanti:**

- `specs/ROADMAP.md` — Tabella roadmap generata in modo deterministico.

**Codici di uscita:** `0` Roadmap sincronizzata o già aggiornata. · `1` Rilevata deriva nella roadmap ('diff') oppure sincronizzazione Incubator fallita.

**Vedi anche:** [`spechatch new`](#spechatch-new), [`spechatch verify`](#spechatch-verify), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch rules`

Elenca o sincronizza i rule pack SDD inclusi (spechatch-core, gitflow, quality-gate, release), le regole degli entrypoint di comando canonici, i mirror Cursor .cursor/rules/*.mdc, CLAUDE.md di Claude Code e AGENTS.md di Codex.

```bash
spechatch rules <add|catalog|list|remove|sync>
```

### `spechatch rules add`

Abilita una o più regole incluse in spechatch.project.yml.

```bash
spechatch rules add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da abilitare. |
| `--sync` | Renderizza e sincronizza immediatamente i file appena abilitati. |
| `--global` | Installa gli skill inclusi nelle directory globali utente degli IDE (senza bisogno di `spechatch.project.yml`). |
| `--ide` `CSV` | Target IDE globali per `--global`: `auto`, `all`, oppure lista separata da virgole `antigravity,claude,cursor,codex` (predefinito: `auto`). |
| `--target-dir` `PATH` | Directory di destinazione esplicita per l'installazione globale con `--global`. |
| `--force` | Sovrascrive file esistenti non gestiti durante l'uso di `--global`. |
| `--dry-run` | Anteprima delle installazioni globali pianificate senza scrivere file. |

### `spechatch rules catalog`

Esplora le regole incluse disponibili per tier.

```bash
spechatch rules catalog [--tier {core|methodology|tooling|custom}]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro tier opzionale (core, methodology, tooling o custom). |

### `spechatch rules list`

Mostra lo stato di sincronizzazione delle regole configurate.

```bash
spechatch rules list
```

### `spechatch rules remove`

Disabilita una o più regole incluse in spechatch.project.yml.

```bash
spechatch rules remove <NAME...>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da disabilitare. |

### `spechatch rules sync`

Renderizza e sincronizza le regole configurate.

```bash
spechatch rules sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dry-run` | Mostra le azioni pianificate senza modificare alcun file. |
| `--diff` | Mostra i diff unificati senza modificare alcun file. |
| `--force` | Sovrascrive i file non gestiti esistenti. |
| `--targets` `TARGETS` | Override opzionale separato da virgole dei target IDE quando agents.compiler.enabled è true (es. cursor,claude). |

**Esempi:**

```bash
# Mostra lo stato di sincronizzazione per tutti i target di regole configurati.
spechatch rules list

# Anteprima delle creazioni, aggiornamenti e cancellazioni Cursor pianificate per le regole senza scrivere.
spechatch rules sync --dry-run
```

**File rilevanti:**

- `.agents/rules/` — File delle regole Antigravity.
- `.cursor/rules/` — Regole .mdc replicate per Cursor.

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch skills`](#spechatch-skills), [`spechatch agents`](#spechatch-agents)

---

## `spechatch sandbox`

Compila la policy `sandbox:` canonica dichiarata in `spechatch.project.yml` in file nativi deterministici e zero-token di sandbox e ignore per Claude Code (`.claude/settings.json`), Cursor (`.cursor/sandbox.json`), OpenAI Codex CLI (`.codex/config.toml`), JetBrains / IntelliJ (`.aiignore` e `--global` opzionale `~/.junie/allowlist.json`) e VS Code (`.vscode/settings.json`). Supporta anteprime `--dry-run`, rilevamento deriva `--check` e `sandbox targets`.

```bash
spechatch sandbox <compile|sync|targets>
```

### `spechatch sandbox compile`

Compila la policy `sandbox:` da `spechatch.project.yml` nelle configurazioni IDE.

```bash
spechatch sandbox compile [--target TARGET] [--dry-run] [--check] [--global] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--target` `TARGET` | IDE target da compilare (ripetibile: claude-code, cursor, codex, jetbrains, vscode). |
| `--dry-run` | Mostra i diff unificati senza scrivere file. |
| `--check` | Esce con 1 se un file sandbox compilato presenta deriva (nessuna scrittura). |
| `--global` | Unisce anche file globali opt-in (es. `~/.junie/allowlist.json` per jetbrains). |
| `--json` | Emette output JSON strutturato. |

### `spechatch sandbox sync`

Alias di `sandbox compile`.

### `spechatch sandbox targets`

Elenca i target sandbox IDE supportati e il relativo supporto delle capacità.

```bash
spechatch sandbox targets [--json]
```

**Esempi:**

```bash
spechatch sandbox targets
spechatch sandbox compile --dry-run
spechatch sandbox compile
spechatch sandbox compile --check
spechatch sandbox compile --target jetbrains --global
```

---

## `spechatch search`

Ricerca full-text locale deterministica e senza dipendenze su tutte le spec del progetto (`specification.md`, `plan.md`, `tasks.md`, `EPIC.md`, bugfix, hotfix, brainstorm, nice-to-have) e sulle decisioni architetturali `DEC-*` (incluse scelta, motivazione, alternative scartate e glob di ambito). Utilizza BM25 pesato per campo con boost su ID esatti e frasi, deduplicando le spec multi-file a un solo risultato migliore per record.

```bash
spechatch search <query...> [--kind KIND] [--status STATUS] [--epic EPIC] [--section SECTION] [--limit LIMIT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `query` | Parole chiave, frasi o ID da cercare nelle spec e decisioni locali. |
| `--kind` `KIND` | Filtra per tipo (ripetibile o separato da virgole, es. `spec,decision,bugfix`). |
| `--status` `STATUS` | Filtra per stato (ripetibile o separato da virgole, es. `draft,done,active`). |
| `--epic` `EPIC` | Filtra i risultati per uno specifico ID epic padre (es. `E-0004`). |
| `--section` `SECTION` | Filtra le corrispondenze nei titoli che contengono questo testo (es. `'Acceptance Criteria'`). |
| `--limit` `LIMIT` | Numero massimo di risultati ordinati da restituire (1–50, predefinito: 10). |
| `--json` | Emette output JSON leggibile da macchina. |

**Esempi:**

```bash
# Cerca in tutte le spec e decisioni locali e stampa snippet ordinati con posizione file.
spechatch search "webhook digest"

# Cerca solo nelle decisioni architetturali DEC-* (incluse le alternative scartate).
spechatch search "sqlite" --kind decision

# Filtra le corrispondenze per epic e stato ed emette output JSON strutturato.
spechatch search "sandbox" --epic E-0007 --status done --json

# Cerca solo nelle sezioni Acceptance Criteria, limitando a 5 risultati.
spechatch search "timeout" --section "Acceptance Criteria" --limit 5
```

**File rilevanti:**

- `specs/` — Specifiche locali e record spec a file singolo indicizzati su richiesta.
- `specs/decisions/` — File standalone di decisioni architetturali `DEC-*` indicizzati su richiesta.

**Codici di uscita:** `0` Ricerca completata correttamente (con zero o più corrispondenze). · `1` Query vuota, `--limit` o `--kind` non valido, oppure `spechatch.project.yml` mancante.

**Vedi anche:** [`spechatch ask`](#spechatch-ask), [`spechatch understand`](#spechatch-understand), [`spechatch decisions`](#spechatch-decisions), [`spechatch status`](#spechatch-status)

---

## `spechatch secret`

Gestisce la configurazione e i segreti SPECHATCH_* locali (.spechatch/.env) e globali utente (~/.config/spechatch/.env) con permessi chmod 0600, protezioni automatiche .gitignore, isolamento per progetto tramite secret_prefix e rimozione automatica degli spazi esterni in scrittura.

```bash
spechatch secret <delete|edit|get|list|put>
```

### `spechatch secret delete`

Rimuove una chiave segreta dallo store.

```bash
spechatch secret delete <key> [--local] [--shared]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Nome della chiave segreta da eliminare. |
| `--local` | Elimina da .spechatch/.env locale al repo invece che da ~/.config/spechatch/.env. |
| `--shared` | Elimina SPECHATCH_<KEY> condiviso senza prefisso anziché usare secret_prefix. |

### `spechatch secret edit`

Aggiorna una chiave segreta esistente (fallisce se mancante).

```bash
spechatch secret edit <key> [value] [--local] [--shared]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Nome della chiave segreta (es. API_KEY o SPECHATCH_API_KEY). |
| `value` | Valore del segreto (ometti per prompt). |
| `--local` | Salva in .spechatch/.env locale al repo invece che in ~/.config/spechatch/.env. |
| `--shared` | Salva come SPECHATCH_<KEY> condiviso senza prefisso anziché usare secret_prefix. |

### `spechatch secret get`

Visualizza un segreto salvato (mascherato per impostazione predefinita).

```bash
spechatch secret get <key> [--local] [--global] [--shared] [--reveal]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Nome della chiave segreta. |
| `--local` | Legge solo lo store locale al repo. |
| `--global` | Legge solo lo store globale utente. |
| `--shared` | Legge SPECHATCH_<KEY> condiviso senza prefisso anziché usare secret_prefix. |
| `--reveal` | Stampa il valore in chiaro. |

### `spechatch secret list`

Elenca i segreti salvati (mascherati per impostazione predefinita).

```bash
spechatch secret list [--local] [--global] [--reveal]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--local` | Elenca solo lo store locale al repo. |
| `--global` | Elenca solo lo store globale utente. |
| `--reveal` | Stampa i valori in chiaro. |

### `spechatch secret put`

Crea o aggiorna una chiave segreta (richiede il valore in modo sicuro se omesso).

```bash
spechatch secret put <key> [value] [--local] [--shared]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `key` | Nome della chiave segreta (es. API_KEY o SPECHATCH_API_KEY). |
| `value` | Valore del segreto (ometti per prompt). |
| `--local` | Salva in .spechatch/.env locale al repo invece che in ~/.config/spechatch/.env. |
| `--shared` | Salva come SPECHATCH_<KEY> condiviso senza prefisso anziché usare secret_prefix. |

**Esempi:**

```bash
# Richiede in modo sicuro (mascherato) e salva SPECHATCH_<PREFIX>_API_KEY in ~/.config/spechatch/.env.
spechatch secret put API_KEY

# Salva SPECHATCH_INCUBATOR_AUTO_SYNC=true locale al repo in .spechatch/.env.
spechatch secret put INCUBATOR_AUTO_SYNC true --local

# Mostra tutti i segreti globali e locali salvati con valori mascherati (passa --reveal per il testo in chiaro).
spechatch secret list
```

**File rilevanti:**

- `~/.config/spechatch/.env` — Store segreti globale utente (chmod 0600).
- `.spechatch/.env` — Store segreti locale al repo (auto-gitignored, chmod 0600).

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch admin`](#spechatch-admin), [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch security`

Esegue gli audit di sicurezza integrati Layer 1 per SDD e agenti AI (`security audit`) e gli scanner di sicurezza esterni configurati nel progetto Layer 2 (`security scan`) dichiarati sotto `security.scanners` in spechatch.project.yml. Supporta l'esportazione unificata in JSON e SARIF 2.1.0 per GitHub Code Scanning.

```bash
spechatch security <audit|scan>
```

### `spechatch security audit`

Scansiona spec, regole AI, configurazione del workspace e workflow CI alla ricerca di rischi di sicurezza.

```bash
spechatch security audit [--category {all|secrets|ai-rules|workspace|ci}] [--fail-on {critical|high|medium|low}] [--json] [--sarif] [--output PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--category` `all`/`secrets`/`ai-rules`/`workspace`/`ci` | Categoria di audit da eseguire (predefinito: all). |
| `--fail-on` `critical`/`high`/`medium`/`low` | Severità minima che provoca un codice di uscita diverso da zero (predefinito: high). |
| `--json` | Emette il report dell'audit di sicurezza in JSON leggibile da macchina. |
| `--sarif` | Emette un report SARIF 2.1.0 per GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Scrive l'output JSON o SARIF in PATH invece di stdout. |

### `spechatch security scan`

Esegue gli scanner di sicurezza esterni configurati in spechatch.project.yml.

```bash
spechatch security scan [--scanner NAME] [--include-audit] [--fail-on {critical|high|medium|low}] [--allow-missing] [--json] [--sarif] [--output PATH]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--scanner` `NAME` | Esegue solo gli scanner configurati indicati (ripetibile). |
| `--include-audit` | Unisce nel report di scansione i risultati dell'audit integrato Layer 1 `security audit`. |
| `--fail-on` `critical`/`high`/`medium`/`low` | Sovrascrive la soglia di severità `security.fail_on` (predefinito: valore in config o high). |
| `--allow-missing` | Non fa fallire l'esecuzione se il binario di uno scanner configurato non è installato. |
| `--json` | Emette il report della scansione di sicurezza in JSON leggibile da macchina. |
| `--sarif` | Emette un report SARIF 2.1.0 per GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Scrive l'output JSON o SARIF in PATH invece di stdout. |

**Esempi:**

```bash
# Esegue tutte e quattro le categorie integrate di audit di sicurezza e fallisce su risultati high o critical.
spechatch security audit

# Controlla .agents/, .cursor/, CLAUDE.md, AGENTS.md e specs/ per Unicode nascosti o curl|sh.
spechatch security audit --category ai-rules --fail-on medium

# Esegue gli scanner esterni configurati + audit Layer 1 ed esporta un report SARIF 2.1.0.
spechatch security scan --include-audit --sarif -o security.sarif

# Esegue un singolo scanner configurato ed emette risultati normalizzati in JSON.
spechatch security scan --scanner pip-audit --json
```

**File rilevanti:**

- `spechatch.project.yml` — Verificato per segreti in chiaro e contiene la configurazione `security.scanners`.
- `.github/workflows/*.yml` — Verificati per action non fissate a SHA e permessi write-all.
- `.agents/, .cursor/, specs/` — Verificati per Unicode nascosti e pipe shell non sicure.

**Codici di uscita:** `0` Nessun risultato pari o superiore alla soglia di severità --fail-on configurata. · `1` Risultati pari o superiori a --fail-on, binario scanner mancante o errore di configurazione.

**Vedi anche:** [`spechatch secret`](#spechatch-secret), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch ci`](#spechatch-ci)

---

## `spechatch serve`

Avvia il server Incubator stateless FastAPI + SQLModel (richiede l'extra opzionale `[incubator]`). Esegue automaticamente le migrazioni Alembic all'avvio su PostgreSQL/Neon, MySQL/MariaDB o SQLite locale. L'autenticazione Bearer API-key e l'RBAC sono abilitati per impostazione predefinita (`SPECHATCH_AUTH_ENABLED=true`); passa `--auth` per sovrascrivere esplicitamente `SPECHATCH_AUTH_ENABLED=false`, oppure passa `--allow-insecure-open-mode` per lo sviluppo locale individuale senza autenticazione. Rifiuta il bind non-loopback in modalità aperta a meno che non sia impostato `--allow-insecure-open-mode`.

```bash
spechatch serve [--host HOST] [--port PORT] [--reload] [--auth] [--allow-insecure-open-mode]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--host` `HOST` | Host di bind (predefinito 127.0.0.1). |
| `--port` `PORT` | Porta di bind (predefinito 8787). |
| `--reload` | Abilita il ricaricamento automatico per sviluppo. |
| `--auth` | Impone autenticazione Bearer API-key e RBAC (predefinito; sovrascrive `SPECHATCH_AUTH_ENABLED=false`). |
| `--allow-insecure-open-mode` | Avvia in modalità aperta superuser non autenticata (imposta `SPECHATCH_AUTH_ENABLED=false`; solo sviluppo locale). |

**Esempi:**

```bash
# Avvia il server Incubator autenticato su 127.0.0.1:8787 (autenticazione attiva di default).
spechatch serve

# Effettua il bind su tutte le interfacce per Docker o accesso in rete condivisa con autenticazione attiva.
spechatch serve --host 0.0.0.0 --port 8787

# Avvia in modalità aperta locale non autenticata (stampa un avviso; solo sviluppo locale).
spechatch serve --allow-insecure-open-mode
```

**Codici di uscita:** `0` Server arrestato in modo pulito. · `1` Extra [incubator] mancante, bind non-loopback insicuro rifiutato o errore di avvio.

**Vedi anche:** [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch setup`

Gruppo di comandi per l'onboarding guidato 0-to-hero di un repository. Eseguire `spechatch setup` o `spechatch setup wizard` orchestra scansione del repository, `spechatch.project.yml`, `specs/constitution.md`, Architecture Blueprint opzionale, sincronizzazione IDE / Universal Agent Compiler, pack opzionali, hook Git, configurazione MCP, segreti Incubator opzionali e riepilogo `spechatch doctor`.

```bash
spechatch setup [--defaults] [--dry-run] <self-update|summarize|wizard>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `-y`, `--yes`, `--defaults` | Esegue in modalità non interattiva usando i default rilevati. |
| `--dry-run` | Mostra le azioni pianificate senza creare o modificare file. |

### `spechatch setup self-update`

Verifica su PyPI una nuova release di `spechatch` e aggiorna in sicurezza la CLI installata (`--dry-run`, `-y`/`--yes`, `--check`, `--json`).

### `spechatch setup summarize`

Stampa un riepilogo di onboarding in sola lettura e privo di segreti (`--format text|markdown|json`, `-o`/`--output PATH`, `--profile full|core`).

### `spechatch setup wizard`

Avvia il wizard interattivo in 7 passi (predefinito eseguendo `spechatch setup`).

---

## `spechatch skills`

Elenca o sincronizza le skill SDD incluse per gli agenti (spechatch-driven-development, spechatch-context, spechatch-sync-cursor) in .agents/skills/ (Antigravity) e .claude/skills/ (quando 'claude' è abilitato in agents.targets).

```bash
spechatch skills <add|catalog|list|remove|sync>
```

### `spechatch skills add`

Abilita una o più skill incluse in spechatch.project.yml.

```bash
spechatch skills add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da abilitare. |
| `--sync` | Renderizza e sincronizza immediatamente i file appena abilitati. |
| `--global` | Installa gli skill inclusi nelle directory globali utente degli IDE (senza bisogno di `spechatch.project.yml`). |
| `--ide` `CSV` | Target IDE globali per `--global`: `auto`, `all`, oppure lista separata da virgole `antigravity,claude,cursor,codex` (predefinito: `auto`). |
| `--target-dir` `PATH` | Directory di destinazione esplicita per l'installazione globale con `--global`. |
| `--force` | Sovrascrive file esistenti non gestiti durante l'uso di `--global`. |
| `--dry-run` | Anteprima delle installazioni globali pianificate senza scrivere file. |

### `spechatch skills catalog`

Esplora le skill incluse disponibili per tier.

```bash
spechatch skills catalog [--tier {core|methodology|tooling|custom}]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro tier opzionale (core, methodology, tooling o custom). |

### `spechatch skills list`

Mostra lo stato di sincronizzazione delle skill configurate.

```bash
spechatch skills list
```

### `spechatch skills remove`

Disabilita una o più skill incluse in spechatch.project.yml.

```bash
spechatch skills remove <NAME...>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `NAME` | Nome/i di skill o rule pack da disabilitare. |

### `spechatch skills sync`

Renderizza e sincronizza le skill configurate.

```bash
spechatch skills sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--dry-run` | Mostra le azioni pianificate senza modificare alcun file. |
| `--diff` | Mostra i diff unificati senza modificare alcun file. |
| `--force` | Sovrascrive i file non gestiti esistenti. |
| `--targets` `TARGETS` | Override opzionale separato da virgole dei target IDE quando agents.compiler.enabled è true (es. cursor,claude). |

**Esempi:**

```bash
# Mostra lo stato di sincronizzazione delle skill SDD configurate.
spechatch skills list

# Mostra i diff unificati per gli aggiornamenti delle skill senza modificare i file.
spechatch skills sync --diff
```

**File rilevanti:**

- `.agents/skills/` — Directory delle skill SDD di Antigravity.
- `.claude/skills/` — Directory delle skill SDD di Claude Code (quando il target 'claude' è abilitato).

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch rules`](#spechatch-rules), [`spechatch agents`](#spechatch-agents)

---

## `spechatch status`

Mostra un cockpit mattutino local-first per il tuo repository: versione del progetto, branch Git, modalità di applicazione, barra di completamento complessiva delle spec, salute di roadmap e compilatore agenti, spec attive/aperte con barre di avanzamento dei task, decisioni architetturali attive e spec rilasciate di recente. Usa `--board` per una bacheca Kanban a 3 colonne su terminale, `--graph` per l'albero delle dipendenze di epic e `depends_on`, `--json` per output strutturato o `--remote` per arricchire con claim live e regressioni dell'Incubator.

```bash
spechatch status [--board] [--graph] [--epic EPIC_ID] [--recent N] [--remote] [--local] [--no-color] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--board` | Mostra una bacheca Kanban a 3 colonne su terminale (`OPEN \| IN PROGRESS \| DONE`). |
| `--graph` | Mostra l'albero di epic e dipendenze `depends_on` con badge `ready`/`blocked`/`draft`/`deferred`. |
| `--epic` `EPIC_ID` | Filtra la vista su una singola epic e le relative spec figlie. |
| `--recent` `N` | Numero di spec rilasciate di recente da mostrare (predefinito: `5`). |
| `--remote` | Arricchisce lo stato con claim live e stato delle regressioni dall'Incubator. |
| `--local` | Usa solo lo stato Git locale, anche con `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--no-color` | Disabilita i colori ANSI (disabilitati automaticamente se stdout non è un TTY o se `NO_COLOR` è impostata). |
| `--json` | Restituisce lo `StatusSnapshot` strutturato in JSON. |

**Esempi:**

```bash
# Mostra il cockpit mattutino local-first predefinito.
spechatch status

# Mostra la bacheca Kanban a 3 colonne (OPEN | IN PROGRESS | DONE · RECENT).
spechatch status --board --recent 5

# Mostra l'albero di epic e dipendenze depends_on.
spechatch status --graph --epic E-0006

# Arricchisci il cockpit con claim live e regressioni dall'Incubator.
spechatch status --remote

# Restituisci l'intero StatusSnapshot in JSON.
spechatch status --json
```

![Cockpit mattutino spechatch status --remote](/images/status-cockpit.png)

**File rilevanti:**

- `spechatch.project.yml` — Configurazione del progetto, stati e impostazioni del compilatore.
- `specs/` — Spec scoperte, task e decisioni architetturali attive.

**Codici di uscita:** `0` Snapshot di stato generato con successo. · `1` Configurazione non valida o richiesta `--remote` all'Incubator fallita.

---

## `spechatch step`

Ispeziona l'avanzamento delle checkbox di tasks.md (task completati rispetto al totale) per uno o più ID spec concatenati (separati da spazi o virgole) e facoltativamente invia i contatori di avanzamento aggiornati all'Incubator con --remote.

```bash
spechatch step <SPEC_ID...> [--remote] [--local]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | Uno o più ID spec da ispezionare/sincronizzare (separati da spazi o virgole). |
| `--remote` | Fa upsert dei conteggi task aggiornati nel ledger dell'incubator. |
| `--local` | Salta l'upsert remoto anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

**Esempi:**

```bash
# Mostra l'avanzamento locale di completamento di tasks.md per la spec 000018.
spechatch step 000018

# Riporta l'avanzamento per più ID spec concatenati in un solo passaggio.
spechatch step 000018 000019 BUG-0001

# Riporta l'avanzamento e fa upsert di tasks_done/tasks_total sull'Incubator.
spechatch step 000018 --remote
```

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch claim`](#spechatch-claim)

---

## `spechatch sync`

Riconcilia le spec offline DRAFT-* con il server Incubator: alloca atomicamente ID sequenziali tramite Idempotency-Key deterministiche, rinomina cartelle/file bozza, riscrive id/titoli nel frontmatter e riferimenti incrociati (epic_id / depends_on), fa upsert su /roadmap e sincronizza specs/ROADMAP.md.

```bash
spechatch sync
```

**Esempi:**

```bash
# Anteprima di quali spec locali DRAFT-* verrebbero riconciliate senza modificare file.
spechatch sync --dry-run

# Promuove tutte le spec offline DRAFT-* a ID sequenziali dell'Incubator e sincronizza la roadmap.
spechatch sync
```

**Codici di uscita:** `0` Comando riuscito. · `1` Errore di configurazione, validazione fallita o errore a runtime.

**Vedi anche:** [`spechatch new`](#spechatch-new), [`spechatch bootstrap`](#spechatch-bootstrap), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch test`

Valida il frontmatter delle spec, gli artefatti richiesti, i marker di ambiguità Clarify e i percorsi di test collegati non validi; esegue i test runner configurati indipendenti dal linguaggio producendo JUnit XML ('test run'); oppure importa report JUnit XML esistenti ('test ingest') per aggiornare lo stato di salute live delle spec (healthy / regressed) sull'Incubator.

```bash
spechatch test [spec_id] [--run-linked] [--junit JUNIT] [--commit COMMIT] [--branch BRANCH] [--runner RUNNER] [--remote] [--local] [--timeout SECONDS]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `spec_id` | ID opzionale della spec da validare (predefinito: tutte le spec). |
| `--run-linked` | Esegue anche i comandi di test collegati dichiarati nel frontmatter della spec. |
| `--junit` `JUNIT` | Percorso file o glob JUnit XML da importare (da usare con 'spechatch test ingest'). |
| `--commit` `COMMIT` | SHA del commit Git per l'ingest JUnit. |
| `--branch` `BRANCH` | Nome del branch Git per l'ingest JUnit. |
| `--runner` `RUNNER` | Nome opzionale di un test runner configurato da eseguire (da usare con 'spechatch test run'). |
| `--remote` | Invia i risultati di attribuzione JUnit al server incubator. |
| `--local` | Salta l'ingest remoto dei test anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--timeout` `SECONDS` | Timeout HTTP in secondi per l'ingest remoto dei test (sovrascrive SPECHATCH_TIMEOUT; predefinito: 30). |

**Esempi:**

```bash
# Valida tutte le spec in paths.specs_dir secondo la modalità di applicazione configurata.
spechatch test

# Esegue i tests.runners configurati, attribuisce i risultati JUnit e invia lo stato di salute su Neon.
spechatch test run --remote

# Importa un report CI JUnit XML esistente e attribuisce le regressioni alle spec.
spechatch test ingest --junit report.xml --commit abc1234 --branch main --remote
```

**Codici di uscita:** `0` Tutte le spec validate e tutti i test eseguiti/importati superati. · `1` Validazione fallita, errore/regressione nei test o errore di ingest sull'Incubator.

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch transition`

Valida e transiziona lo stato di ciclo di vita di una specifica (es. `approved`, `in_progress`, `in_review`, `done`), aggiorna il frontmatter YAML e il timestamp `updated`, rigenera `specs/ROADMAP.md` e sincronizza automaticamente con l'Incubator così che la Live Spec Board sposti la card in tempo reale.

```bash
spechatch transition <SPEC_ID> <STATUS> [--version VERSION] [--force] [--json] [--remote] [--no-remote]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `SPEC_ID` | ID della spec da transizionare (es. `000124`, `E-0009`, `BUG-0017`). |
| `STATUS` | Stato di destinazione dichiarato in `spechatch.project.yml` (es. `approved`, `in_progress`, `in_review`, `done`). |
| `--version` `VERSION` | Versione di rilascio opzionale (es. `0.139.2`) scritta atomicamente insieme allo stato. |
| `--force` | Sovrascrive i controlli `statuses.transitions` o `requires_no_ambiguity`. |
| `--json` | Emette output JSON leggibile da macchina. |
| `--remote` | Aggiorna lo stato sul ledger dell'Incubator. |
| `--local`, `--no-remote` | Salta l'aggiornamento remoto anche quando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Esempi:**

```bash
# Transiziona la spec 000124 in in_progress, sincronizza ROADMAP.md e aggiorna l'Incubator.
spechatch transition 000124 in_progress

# Transiziona solo in locale senza sincronizzazione remota ed emette output JSON.
spechatch transition 000124 approved --no-remote --json

# Sovrascrive i controlli statuses.transitions o requires_no_ambiguity configurati.
spechatch transition 000124 in_progress --force
```

**Codici di uscita:** `0` Comando completato con successo. · `1` Errore di configurazione, validazione o runtime.

**Vedi anche:** [`spechatch clarify`](#spechatch-clarify), [`spechatch step`](#spechatch-step), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch understand`

Report deterministico senza LLM che spiega cosa è stato effettivamente implementato per una spec, un epic (con aggregazione automatica delle spec figlie), bugfix o hotfix. Combina artefatti spec, criteri di accettazione BDD, commit e diff Git, superfici di codice estratte e conteggi dei test collegati.

```bash
spechatch understand <spec_id> [--audience {technical|non-technical}] [--format {text|markdown|json}] [--no-git]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `spec_id` | ID della spec, epic, bugfix o hotfix da spiegare (es. `000090`, `E-0006`, `BUG-0015`). |
| `--audience` `technical`/`non-technical` | Pubblico target per la spiegazione (predefinito: `technical`). |
| `--format` `text`/`markdown`/`json` | Formato di output (predefinito: `text`). |
| `--no-git` | Salta l'ispezione della cronologia Git. |

---

## `spechatch verify`

Esegue il gate completo di verifica pre-commit / CI: valida tutte le spec, controlla la deriva di specs/ROADMAP.md (salvo --no-roadmap), esegue facoltativamente i test collegati (--run-linked) e, quando viene passato --staged, rileva la deriva tra spec e implementazione (modifiche al codice in file di proprietà di spec completate senza una revisione della spec).

```bash
spechatch verify [--staged] [--diff BASE] [--spec SPEC_ID] [--strict-scope] [--lint-tests] [--coverage] [--allow-orphan] [--run-linked] [--no-roadmap] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--staged` | Ispeziona i file Git in staging alla ricerca di deriva tra spec e implementazione. |
| `--diff` `BASE` | Ispeziona i file modificati su HEAD rispetto al merge-base con BASE (es. `origin/main`). |
| `--spec` `SPEC_ID` | Valuta il controllo scope-creep rigorosamente rispetto a questo ID spec (es. `000042`). |
| `--strict-scope` | Eleva i risultati `spec_scope_creep` da warning a errore. |
| `--lint-tests` | Esegue il linting statico poliglotta anti-fake-green sui test collegati (Python, JS/TS, Go, Rust, PHP). |
| `--coverage` | Rileva modifiche a file sorgente orfani/senza spec tra i file `--staged` o `--diff` (`000159`). |
| `--allow-orphan` | Sopprime i riscontri `unspecced_code_change` per PR chore/Dependabot continuando a riportare la copertura. |
| `--run-linked` | Esegue i comandi di test collegati dichiarati nel frontmatter della spec. |
| `--no-roadmap` | Salta la verifica di deriva della roadmap. |
| `--json` | Emette il report di verifica in JSON leggibile da macchina. |

**Esempi:**

```bash
# Valida tutte le spec e verifica che specs/ROADMAP.md sia aggiornata.
spechatch verify

# Esegue il rilevamento della deriva sui file Git in staging con linting anti-fake-green sui test.
spechatch verify --staged --lint-tests

# Verifica le modifiche del branch rispetto a origin/main e fallisce su spec_scope_creep.
spechatch verify --diff origin/main --strict-scope
```

**Codici di uscita:** `0` Verifica superata (o mode=advisory ha emesso solo warning). · `1` Una o più segnalazioni di errore in mode=strict.

**Vedi anche:** [`spechatch attest`](#spechatch-attest), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch revise`](#spechatch-revise), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch attest`

Genera o verifica un manifest JSON deterministico **Release Truth Bundle** con hash SHA-256 che cattura la Single Source of Truth del repository (commit/branch Git, SHA-256 della constitution, deriva della roadmap, hash delle decisioni `DEC-*`, hash e completamento AC delle spec, risultati di verifica e riepiloghi opzionali JUnit/SARIF).

```bash
spechatch attest [-o PATH] [--junit XML] [--sarif SARIF] [--lint-tests] [--version VER] [--verify BUNDLE_JSON] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `-o`, `--output` `PATH` | Scrive il Truth Bundle JSON su `PATH` (predefinito: stdout). |
| `--junit` `XML` | Include il riepilogo dei test JUnit XML nel Truth Bundle (ripetibile). |
| `--sarif` `SARIF` | Include il riepilogo della scansione di sicurezza SARIF 2.1.0 (ripetibile). |
| `--lint-tests` | Include il linting statico poliglotta anti-fake-green nella sezione di verifica del bundle. |
| `--version` `VER` | Sovrascrive la versione del progetto registrata nel Truth Bundle. |
| `--verify` `BUNDLE_JSON` | Verifica un Truth Bundle esistente contro manomissioni SHA-256 e deriva del repository. |
| `--json` | Emette output JSON strutturato durante `--verify`. |

**Esempi:**

```bash
# Genera un Truth Bundle JSON deterministico per il commit corrente.
spechatch attest -o truth-bundle.json

# Include risultati JUnit, scansioni SARIF e linting anti-fake-green.
spechatch attest -o release-truth.json --junit report.xml --sarif scan.sarif --lint-tests

# Verifica integrità SHA-256 e assenza di deriva su constitution e spec.
spechatch attest --verify truth-bundle.json
```

**Codici di uscita:** `0` Truth Bundle generato o `--verify` superato senza discrepanze. · `1` Input JUnit/SARIF non valido, SHA-256 manomesso o deriva rilevata.

**Vedi anche:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch security`](#spechatch-security), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch version`

Ispeziona o aggiorna la versione del progetto in tutti i manifest rilevati (pyproject.toml + uv.lock, package.json + package-lock.json, Cargo.toml, VERSION e badge di versione Shields.io in README.md). Supporta Semantic Versioning (--semver, predefinito) con tag di pre-release opzionali (--pre) e Calendar Versioning (--calver, YYYY.MM.MICRO).

```bash
spechatch version [--file PATH] [--remote] [--local] [--json] <bump|show>
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--file` `PATH` | Percorso esplicito del manifest da ispezionare/aggiornare (ripetibile; sovrascrive il rilevamento automatico). |
| `--remote` | Interroga o alloca atomicamente la versione del progetto sul server Incubator. |
| `--local` | Forza l'operazione solo locale anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emette output JSON leggibile da macchina. |

### `spechatch version bump`

Aggiorna e sincronizza la versione nei manifest del progetto (pyproject.toml, package.json, Cargo.toml, VERSION, README.md).

```bash
spechatch version bump [target] [--semver] [--calver] [--pre LABEL] [--file PATH] [--remote] [--local] [--dry-run] [--no-lock] [--changelog] [--no-changelog] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `target` | Parte SemVer ('patch', 'minor', 'major') o versione esplicita (es. '1.2.3'). Predefinito: 'patch'. |
| `--semver` | Usa Semantic Versioning (X.Y.Z; predefinito). |
| `--calver` | Usa Calendar Versioning (YYYY.MM.MICRO). |
| `--pre` `LABEL` | Crea o incrementa un tag di pre-release SemVer (es. 'rc', 'alpha', 'beta'). |
| `--file` `PATH` | Percorso esplicito del manifest da aggiornare (ripetibile; sovrascrive il rilevamento automatico). |
| `--remote` | Alloca atomicamente la prossima versione monotonica sull'Incubator prima di aggiornare i manifest locali. |
| `--local` | Aggiorna solo localmente anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--dry-run` | Anteprima dell'aggiornamento di versione e dei file interessati senza modificare il disco. |
| `--no-lock` | Salta l'aggiornamento di uv.lock dopo aver modificato pyproject.toml. |
| `--changelog` | Rigenera anche paths.changelog_file dalle spec completate (sovrascrive changelog.auto_sync). |
| `--no-changelog` | Salta la rigenerazione automatica di CHANGELOG.md anche quando changelog.auto_sync è true. |
| `--json` | Emette il report dell'aggiornamento in JSON leggibile da macchina. |

### `spechatch version show`

Stampa la versione corrente del progetto.

```bash
spechatch version show [--file PATH] [--remote] [--local] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--file` `PATH` | Percorso esplicito del manifest da ispezionare (ripetibile). |
| `--remote` | Recupera anche la versione tracciata dall'Incubator e segnala eventuali derive locali. |
| `--local` | Salta il controllo sull'Incubator anche quando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emette output JSON leggibile da macchina. |

**Esempi:**

```bash
# Mostra la versione corrente del progetto rilevata dai manifest.
spechatch version show

# Incrementa la versione SemVer minor in tutti i manifest rilevati e aggiorna uv.lock.
spechatch version bump minor

# Anteprima di un bump SemVer release-candidate senza scrivere file.
spechatch version bump patch --pre rc --dry-run

# Aggiorna usando Calendar Versioning (YYYY.MM.MICRO).
spechatch version bump --calver
```

**File rilevanti:**

- `pyproject.toml / uv.lock` — Versione del pacchetto Python e lockfile.
- `package.json / package-lock.json` — Versione del pacchetto Node/TypeScript.
- `Cargo.toml` — Versione del crate Rust.
- `VERSION / README.md` — File di versione semplice e badge di versione Shields.io.

**Codici di uscita:** `0` Versione ispezionata o aggiornata con successo. · `1` Nessun manifest supportato trovato, target di versione non valido o errore file.

**Vedi anche:** [`spechatch changelog`](#spechatch-changelog), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch webhook`

Gestisce webhook operativi a livello di progetto sul server Incubator: registra endpoint con filtri per eventi e preset di formato payload (json, slack, discord, teams), elenca webhook, attiva/disattiva lo stato, invia una consegna di test webhook.ping firmata, ispeziona i log recenti delle consegne o elimina webhook.

```bash
spechatch webhook <add|delete|deliveries|list|test|toggle|update>
```

### `spechatch webhook add`

Registra un nuovo webhook di progetto.

```bash
spechatch webhook add <url> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--secret SECRET] [--project PROJECT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `url` | URL HTTP(S) target del webhook. |
| `--events` `EVENTS` | Filtro eventi separati da virgole (es. spec.regressed,spec.approved; vuoto = tutti). |
| `--format` `json`/`slack`/`discord`/`teams` | Preset del formato payload (predefinito: json). |
| `--template` `PATH` | File template locale opzionale di payload JSON o testo/Markdown (segnaposto {{token}}). |
| `--secret` `SECRET` | Segreto opzionale di firma HMAC-SHA256. |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |

### `spechatch webhook delete`

Elimina un webhook registrato.

```bash
spechatch webhook delete <webhook_id> [--project PROJECT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `webhook_id` | ID del webhook (es. whk_...). |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |

### `spechatch webhook deliveries`

Elenca i log recenti delle consegne del webhook.

```bash
spechatch webhook deliveries <webhook_id> [--limit LIMIT] [--project PROJECT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `webhook_id` | ID del webhook (es. whk_...). |
| `--limit` `LIMIT` | Numero massimo di consegne da mostrare (1-50). |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |
| `--json` | Emette output JSON. |

### `spechatch webhook list`

Elenca i webhook registrati per il progetto.

```bash
spechatch webhook list [--project PROJECT] [--json]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |
| `--json` | Emette output JSON. |

### `spechatch webhook test`

Invia una consegna di test webhook.ping firmata.

```bash
spechatch webhook test <webhook_id> [--project PROJECT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `webhook_id` | ID del webhook (es. whk_...). |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |

### `spechatch webhook toggle`

Abilita o disabilita un webhook.

```bash
spechatch webhook toggle <webhook_id> [--enable] [--disable] [--project PROJECT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `webhook_id` | ID del webhook (es. whk_...). |
| `--enable` | Abilita il webhook. |
| `--disable` | Disabilita il webhook. |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |

### `spechatch webhook update`

Aggiorna eventi, formato o template di payload personalizzato di un webhook.

```bash
spechatch webhook update <webhook_id> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--clear-template] [--project PROJECT]
```

| Argomento / Opzione | Descrizione |
| :--- | :--- |
| `webhook_id` | ID del webhook (es. whk_...). |
| `--events` `EVENTS` | Filtro eventi separati da virgole (stringa vuota azzera il filtro su tutti gli eventi). |
| `--format` `json`/`slack`/`discord`/`teams` | Cambia il preset del formato payload. |
| `--template` `PATH` | Carica un file template locale di payload JSON o testo/Markdown. |
| `--clear-template` | Rimuove il template personalizzato e ripristina il preset integrato. |
| `--project` `PROJECT` | Sovrascrive lo slug del progetto. |

**Esempi:**

```bash
# Registra un webhook Slack per gli avvisi di regressione e approvazione.
spechatch webhook add https://hooks.slack.com/services/... --events spec.regressed,spec.approved --format slack

# Invia una consegna firmata webhook.ping e stampa stato HTTP e latenza.
spechatch webhook test whk_0123456789abcdef

# Ispeziona i tentativi di consegna più recenti salvati nel DB dell'Incubator.
spechatch webhook deliveries whk_0123456789abcdef
```

**Codici di uscita:** `0` Operazione webhook riuscita. · `1` Incubator non raggiungibile, autenticazione fallita o webhook non trovato.

**Vedi anche:** [`spechatch serve`](#spechatch-serve), [`spechatch test`](#spechatch-test), [`spechatch approve`](#spechatch-approve), [`spechatch claim`](#spechatch-claim)
