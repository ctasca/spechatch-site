---
title: "Guida completa passo dopo passo"
description: "Percorso lineare in 8 fasi: dall'installazione pulita, completamento shell (macOS/Linux/Windows), blueprint, spechatch config, skill/regole core e configurazione MCP fino a una funzionalità verificata e rilasciata."
---
> **A chi è rivolta questa guida:** ingegneri e team che adottano lo Spec-Driven Development (SDD) con agenti di coding AI (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo Code, Continue) e desiderano un percorso lineare e chiaro da un'installazione pulita fino a una release verificata e versionata.

> **Riferimenti correlati:** [Guida introduttiva](/it/guides/getting-started/) · [Compilatore universale di agenti](/it/guides/universal-agent-compiler/) · [Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/) · [Riferimento `spechatch.project.yml`](/it/guides/project-config-reference/) · [Configurazione del server Incubator](/it/guides/incubator-setup/) · [Riferimento CLI](/it/guides/cli-reference/)

---

## Il ciclo in 8 fasi a colpo d'occhio

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/step-by-step-walkthrough.mp4" type="video/mp4" />
</video>

Lungo questa guida porteremo una funzionalità realistica — **Add API Rate Limiting** — da un setup vuoto fino a una release verificata e versionata. Ogni fase si costruisce direttamente sulla precedente e **non è richiesto alcun database o server** (le fasi 1–8 funzionano al 100% in locale su Git; la scalabilità con l'Incubator di team è un'estensione opzionale alla fine).

<pre class="mermaid">
flowchart LR
    S1["1. Installa &amp; Bootstrap\n(init, constitute, blueprint)"] --&gt; S2["2. Configura via CLI\n(spechatch config)"]
    S2 --&gt; S3["3. Installa Skill/Regole core\n&amp; Collega MCP"]
    S3 --&gt; S4["4. Scrivi la Spec\n(new spec + AC BDD)"]
    S4 --&gt; S5["5. Chiarisci &amp; Approva\n(clarify, inspect, human gate)"]
    S5 --&gt; S6["6. Implementa con l'Agente\n(contesto MCP + step)"]
    S6 --&gt; S7["7. Verifica &amp; Metti in sicurezza\n(hooks, verify, security, test)"]
    S7 --&gt; S8["8. Rilascia &amp; Scala\n(version, roadmap, changelog)"]
</pre>

---

## Fase 1 — Installazione, completamento shell e bootstrap del repository

### 1.1. Installa `spechatch`

`spechatch` richiede **Python 3.11+**. L'installazione con `[mcp]` fornisce la CLI standalone più il server MCP locale a 19 tool (aggiungi `incubator,mysql` se prevedi di eseguire in seguito anche il server FastAPI Incubator opzionale):

```bash
# Consigliato: CLI globale isolata tramite uv
uv tool install "spechatch[mcp]"

# Oppure con tutti gli extra opzionali (server Incubator + MCP + MySQL)
uv tool install "spechatch[incubator,mcp,mysql]"

# Verifica l'installazione
spechatch --version
```

### 1.2. Configura il completamento automatico della shell e le pagine `man` (macOS, Linux, Windows)

Configurare il completamento nativo con Tab richiede 10 secondi e completa ogni sottocomando, flag, valore enum (`--lang`, `--phase`, `--transport`) e **ID attivo di spec/epic** dalla cartella `specs/`.

#### macOS (`zsh` predefinito, oppure `bash` / `fish`)

```bash
# zsh (predefinito su macOS) — installa ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Assicurati che ~/.zsh/completions sia nel tuo fpath (aggiungi una volta a ~/.zshrc):
#   fpath=(~/.zsh/completions $fpath)
#   autoload -Uz compinit && compinit
# Oppure attiva dinamicamente senza file:
#   eval "$(spechatch completion zsh)"

# Opzionale: installa le pagine man Unix native (così funzionano `man spechatch` e `man spechatch-config`)
spechatch man --install
```

