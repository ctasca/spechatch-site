---
title: "Compilatore universale di agenti"
description: "L'USB-C per regole e skill degli agenti AI: IR canonica, matrice di compilazione su 9 IDE, modalità zero-clutter gitignore_targets, importazione brownfield, drift guard e registro Org Pack dell'Incubator."
---
> *Pensalo come l'USB-C per regole e skill degli agenti AI — scrivi una volta, compila in modo deterministico su ogni IDE.*

Ogni IDE di coding AI e piattaforma di agenti ha inventato una propria struttura di cartelle, estensione di file e dialetto di frontmatter (`.agents/rules/*.md`, `.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/*.md`, `AGENTS.md`, `.github/copilot-instructions.md` + `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md`, `.continue/rules/*.md`).

Il **Compilatore universale di regole e skill per agenti** opt-in di `spechatch` (`agents.compiler.enabled: true`) elimina questa frammentazione: scrivi le regole e le skill del progetto **una sola volta** in una directory canonica, le verifichi automaticamente con il Layer 1 security gate e le compili in modo deterministico fino a **9 target IDE** — committate in Git con rilevamento della deriva in pre-commit, oppure ignorate in `.gitignore` e compilate localmente per singolo sviluppatore.

---

## Indice

1. [Pipeline architetturale](#1-pipeline-architetturale)
2. [Configurazione opt-in (`agents.compiler`)](#2-configurazione-opt-in-agentscompiler)
3. [Formato di authoring canonico (regole e skill multi-file)](#3-formato-di-authoring-canonico-regole-e-skill-multi-file)
4. [Matrice di compilazione su 9 IDE e strategia ibrida](#4-matrice-di-compilazione-su-9-ide-e-strategia-ibrida)
5. [Due modalità di team: target committati vs. compilazione locale zero-clutter](#5-due-modalità-di-team-target-committati-vs-compilazione-locale-zero-clutter)
6. [Migrazione brownfield (`spechatch agents import`)](#6-migrazione-brownfield-spechatch-agents-import)
7. [Distribuzione multi-repo: registro Org Pack dell'Incubator (`push` / `pull` / `registry`)](#7-distribuzione-multi-repo-registro-org-pack-dellincubator-push--pull--registry)
8. [Layer 1 Security Gate e risoluzione dei problemi](#8-layer-1-security-gate-e-risoluzione-dei-problemi)

---

## 1. Pipeline architetturale

Quando `agents.compiler.enabled: true`, `spechatch agents sync` unifica **tutti e tre i livelli di input di regole/skill** in un'unica Rappresentazione Intermedia fortemente tipizzata (`CanonicalRule` e `CanonicalSkill`), esegue il Layer 1 security gate prima di toccare il disco ed emette file nativi deterministici tramite implementazioni pluggable di `TargetAdapter`:

<pre class="mermaid">
flowchart LR
    B["Pack SDD inclusi\n(spechatch-core, gitflow, ...)"] --&gt; IR["IR canonica\n(CanonicalRule / CanonicalSkill)"]
    T3["Pack Tier 3 con nome\n(.spechatch/packs/ &amp; pack_dirs)"] --&gt; IR
    SRC["Sorgente standalone del repo\n(agents.compiler.source_dir)"] --&gt; IR
    IR --&gt; SEC{"Layer 1 Security Gate\n(segreti, Unicode bidi,\nprompt injection)"}
    SEC --&gt;|"high / critical"| FAIL["Interrompi (0 file scritti)"]
    SEC --&gt;|"pass"| ADP["Registro pluggable TargetAdapter\n(9 IDE: antigravity, cursor, claude,\ncodex, copilot, windsurf, cline, roo, continue)"]
    ADP --&gt; OUT["File nativi IDE deterministici\n(fine riga LF, marker gestiti, zero symlink)"]
</pre>

**Invarianti chiave:**
- **Opt-in esplicito:** `agents.compiler.enabled` è `false` per impostazione predefinita. I repository esistenti che omettono `agents.compiler` mantengono al 100% il comportamento di sincronizzazione legacy invariato e non richiedono mai `.spechatch/agents/`.
- **Precedenza:** i file canonici standalone in `agents.compiler.source_dir` sovrascrivono i pack inclusi o Tier 3 con lo stesso `name`.
- **Output deterministico:** le regole vengono ordinate per `(priority, name)` ed emesse con fine riga LF (`\n`), così macOS, Linux e Windows producono file identici byte per byte.
- **Nessun symlink:** i bundle di skill multi-file (`scripts/`, `references/`, `assets/`) vengono copiati in modo deterministico anziché collegati tramite symlink, garantendo piena compatibilità con Windows e i file watcher degli IDE.

---

## 2. Configurazione opt-in (`agents.compiler`)

Abilita il compilatore sotto `agents:` in `spechatch.project.yml`. Tutte le chiavi `agents:` esistenti (`targets`, `skills`, `rule_packs`, `pack_dirs`, `marketplaces`) continuano a funzionare senza interruzioni accanto a `compiler:`:

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `agents.compiler.enabled` | `bool` | `false` | Abilita esplicitamente il Compilatore universale di agenti su `spechatch agents sync`. Se `false`, la sincronizzazione legacy dei pack rimane invariata. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Directory canonica che contiene le regole standalone del progetto (`<source_dir>/rules/*.md`) e le skill (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | Se `true`, i percorsi generati dei target IDE vengono aggiunti in modo idempotente a `.gitignore` e ogni sviluppatore compila solo i propri target preferiti tramite `SPECHATCH_AGENT_TARGETS`. |
| `agents.compiler.security_gate` | `bool` | `true` | Verifica ogni regola e skill canonica (più script helper/riferimenti) per segreti, Unicode nascosti/bidi e pattern di prompt injection prima di scrivere qualsiasi file target. |

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
    - codex
    - copilot
    - windsurf
    - cline
    - roo
    - continue
  skills:
    - spechatch-driven-development
    - spechatch-context
  rule_packs:
    - spechatch-core
    - acceptance-criteria
  pack_dirs:
    - .spechatch/packs
  compiler:
    enabled: true
    source_dir: .spechatch/agents
    gitignore_targets: false
    security_gate: true
```

Visualizza l'anteprima della compilazione su tutti e 9 gli IDE contemporaneamente senza scrivere alcun file:

```bash
spechatch agents sync \
  --targets antigravity,cursor,claude,codex,copilot,windsurf,cline,roo,continue \
  --dry-run
```

![spechatch agents sync --dry-run che compila regole e skill canoniche su tutti i 9 target IDE](/images/agents-sync-9-ides.png)

---

## 3. Formato di authoring canonico (regole e skill multi-file)

### 3.1. Regole canoniche (`<source_dir>/rules/<name>.md`)

Inserisci un file Markdown per regola sotto `<source_dir>/rules/` (predefinito `.spechatch/agents/rules/`). I nomi delle regole devono rispettare `^[a-z0-9][a-z0-9_-]*$`.

```markdown
---
name: python-strict-typing
kind: rule
scope: glob                   # always | glob | model | manual
globs:
  - "**/*.py"                 # richiesto quando scope == glob
description: Enforce strict mypy typing and pydantic-settings across Python modules
targets: [all]                # filtro target opzionale, es. [cursor, claude] o [all]
priority: 20                  # ordinamento intero opzionale per target a file singolo (predefinito: 50)
---

Always annotate function signatures with explicit Python 3.11+ type hints.
Never read `SPECHATCH_*` environment variables with raw `os.getenv`; use `get_settings()`.
```

| Scope | Significato |
| :--- | :--- |
| `always` | Sempre attiva in ogni turno dell'agente (inclusa inline dentro i marker gestiti negli IDE con file root come `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`). |
| `glob` | Attivata quando si modificano file corrispondenti a `globs:` (richiede una lista `globs` non vuota; solleva `AgentSyncError` se omessa). |
| `model` | Attivata su richiesta dall'agente in base a `description:`. |
| `manual` | Invocata esplicitamente dallo sviluppatore quando necessario. |

### 3.2. Skill canoniche multi-file (`<source_dir>/skills/<name>/SKILL.md`)

Una skill può essere un singolo `SKILL.md` o un intero bundle di directory con script helper, riferimenti e asset:

```text
.spechatch/agents/skills/db-migrate/
├── SKILL.md
├── scripts/check_migration.py
└── references/postgres-patterns.md
```

```markdown
---
name: db-migrate
description: Safely generate and review Alembic database migrations
targets: [all]
---

Before running `alembic upgrade head`, execute `scripts/check_migration.py`
and verify `render_as_batch=True` for SQLite/MySQL compatibility.
```

- Sugli **IDE con supporto cartelle** (`antigravity`, `cursor`, `claude`, `copilot`), `spechatch` copia in modo deterministico `SKILL.md` e ogni file di supporto non nascosto (`scripts/`, `references/`, `assets/`) con zero symlink.
- Sugli **IDE a file singolo / solo regole** (`codex`, `windsurf`, `cline`, `roo`, `continue`), `spechatch` emette una voce puntatore concisa che rimanda a `<source_dir>/skills/<name>/SKILL.md` (ed elenca i file helper) affinché l'agente li legga e li esegua direttamente dalla sorgente canonica.

---

## 4. Matrice di compilazione su 9 IDE e strategia ibrida

| Target (`ADAPTER_REGISTRY`) | Output `scope: always` | Output `scope: glob` / `model` / `manual` | Output Skill |
| :--- | :--- | :--- | :--- |
| **`antigravity`** | `.agents/rules/<name>.md` (`trigger: always_on`) | `.agents/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.agents/skills/<name>/SKILL.md` + helper copiati |
| **`cursor`** | `.cursor/rules/<name>.mdc` (`alwaysApply: true`) | `.cursor/rules/<name>.mdc` (`alwaysApply: false`, `globs`, `description`) | `.cursor/skills/<name>/SKILL.md` + helper copiati |
| **`claude`** | Blocco gestito in `CLAUDE.md` | `.claude/rules/<name>.md` (`paths:` per `glob`, `description`) | `.claude/skills/<name>/SKILL.md` + helper copiati |
| **`codex`** | Blocco gestito in `AGENTS.md` | Tabella compatta **Scoped Rules Index** (1 riga per regola) in `AGENTS.md` che punta al `<source_dir>` canonico | Elenco puntatori skill in `AGENTS.md` |
| **`copilot`** | Blocco gestito in `.github/copilot-instructions.md` | `.github/instructions/<name>.instructions.md` (`applyTo:`) | `.github/skills/<name>/SKILL.md` + helper copiati |
| **`windsurf`** | `.windsurf/rules/<name>.md` (`trigger: always_on`) | `.windsurf/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.windsurf/rules/spechatch-skills-index.md` |
| **`cline`** | `.clinerules/<name>.md` | `.clinerules/<name>.md` (`paths:` per `glob`, `description`) | `.clinerules/spechatch-skills-index.md` |
| **`roo`** | `.roo/rules/<name>.md` | `.roo/rules/<name>.md` (con intestazione glob `Applies to:`) | `.roo/rules/spechatch-skills-index.md` |
| **`continue`** | `.continue/rules/<name>.md` (`alwaysApply: true`) | `.continue/rules/<name>.md` (`alwaysApply: false`, `globs`, `description`) | `.continue/rules/spechatch-skills-index.md` |

### Preservare il testo scritto a mano nei file root (`CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`)

Sui target ibridi basati su file root, `spechatch` scrive solo all'interno di marker gestiti:

```markdown
# My Team's Custom Notes

Any prose outside the markers is preserved verbatim on every sync!

<!-- spechatch:start -->
<!-- managed-by: spechatch -->
... regole `always` compilate ...
<!-- spechatch:end -->
```

Per evitare di gonfiare la context window, solo le regole `scope: always` vengono incluse inline nei file root; le regole `glob` e `model` vengono emesse come file scoped nativi (`.claude/rules/`, `.github/instructions/`) o come tabella indice compatta (`AGENTS.md`).

---

## 5. Due modalità di team: target committati vs. compilazione locale zero-clutter

### Modalità A — Target committati + Drift Guard (`gitignore_targets: false`, predefinita)

I file IDE generati vengono committati in Git così chiunque cloni il repository ha subito regole IDE funzionanti.

- `spechatch agents sync` compila sempre l'intera lista `agents.targets` da `spechatch.project.yml` (ignorando `SPECHATCH_AGENT_TARGETS` a meno che `--targets` non venga passato esplicitamente), in modo che uno sviluppatore non elimini mai i file IDE committati di un collega.
- **`spechatch agents check`** verifica in modalità dry-run che ogni file target compilato corrisponda alla sorgente canonica (esce con `0` se pulito, `1` elencando i file in deriva).
- **`spechatch verify`** (e gli hook pre-commit `spechatch verify --staged`) esegue automaticamente lo stesso controllo di deriva e solleva `agent_compiler_drift` (`error` in modalità `strict`, `warning` in modalità `advisory`) ogni volta che qualcuno modifica a mano un file IDE generato senza aggiornare la sorgente canonica.

### Modalità B — Compilazione locale zero-clutter (`gitignore_targets: true`)

Solo `spechatch.project.yml` e `.spechatch/agents/` vengono committati in Git — zero ingombro specifico per IDE nelle pull request!

1. Abilita `gitignore_targets: true` in `spechatch.project.yml`.
2. Ogni sviluppatore imposta una sola volta la propria lista personale di IDE tramite `SPECHATCH_AGENT_TARGETS` (caricata tramite `SpechatchSettings` con la precedenza standard: flag CLI `--targets` → `.spechatch/.env` → `~/.config/spechatch/.env` → `agents.targets`):

```bash
# Alice usa Cursor + Claude Code su tutti i repository
spechatch secret put AGENT_TARGETS cursor,claude

# Bob usa Antigravity + Copilot
spechatch secret put AGENT_TARGETS antigravity,copilot
```

3. Quando ogni sviluppatore esegue `spechatch agents sync`, `spechatch`:
   - Compila **solo** i target IDE scelti localmente.
   - Garantisce in modo idempotente la presenza di un blocco gestito `# spechatch-agent-targets:start ... :end` in `.gitignore` che copre tali percorsi target (preservando tutte le voci `.gitignore` esistenti).

---

## 6. Migrazione brownfield (`spechatch agents import`)

Hai già regole scritte a mano sparse tra `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `CLAUDE.md`, `.claude/rules/*.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md` o `.continue/rules/*.md`?

Migrale in `agents.compiler.source_dir` con un solo comando non distruttivo:

```bash
# 1. Anteprima di cosa verrà saltato, deduplicato e importato (0 file scritti)
spechatch agents import --dry-run

# 2. Importa regole non gestite e skill multi-file in .spechatch/agents/{rules,skills}
spechatch agents import
# (Opzionale: limita a un singolo IDE con --from cursor|claude|copilot|antigravity|windsurf|cline|roo|continue)

# 3. Compila in modo deterministico su tutti i target configurati e verifica zero deriva
spechatch agents sync --force
spechatch agents check
```

**Salvaguardie integrate nella migrazione:**
- **Salta i file `<!-- managed-by: spechatch -->`** così le regole SDD incluse non vengono reimportate come regole standalone personalizzate.
- **Deduplica le regole replicate** tra IDE (stesso nome normalizzato o corpo SHA-256 identico) in un unico file canonico.
- **Trasforma in slug i nomi file arbitrari** (es. `Python Style.mdc` → `python-style.md`).
- **Non sovrascrive mai i file canonici esistenti** a meno che non si passi `--force` (`skipped_existing`).
- **Esegue il Layer 1 security gate** prima di scrivere un singolo file.

![spechatch agents import --dry-run che mostra l'esclusione dei file gestiti, la deduplicazione cross-IDE e le importazioni canoniche pianificate](/images/agents-import-dry-run.png)

---

## 7. Distribuzione multi-repo: registro Org Pack dell'Incubator (`push` / `pull` / `registry`)

I team che gestiscono un server `spechatch` Incubator condiviso (PostgreSQL/Neon, MySQL/MariaDB o SQLite) possono pubblicare una volta sola pack versionati di regole e skill a livello aziendale e scaricarli in ogni repository dell'organizzazione — senza alcuna infrastruttura aggiuntiva.

### Pubblicare un pack (`maintainer`, `owner` o `superuser`)

```bash
# Impacchetta .spechatch/packs/acme-security/ (oppure passa --dir path/to/pack),
# esegue i security gate Layer 1 locale + server e archivia con SHA-256 deterministico
spechatch agents push acme-security \
  --version 1.0.0 \
  --description "Org security & API guardrails"
```

### Scoprire e scaricare pack (qualsiasi membro autenticato del team)

```bash
# Elenca gli ultimi org pack pubblicati (oppure passa --all-versions)
spechatch agents registry

# Scarica in .spechatch/packs/acme-security/ di un altro repo,
# verifica SHA-256 + security gate locale, scrive .spechatch-source.json
# e compila immediatamente su ogni IDE configurato con --sync
spechatch agents pull acme-security --sync
```

> **Riepilogo RBAC (`SPECHATCH_AUTH_ENABLED=true`):**
> - `viewer` / `developer`: possono elencare (`GET /api/spechatch/v1/orgs/packs`) e scaricare (`GET /api/spechatch/v1/orgs/packs/{name}`).
> - `maintainer` / `owner` / `superuser`: possono pubblicare (`POST /api/spechatch/v1/orgs/packs`).
> - `superuser`: può eliminare una versione pubblicata di un pack (`DELETE /api/spechatch/v1/orgs/packs/{name}/{version}`).

### Sinergia con i marketplace della community

Oltre agli org pack privati sul tuo Incubator, puoi cercare e installare skill su richiesta da repository GitHub pubblici (come `anthropics/skills`, `vercel-labs/agent-skills` o `sickn33/agentic-awesome-skills`) con audit di sicurezza automatico pre-installazione:

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search su sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 8. Layer 1 Security Gate e risoluzione dei problemi

Quando `agents.compiler.security_gate: true` (valore predefinito), **ogni** regola canonica, `SKILL.md` di skill e script/riferimento UTF-8 viene sottoposto ad audit **prima che qualsiasi file venga scritto** (su `agents sync`, `agents import`, `agents push` e `agents pull`):

| Controllo | Severità | Effetto |
| :--- | :--- | :--- |
| Caratteri di controllo Unicode nascosti / bidirezionali (`U+202E`, zero-width joiner, ecc.) | `critical` | Interrompe con `AgentSyncError` (o HTTP `400` sul server); zero file scritti |
| Segreti esposti (API key, chiavi private, token, credenziali DB) | `critical` / `high` | Interrompe con `AgentSyncError` / HTTP `400`; zero file scritti |
| Frasi di override da prompt injection o esfiltrazione di segreti | `high` | Interrompe con `AgentSyncError` / HTTP `400`; zero file scritti |
| Pattern shell pipe non sicuri `curl \| sh` / `wget \| bash` | `medium` | Segnalati nell'audit; non bloccano rigidamente salvo escalation |

*(Gli esempi intenzionali di documentazione possono essere esclusi su una riga specifica con `<!-- spechatch-ignore -->`.)*

### Risoluzione dei problemi comuni

- **`agents sync` non ha compilato `.spechatch/agents/`:** conferma che `agents.compiler.enabled: true` sia impostato in `spechatch.project.yml` (è opt-in esplicito e vale `false` di default).
- **`Canonical rule '...' has scope 'glob' without 'globs'`:** aggiungi una lista `globs: ["**/*.py"]` non vuota al frontmatter della regola, oppure cambia `scope` in `always` / `model` / `manual`.
- **`Checksum mismatch for org pack`:** l'SHA-256 ricalcolato del payload scaricato non corrispondeva a `content_sha256`; nessun file è stato scritto. Ripubblica o verifica l'integrità di proxy/trasporto.
- **`agent_compiler_drift` durante `spechatch verify`:** un file target IDE generato è stato modificato a mano in modalità committata (`gitignore_targets: false`). Modifica invece il file canonico in `agents.compiler.source_dir` e riesegui `spechatch agents sync`.

---

## Prossimi passi

- **[Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)** — Esplora il catalogo da 31 pack, cerca nei marketplace pubblici e collega il server MCP a 19 tool.
- **[Riferimento configurazione `spechatch.project.yml`](/it/guides/project-config-reference/)** — Riferimento completo allo schema per ogni impostazione di progetto.
- **[Riferimento CLI completo](/it/guides/cli-reference/)** — Riferimento esaustivo ai flag per `spechatch agents {sync,check,import,push,pull,registry,market}`.
