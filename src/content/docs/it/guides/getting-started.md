---
title: "Guida introduttiva (SDD locale)"
description: "Installa spechatch, analizza il repository, crea e promuovi spec, sincronizza ROADMAP.md, aggiorna le versioni e genera CHANGELOG.md."
---
Questa guida passo dopo passo ti accompagna nell'adozione dello **Spec-Driven Development (SDD)** in qualsiasi repository utilizzando `spechatch` in locale — senza bisogno di database né server.

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/setup-wizard.mp4" type="video/mp4" />
</video>

---

## 1. Installa `spechatch`

`spechatch` richiede **Python 3.11+** e può essere installato con [uv](https://docs.astral.sh/uv/) (consigliato), `pipx` o `pip`:

```bash
# Con uv (consigliato — CLI globale isolata con tutti gli extra)
uv tool install "spechatch[incubator,mcp,mysql]"

# Con pipx (CLI globale isolata)
pipx install "spechatch[incubator,mcp,mysql]"

# Con pip (dentro un ambiente virtuale)
pip install "spechatch[incubator,mcp,mysql]"
# Oppure solo la CLI standalone di base (senza dipendenze server/MCP):
pip install spechatch

# Oppure aggiungilo come dipendenza di sviluppo in un repository gestito con uv
uv add --dev spechatch
```

Verifica l'installazione:

```bash
spechatch --version
```

### Opzionale: completamento automatico della shell e pagine `man` Unix

Ottieni completamento istantaneo con Tab (per comandi, flag e ID delle spec attive) e pagine `man` native:

```bash
# macOS / Linux (zsh, bash o fish)
spechatch completion zsh --install
spechatch man --install

# Windows (PowerShell)
spechatch completion powershell --install
```

![Pagina man Unix generata da spechatch man agents](/images/man-page-agents.png)

---

## 2. Inizializza il repository

Esegui `--scan` nella root del repository affinché `spechatch` rilevi linguaggi, framework, test runner ed entrypoint `Makefile` / `justfile`:

```bash
# 1. Genera spechatch.project.yml (aggiungi --auto-packs per abilitare le regole dei linguaggi rilevati)
spechatch init --scan --auto-packs

# 2. Genera un specs/constitution.md iniziale basato sul tuo stack reale
spechatch constitute --scan

# 3. Opzionale: imposta il tuo handle autore predefinito per le nuove spec
spechatch secret put AUTHOR your-handle
```

> **Suggerimento (Team multilingua):** passa `--lang es-ES` (oppure `it-IT`, `fr-FR`, `de-DE`, `en-US`) a `spechatch init` o a qualsiasi comando per localizzare il testo delle spec e `ROADMAP.md` mantenendo le chiavi YAML del frontmatter in inglese canonico.

### Opzionale: inizia con un Blueprint architetturale

Per progetti greenfield o iniziative importanti, prepara un blueprint di alto livello prima di creare singole spec (personalizzabile tramite `--template` o `.spechatch/templates/blueprint.md`):

```bash
spechatch create blueprint --name "My Platform"
```

### Opzionale: aggiungi scorciatoie `sh-*` rapide

Genera o aggiungi in coda i target gestiti `sh-*` al tuo `Makefile` (macOS/Linux) o `justfile` (multipiattaforma, incluso Windows):

```bash
spechatch create makefile --append
# oppure multipiattaforma:
spechatch create justfile --append
```

---

## 3. Crea la tua prima spec (o promuovi un brainstorm)

`spechatch` supporta **spec** multi-artefatto (`specification.md`, `plan.md`, `tasks.md`), **epic** (`E-*`) e documenti leggeri a file singolo come **brainstorm** (`BS-*`), **nice-to-have** (`NTH-*`), **bugfix** (`BUG-*`) e **hotfix** (`HF-*`).

### Creazione diretta di una spec

```bash
# Crea un epic e una spec figlia
spechatch new epic "User Authentication"
spechatch new spec "JWT Login Flow" --epic E-0001 --version 0.2.0
```

![Esempio di specifica renderizzata generata da spechatch](/images/spec-example.png)

### Workflow Ideazione → Promozione

Inizia le idee preliminari come brainstorm (`BS-0001`) o nice-to-have (`NTH-0001`), poi promuovile a spec completa o epic mantenendo la tracciabilità `promoted_from` / `promoted_to`:

```bash
spechatch new brainstorm "OAuth2 Device Flow"
# Più tardi, una volta approvato:
spechatch promote BS-0001 --to spec --version 0.3.0
```

---

## 4. Valida, verifica la deriva e sincronizza la roadmap

Man mano che spunti i task in `tasks.md` e implementi codice e test:

```bash
# Controlla l'avanzamento del completamento di tasks.md
spechatch step 000001

# Valida frontmatter, marker Clarify e collegamenti ai test
spechatch test

# Esegui i test runner configurati e attribuisci i risultati JUnit alle spec
spechatch test run

# Rigenera in modo deterministico specs/ROADMAP.md
spechatch roadmap sync

# Drift gate per pre-commit e CI (valida le spec + proprietà dei file in staging)
spechatch verify --staged
```

![SPECS-ROADMAP deterministica raggruppata per Epic, Spec, Bugfix e Hotfix](/images/roadmap-preview.png)

Installa l'hook Git `pre-commit` gestito affinché `spechatch verify --staged` venga eseguito automaticamente prima di ogni commit — e genera un workflow GitHub Actions per la verifica e il commento delle PR con un solo comando:

```bash
spechatch install-hooks
spechatch ci init
spechatch ci summary --markdown
```

![Output di spechatch ci summary --markdown e spechatch roadmap sync --dry-run](/images/ci-summary.png)

---

## 5. Aggiorna la versione e genera `CHANGELOG.md`

Quando una spec è completata, aggiorna i manifest del progetto (`pyproject.toml` + `uv.lock`, `package.json`, `Cargo.toml`, `VERSION`, badge in `README.md`) e rigenera le note di rilascio in formato Keep a Changelog direttamente dalle spec completate:

```bash
# Ispeziona i manifest attualmente rilevati
spechatch version show

# Aggiorna SemVer (patch | minor | major | esplicito) o CalVer (--calver)
spechatch version bump minor

# Rigenera CHANGELOG.md dalle spec completate
spechatch changelog -o CHANGELOG.md
```

---

## 6. Verifica lo stato del workspace e il budget di token in qualsiasi momento

Esegui `spechatch doctor` per verificare configurazione, constitution, spec, git hook, mirror degli agenti, segreti, completamenti shell e autenticazione della chiave API Incubator (`/auth/me`) in un colpo solo. Aggiungi `--tokens` (o `--token-budget N`) per misurare l'impronta statica dei token di contesto per sessione:

```bash
spechatch doctor --skip-remote
spechatch doctor --tokens --skip-remote
```

---

## Onboarding su codebase esistenti (Brownfield) con `spechatch hatch`

Stai adottando SpecHatch su un repository esistente senza alcuna spec? Usa `spechatch hatch` per scoprire in modo deterministico rotte HTTP, comandi CLI, modelli e test collegati su **Python, TypeScript/JavaScript, Go, Rust e PHP** — senza chiamate LLM:

```bash
# Anteprima in sola lettura dei moduli candidati
spechatch hatch --dry-run

# Seleziona in modo interattivo quali moduli trasformare in bozze di spec
spechatch hatch -i

# Oppure genera bozze di spec per una cartella specifica
spechatch hatch src/payments --write
```

Ogni bozza generata collega automaticamente `tests.paths` e inserisce marker mirati `[NEEDS CLARIFICATION]` così puoi rifinirla subito con `spechatch clarify <id>`.

---

## Spiega cosa è stato implementato (`spechatch understand`)

Vuoi spiegare cosa è stato effettivamente rilasciato per una spec, un epic (con aggregazione automatica delle spec figlie), un bugfix o un hotfix? Esegui `spechatch understand <ID>` — senza chiamate LLM:

```bash
# Riepilogo tecnico (file, superfici di codice, commit, test collegati)
spechatch understand 000092

# Riepilogo chiaro in linguaggio naturale per stakeholder o PM
spechatch understand E-0006 --audience non-technical

# Bundle JSON strutturato (usato automaticamente dalla skill core spechatch-understand)
spechatch understand 000092 --format json
```

---

## Prossimi passi

- **[Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)** — Sincronizza il catalogo da 35 pack (incluse le skill core `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions` e la skill opzionale `spechatch-hatch`) su Antigravity, Cursor, Claude Code, Codex e Copilot, configura sandbox IDE zero-token e collega il server MCP nativo a 11 tool.
- **[Configurazione del server Incubator](/it/guides/incubator-setup/)** — Avvia l'Incubator FastAPI multi-progetto con Neon PostgreSQL / MySQL / SQLite per ID atomici, checkpoint umani e coordinamento del team.
- **[Webhook e notifiche](/it/guides/webhooks-and-notifications/)** — Invia in tempo reale avvisi sul ciclo di vita delle spec e sulle regressioni verso Slack, Discord o Microsoft Teams.