#### Linux (`bash` / `zsh` / `fish`)

```bash
# bash — installa ~/.local/share/bash-completion/completions/spechatch
spechatch completion bash --install

# fish — installa ~/.config/fish/completions/spechatch.fish
spechatch completion fish --install

# zsh — installa ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Opzionale: installa le pagine man Unix native
spechatch man --install
```

#### Windows (`PowerShell`)

```powershell
# Installa lo script di completamento e stampa la riga singola di import per $PROFILE
spechatch completion powershell --install
```

Riavvia il terminale (o esegui `source ~/.zshrc` / `source ~/.bashrc`) e premi `Tab` dopo `spechatch ` per verificare.

### 1.3. Opzionale (Greenfield / grandi iniziative): redigi un Architecture Blueprint

Prima di creare singole spec per un nuovo sistema o un grande cambiamento architetturale, raccogli la visione di alto livello, i confini di dominio, i requisiti non funzionali e i compromessi di sistema in un **Blueprint**.

> **Perché i blueprint contano:** le spec sono volutamente circoscritte a fette verticali rilasciabili (da ore a giorni). Un blueprint sta *al di sopra* di epic e spec — fornisce a umani e agenti AI un contesto architetturale condiviso prima di scomporre il lavoro in `E-0001` e `000001`, evitando design contrastanti tra spec diverse. `spechatch create blueprint` funziona persino **prima** di `spechatch init`.

```bash
# Genera ./api-gateway-blueprint.md usando il template integrato
spechatch create blueprint --name "API Gateway"

# Opzionale: percorso di output personalizzato o lingua
spechatch create blueprint --name "API Gateway" --output docs/architecture-blueprint.md
spechatch --lang it-IT create blueprint --name "API Gateway"
```

#### Personalizzare il template del Blueprint

`spechatch create blueprint` risolve i template in un ordine di precedenza rigoroso:

1. **Flag CLI esplicito:** `--template path/to/custom-blueprint.md`
2. **Override locale al progetto:** `.spechatch/templates/blueprint.md` (o `<paths.templates_dir>/blueprint.md`)
3. **Template localizzato integrato:** blueprint incluso in `en-US`, `it-IT`, `es-ES`, `fr-FR` o `de-DE`

Qualsiasi template personalizzato può usare quattro token segnaposto integrati:

| Token | Valore sostituito |
| :--- | :--- |
| `{{name}}` | Il valore di `--name` (es. `API Gateway`) |
| `{{slug}}` | Slug sicuro per URL/nome file (es. `api-gateway`) |
| `{{project}}` | Slug del progetto da `spechatch.project.yml` (o nome della directory) |
| `{{date}}` | Data ISO odierna (`YYYY-MM-DD`) |

```bash
# Usa un template personalizzato una tantum (passa --force per sovrascrivere un file esistente)
spechatch create blueprint --name "API Gateway" \
  --template .spechatch/templates/rfc-blueprint.md \
  --force
```

### 1.4. Inizializza il repository e genera la Constitution

Esegui `--scan` nella root del repository affinché `spechatch` rilevi stack, test runner ed entrypoint `Makefile`/`justfile`:

```bash
# 1. Crea spechatch.project.yml (aggiungi --auto-packs per abilitare automaticamente i rule pack dei linguaggi rilevati)
spechatch init --scan --auto-packs

# 2. Crea i guardrail ingegneristici di Fase 0 basati sul tuo codebase reale
spechatch constitute --scan

# 3. Imposta il tuo handle autore predefinito per le nuove spec (salvato in sicurezza in ~/.config/spechatch/.env, chmod 0600)
spechatch secret put AUTHOR your-handle

# 4. Verifica lo stato del workspace offline
spechatch doctor --skip-remote
```

> **Perché `specs/constitution.md` è fondamentale:** ogni agente AI legge la tua constitution *prima* di scrivere codice. Inserisci qui una volta sola le regole non negoziabili (es. "usa `uv run`, mai `python` grezzo", "leggi sempre le variabili d'ambiente tramite `pydantic-settings`") così non dovrai mai ripeterle nei prompt.

---

## Fase 2 — Configura in sicurezza via CLI (`spechatch config`)

Invece di modificare a mano `spechatch.project.yml` rischiando refusi o errori di schema, usa **`spechatch config`** — ogni modifica viene validata rispetto all'intero schema Pydantic `ProjectConfig` (incluso il rilevamento rigoroso di chiavi sconosciute) **prima di toccare il disco**.

```bash
# Abilita l'opt-in del Compilatore universale di regole e skill per agenti
spechatch config set agents.compiler.enabled true

# Scegli quali IDE AI utilizza il tuo team (deduplica automaticamente)
spechatch config add agents.targets cursor claude copilot

# Visualizza l'anteprima di una modifica senza scrivere su disco
spechatch config set mode strict --dry-run

# Ispeziona un sottoalbero specifico come YAML o JSON
spechatch config show --section agents.compiler
spechatch config get agents.targets --json

# Valida l'intero file (segnala errori di schema E chiavi con refusi)
spechatch config validate
```

> **Suggerimento:** devi modificare una voce di mappa dinamica come un test runner? Usa `spechatch config set tests.runners.pytest.command "uv run pytest {targets} --junitxml={report}"` e rimuovila in qualsiasi momento con `spechatch config unset tests.runners.pytest`.

---

## Fase 3 — Installa skill e regole core di SpecHatch, compila negli IDE e collega MCP

Questo è il passaggio che insegna ai tuoi agenti di coding AI **come seguire lo Spec-Driven Development** nel tuo repository.

### 3.1. Scopri e abilita le skill e le regole SDD core di SpecHatch

`spechatch` include skill SDD integrate (`spechatch-driven-development`, `spechatch-context`, `spechatch-sync-cursor`) e rule pack (`spechatch-core`, `acceptance-criteria`, `gitflow`, oltre ai pack per linguaggio).

```bash
# 1. Elenca tutte le skill incluse, i rule pack e i target IDE disponibili
spechatch agents list

# 2. Abilita i rule pack SDD core in spechatch.project.yml
spechatch config add agents.rule_packs spechatch-core acceptance-criteria gitflow
```

### 3.2. Opzionale: aggiungi regole personalizzate del progetto una sola volta (formato canonico)

Con `agents.compiler.enabled: true`, inserisci le regole specifiche del repo una sola volta in `.spechatch/agents/rules/` (es. `.spechatch/agents/rules/api-conventions.md`):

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

### 3.3. Compila e installa skill/regole nei tuoi IDE

Esegui `spechatch agents sync` per lanciare il **Layer 1 Security Gate** (che blocca segreti esposti, Unicode bidi e prompt injection) e compilare tutti i pack SDD inclusi + le regole canoniche personalizzate in ogni target IDE configurato (`.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/`, `AGENTS.md`, `.github/copilot-instructions.md`, `.windsurf/rules/`, `.clinerules/`, `.roo/rules/`, `.continue/rules/`, `.agents/rules/`):

```bash
# Anteprima di cosa verrà scritto (0 file toccati)
spechatch agents sync --dry-run

# Compila e installa in tutti i target IDE configurati
spechatch agents sync
```

*(Se preferisci la modalità legacy senza compilatore, `spechatch skills sync` e `spechatch rules sync` installano direttamente le skill e le regole core.)*

### 3.4. Collega il server MCP nativo a 19 tool (`spechatch mcp`)

> **Mi serve un server Incubator prima di configurare MCP?**
> **No — configura `spechatch mcp` subito.** Il server MCP è **100% standalone-first**: gira localmente su `stdio` direttamente contro il tuo repository Git senza alcun database o server richiesto. Tutti i tool SDD locali (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_inspect`, `spechatch_step`, `spechatch_verify`, `spechatch_roadmap_sync`, `spechatch_promote`, `spechatch_doctor`, `spechatch_version`, `spechatch_security_*`, `spechatch_test_run`) funzionano immediatamente.
> Se aggiungi un Incubator di team più avanti (Fase 8), **non dovrai mai modificare la configurazione MCP del tuo IDE** — ti basterà salvare `URL` e `API_KEY` con `spechatch secret put` e lo stesso server MCP sbloccherà automaticamente ID atomici remoti, lease e ingestione dello stato dei test.

Aggiungi `spechatch` alla configurazione MCP del tuo IDE (Cursor `.cursor/mcp.json`, Claude Code `.mcp.json`, Antigravity `mcp_config.json`, ecc.):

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

Riavvia o ricarica il pannello MCP del tuo IDE — dovresti vedere tutti i **19 tool `spechatch_*`** con hint espliciti `ToolAnnotations` (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).

---

## Fase 4 — Scrivi la tua prima spec (prima di scrivere codice)

Non implementare mai funzionalità direttamente su `main` o `develop`. Crea prima un branch, poi alloca un ID spec monotonico:

```bash
# 1. Crea un feature branch
git checkout -b feature/000001-api-rate-limiting

# 2. Alloca la spec 000001 (crea specification.md, plan.md, tasks.md)
spechatch new spec "Add API Rate Limiting" --version 0.2.0
```

Questo crea:

```text
specs/000001-add-api-rate-limiting/
├── specification.md   # Problema, scope e Acceptance Criteria GIVEN/WHEN/THEN
├── plan.md            # Architettura tecnica e confini dei moduli
└── tasks.md           # Task di implementazione atomici e spuntabili
```

Apri `specs/000001-add-api-rate-limiting/specification.md`, dichiara esattamente `files:` e `tests.files:` nel frontmatter YAML (usati in seguito per il rilevamento della deriva e l'attribuzione dei test JUnit) e scrivi Acceptance Criteria testabili in formato **GIVEN / WHEN / THEN**:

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

> **Errore comune:** lasciare requisiti vaghi come *"gestisci gli errori con eleganza"* o *"risposta veloce"* spinge gli agenti AI a inventare comportamenti. Se qualcosa è davvero ancora da decidere, scrivi `[NEEDS CLARIFICATION: Should limits be per-IP or per-API-key?]` — la Fase 5 è pensata proprio per intercettare e risolvere questi punti prima di iniziare a scrivere codice.

---

## Fase 5 — Chiarisci e approva (il Checkpoint Umano)

Prima di lasciare che un agente AI scriva codice di produzione, elimina ogni ambiguità e verifica la conformità ai template:

```bash
# 1. Cerca marker [NEEDS CLARIFICATION], TBD, TODO e clausole BDD mancanti
spechatch clarify 000001

# 2. Se esistono marker, risolvili interattivamente (oppure modifica direttamente specification.md)
spechatch resolve 000001

# 3. Quando restano 0 marker, porta status: draft -> clarified
spechatch clarify 000001 --mark-clarified

# 4. Verifica la conformità del template rispetto a .spechatch/templates/ (o ai template integrati)
spechatch inspect 000001
```

Ora revisiona `specification.md`, `plan.md` e `tasks.md` in qualità di **decisore umano**. Una volta soddisfatto, aggiorna `status:` nel frontmatter della spec da `clarified` ad `approved` (e poi a `in_progress` quando inizia la scrittura del codice).

> **Perché questo checkpoint è decisivo:** intercettare un edge case mancante in una spec Markdown di 40 righe richiede 30 secondi. Intercettarlo dopo che un agente AI ha modificato 12 file sorgente richiede 30 minuti.

---

## Fase 6 — Implementa con il tuo agente AI e monitora l'avanzamento

Con constitution, regole IDE compilate e spec approvata al loro posto, dai questo prompt al tuo agente AI:

> *"Load project context with `spechatch_context` for spec `000001`, then implement the atomic tasks in `specs/000001-add-api-rate-limiting/tasks.md` and write tests covering `AC-1`–`AC-3`."*

Man mano che i task vengono completati e spuntati (`- [x]`) in `tasks.md`, monitora l'avanzamento in tempo reale:

```bash
# Ispeziona l'avanzamento di tasks.md (completati / totali)
spechatch step 000001
```

---

## Fase 7 — Applica i gate di qualità, deriva e sicurezza

Installa una sola volta l'hook Git pre-commit gestito di `spechatch` così la deriva viene intercettata automaticamente a ogni commit:

```bash
# 1. Installa l'hook pre-commit gestito (idempotente; sicuro accanto a hook esistenti)
spechatch install-hooks

# 2. Verifica deriva spec-codice, validità del frontmatter, file di test collegati e deriva dei target agenti
spechatch verify --staged
spechatch agents check

# 3. Esegui l'audit di sicurezza SDD integrato (segreti, Unicode bidi, prompt injection, sicurezza hook)
spechatch security audit

# 4. Esegui i test runner configurati e attribuisci i risultati JUnit direttamente alla spec 000001
spechatch test run
```

> **Cosa intercetta `spechatch verify --staged`:**
> - File di codice in staging modificati senza aggiornare una spec collegata (in modalità `strict`).
> - Spec marcate `done` con checkbox `AC-*` non spuntate.
> - File di test dichiarati in `tests.files` mancanti o eliminati.
> - File di regole IDE generati (`.cursor/rules/*.mdc`) modificati a mano e disallineati rispetto a `.spechatch/agents/`.

---

## Fase 8 — Rilascia in modo pulito e scala al team

### 8.1. Finalizza la spec, aggiorna la versione e sincronizza Roadmap/Changelog

Quando ogni Acceptance Criterion (`AC-1`–`AC-3`) è verificato dai test:

1. Spunta ogni `- [x] **AC-*`** in `specification.md` e imposta `status: done`.
2. Sincronizza SemVer, `specs/ROADMAP.md` e `CHANGELOG.md`:

```bash
# 1. Aggiorna SemVer atomicamente su pyproject.toml / package.json / Cargo.toml / README.md / lockfile
spechatch version bump minor

# 2. Rigenera specs/ROADMAP.md da tutti i frontmatter delle spec
spechatch roadmap sync

# 3. Genera/aggiorna CHANGELOG.md in formato Keep a Changelog dalle spec completate
spechatch changelog -o CHANGELOG.md

# 4. Verifica completa finale prima del commit
spechatch verify
```

Esegui il commit delle modifiche su `feature/000001-api-rate-limiting`, apri una PR (o fai merge su `develop`) e rilascia!

### 8.2. Prossimi passi opzionali: gate CI e Incubator di team

Quando il repository cresce coinvolgendo più ingegneri o agenti AI in parallelo:

- **Gate pronti all'uso per GitHub Actions / GitLab CI:**
  ```bash
  spechatch ci init --provider github
  ```
- **Server Incubator multi-progetto self-hosted** (ID atomici cross-branch, lease consultivi sulle spec, approvazioni di fase riservate agli umani, tracciamento delle regressioni JUnit e registro degli org rule pack):
  ```bash
  # Genera Dockerfile di produzione e docker-compose.yml
  spechatch incubator init

  # Avvia localmente con autenticazione Bearer API-key e RBAC attivi
  spechatch serve --auth

  # Punta la tua CLI + server MCP all'Incubator (zero riconfigurazione MCP necessaria!)
  spechatch secret put URL http://127.0.0.1:8787
  spechatch secret put API_KEY shk_your_key_here
  spechatch secret put AUTO_SYNC true
  ```

Consulta [Configurazione del server Incubator](/it/guides/incubator-setup/) e [Compilatore universale di agenti](/it/guides/universal-agent-compiler/) per approfondire.
