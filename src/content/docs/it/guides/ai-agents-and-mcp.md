---
title: "Agenti AI e MCP nativo"
description: "Sincronizza 47 pack di skill e regole su Antigravity, Cursor, Claude Code, Codex e Copilot, crea pack personalizzati e connetti il server MCP nativo."
---
`spechatch` tratta gli agenti di coding AI come membri del team di prima classe combinando **skill e rule pack versionati** (sincronizzati su 5 IDE) con un **server nativo Model Context Protocol (MCP)** che espone 11 tool SDD e 3 risorse live.


---

## 1. Esplora e abilita il catalogo agenti a 3 livelli

`spechatch` include **47 pack integrati** (28 skill + 19 rule pack) localizzati in 5 lingue (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`):

- **Core:** skill di workflow SDD (`spechatch-driven-development`, `spechatch-context`, `spechatch-checkpoint`, `spechatch-sync-cursor`, `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions`, `spechatch-lessons`, `spechatch-retro`, `spechatch-ask`, `spechatch-search`, `spechatch-link-spec`, `spechatch-release`, `spechatch-review`, `spechatch-security`, `spechatch-triage`, `spechatch-onboard`) e guardrail (`spechatch-core`, `gitflow`, `quality-gate`, `release`).
- **Tier 1 — Metodologia:** `spechatch-code-review`, `spechatch-bug-triage`, `spechatch-safe-refactor`, `spechatch-security-review`, `spechatch-semver`, `spechatch-architecture-design`, `spechatch-accessibility-audit`, `spechatch-bdd-testing`, `spechatch-domain-driven-design`, `spechatch-hatch`, più i rule pack (`conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `acceptance-criteria`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`).
- **Tier 2 — Tooling:** pack rilevati dallo stack (`python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`).
- **Tier 3 — Personalizzati / Team:** directory locale al repo `.spechatch/packs/` o directory condivise di team configurate in `agents.pack_dirs`.

```bash
# Esplora l'intero catalogo (o filtra con --tier core|methodology|tooling|custom)
spechatch agents catalog

# Abilita i pack in spechatch.project.yml e sincronizza subito
spechatch agents add spechatch-code-review acceptance-criteria clean-code python-uv --sync

# Visualizza l'anteprima dei diff prima di scrivere
spechatch agents sync --diff
```

![Output di spechatch agents catalog che mostra tutte le 29 skill e rule pack inclusi](/images/agents-catalog.png)

### Target IDE / Agenti supportati

Configura `agents.targets` in `spechatch.project.yml` per replicare automaticamente i file gestiti su qualsiasi combinazione di:

| Target | Percorsi generati |
| :--- | :--- |
| `antigravity` | `.agents/skills/*/SKILL.md`, `.agents/rules/*.md` |
| `cursor` | `.cursor/rules/*.mdc` |
| `claude` | `.claude/skills/*/SKILL.md`, blocco gestito in `CLAUDE.md` |
| `codex` | Blocco gestito in `AGENTS.md` |
| `copilot` | `.github/skills/*/SKILL.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` |

> **Non distruttivo per progettazione:** `spechatch` aggiorna solo i file che contengono `<!-- managed-by: spechatch -->` e non sovrascrive mai le tue regole scritte a mano a meno che tu non passi `--force`.

---

## 2. Crea pack personalizzati / di team (Tier 3)

Inserisci le skill e le regole personalizzate della tua organizzazione in `.spechatch/packs/` (o in qualsiasi directory elencata in `agents.pack_dirs`):

```text
.spechatch/packs/
├── skills/
│   └── api-design/
│       └── SKILL.md
└── rules/
    └── logging-standards.md
```

I pack personalizzati supportano i segnaposto `{{project}}`, `{{specs_dir}}` e `{{locale}}`, possono sovrascrivere i pack integrati e vengono replicati automaticamente su tutti gli `agents.targets` configurati quando esegui `spechatch agents sync`.

### Installare skill da repository GitHub pubblici e marketplace (`spechatch agents market`)

Scopri e installa pacchetti `SKILL.md` della community o mantenuti dall'organizzazione direttamente in `.spechatch/packs/skills/<name>/` con **scansione di sicurezza automatica Layer 1 pre-installazione** (blocca caratteri Unicode nascosti di tipo "Rules File Backdoor" e segreti esposti prima di scrivere alcunché su disco) e tracciamento della provenienza in `.spechatch-source.json`:

```bash
# Elenca le skill in qualsiasi repo GitHub pubblico (download tarball — evita i rate limit delle API REST)
spechatch agents market list anthropics/skills

# Cerca nei marketplace configurati in agents.marketplaces (o in repo/indici JSON --source ad-hoc)
spechatch agents market search "pdf" --source anthropics/skills

# Scansiona per sicurezza, installa in .spechatch/packs/skills/, abilita in config e sincronizza su tutti gli IDE
spechatch agents market install anthropics/skills pdf --sync

# Riscarica e riscansiona le skill installate dai marketplace
spechatch agents market update --sync
```

![Output di spechatch agents market search che mostra le skill trovate con comandi di installazione pronti da copiare](/images/agents-market-search.png)

---

## 3. Override dei template specifici del progetto (`.spechatch/templates/`)

Sia i comandi CLI (`spechatch new`, `spechatch constitute`, `spechatch create blueprint`) sia gli agenti AI che chiamano MCP (`spechatch_new_spec`) utilizzano automaticamente **template Markdown specifici del progetto** ogni volta che inserisci file di override sotto `paths.templates_dir` (predefinito: `.spechatch/templates/`).

> **Git-friendly per progettazione:** `.spechatch/.gitignore` ignora automaticamente `.spechatch/.env` (segreti locali) mantenendo committabili `.spechatch/templates/` e `.spechatch/packs/`, così l'intero team e ogni agente AI condividono esattamente gli stessi template.

### Struttura delle directory e risoluzione degli override

```text
.spechatch/templates/
├── constitution.md              # Sovrascrive `spechatch constitute`
├── blueprint.md                 # Sovrascrive `spechatch create blueprint`
├── bugfix.md                    # Sovrascrive il tipo a file singolo `bugfix`
├── hotfix.md                    # Sovrascrive il tipo a file singolo `hotfix`
├── brainstorm.md                # Sovrascrive il tipo a file singolo `brainstorm`
├── epic/
│   └── EPIC.md                  # Sovrascrive il tipo multi-artefatto `epic`
└── spec/
    ├── specification.md         # Sovrascrive `spec` -> specification.md
    ├── plan.md                  # Sovrascrive `spec` -> plan.md
    └── tasks.md                 # Sovrascrive `spec` -> tasks.md
```

Qualsiasi file omesso ricade in modo pulito sul template localizzato integrato di `spechatch` — così puoi sovrascrivere solo `.spechatch/templates/spec/specification.md` senza dover mantenere copie di `plan.md` o `tasks.md`.

### Token segnaposto sicuri

`spechatch` utilizza una sostituzione di stringhe sicura (funzionano sia `{{token}}` sia `{token}`, mentre le parentesi graffe di JSON/codice restano intatte):

| Tipo di template | Segnaposto supportati |
| :--- | :--- |
| **Spec, Epic e tipi a file singolo** (`spec/`, `epic/`, `<kind>.md`) | `{{id}}`, `{{kind}}`, `{{title}}`, `{{status}}`, `{{created}}`, `{{updated}}`, `{{epic_id}}`, `{{version}}` |
| **Constitution** (`constitution.md`) | `{{project}}`, `{{languages}}`, `{{frameworks}}`, `{{mode}}`, `{{date}}` |
| **Blueprint** (`blueprint.md`) | `{{name}}`, `{{slug}}`, `{{project}}`, `{{date}}` |

Esempio di `.spechatch/templates/bugfix.md` personalizzato:

```markdown
# {{id}} — {{title}}

## 1. Reproduction Steps
- [ ] Minimal failing test added

## 2. Root Cause Analysis
[NEEDS CLARIFICATION: describe root cause]

## 3. Acceptance Criteria
- [ ] **AC-1:** **GIVEN** ..., **WHEN** ..., **THEN** ...
```

*(Il frontmatter YAML viene generato e gestito automaticamente da `spechatch` — scrivi solo il corpo Markdown nel tuo template di override.)*

---

## 4. Collega il server MCP nativo (extra `[mcp]`)

Il server MCP nativo consente agli agenti di generare spec, verificare la deriva, sincronizzare roadmap, eseguire test, aggiornare versioni e coordinarsi con l'Incubator tramite JSON strutturato — senza fragile parsing della shell.

### Risorse (3) e Tool (11 in `full` / 5 in `core`)

- **Risorse:** `spechatch://constitution`, `spechatch://roadmap`, `spechatch://config`
- **Profilo `full` (predefinito, 11 tool — tutti e 11 funzionano in locale):** `spechatch_context` *(contesto + `list_only` & priorità `touched_files`)*, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify` *(`verify` / `inspect` / `all`)*, `spechatch_roadmap_sync`, `spechatch_spec_lifecycle` *(`step` / `claim` / `release` / `revise` / `promote`)*, `spechatch_epic` *(`status` / `next` — avanzamento locale e prontezza `depends_on`; i lease multi-agente richiedono Incubator)*, `spechatch_doctor` *(audit workspace + healthcheck `remote_only`)*, `spechatch_security` *(`audit` / `scan` / `all`)*, `spechatch_test_run`, `spechatch_version` *(`show` / `bump`)*
- **Profilo `core` opt-in (`--profile core` o `SPECHATCH_MCP_PROFILE=core`, 5 tool):** Espone solo i 5 tool SDD essenziali (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify`, `spechatch_roadmap_sync`) più tutte e 3 le risorse per ridurre l'ingombro di token degli schemi su modelli più piccoli o veloci. Passa `"args": ["mcp", "--profile", "core"]` nella configurazione MCP del tuo IDE per attivarlo.
- **Priorità delle decisioni per file (`touched_files`):** Gli agenti possono passare `touched_files: ["src/billing/invoice.py"]` a `spechatch_context` (con o senza `spec_id`) affinché le decisioni architetturali attive corrispondenti siano annotate con `matches_spec_scope: true` e ordinate per prime.


### Esempi di configurazione client

Installa una sola volta la CLI globale con l'extra MCP tramite `uv tool install "spechatch[mcp]"` (così il binario `spechatch` è nel `PATH`), poi configura l'IDE per avviare direttamente `spechatch mcp`:

#### Locale al progetto — Cursor (`.cursor/mcp.json`) e Claude Code (`.mcp.json`)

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

#### VS Code / GitHub Copilot (`.vscode/mcp.json`)

```json
{
  "servers": {
    "spechatch": {
      "type": "stdio",
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### Plugin workspace Antigravity (`.agents/plugins/spechatch/`)

Crea `plugin.json` (`{"name": "spechatch"}`) e `mcp_config.json`:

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

#### Codex CLI (`.codex/config.toml`)

```toml
[mcp_servers.spechatch]
command = "spechatch"
args = ["mcp"]
```

> **Suggerimento (macOS / IDE GUI):** le app desktop spesso non ereditano il `PATH` della shell. Usa il percorso assoluto restituito da `which spechatch` (es. `/Users/<you>/.local/bin/spechatch`) nelle configurazioni MCP globali. Se stai sviluppando in un virtualenv locale senza installazione globale, puoi usare in alternativa `"command": "uv"` con `"args": ["run", "--extra", "mcp", "spechatch", "mcp"]`.

---

## 5. Abilita la sincronizzazione automatica con l'Incubator (`SPECHATCH_INCUBATOR_AUTO_SYNC`)

Quando usi un server Incubator, abilita la sincronizzazione automatica una volta sola così sia i comandi CLI sia i tool MCP restano allineati con il ledger remoto (con fallback locale trasparente se sei offline):

```bash
spechatch secret put INCUBATOR_AUTO_SYNC true
```

In pratica, il tuo agente AI ora esegue l'intero ciclo SDD end-to-end — verificando le spec, rigenerando `CHANGELOG.md`, sincronizzando `ROADMAP.md` su Neon, eseguendo i test tramite `spechatch_test_run` e fermandosi ai checkpoint di approvazione umana:

![Agente AI che esegue end-to-end verifica SDD, sincronizzazione roadmap e attribuzione dei test](/images/agent-sdd-workflow.png)

---

## 6. Compilatore universale di agenti (`agents.compiler`, opt-in)

*Pensalo come l'USB-C per regole e skill degli agenti AI — scrivi una volta, compila in modo deterministico su ogni IDE.*

> **Guida completa di approfondimento:** consulta **[Compilatore universale di regole e skill per agenti](/it/guides/universal-agent-compiler/)** per il diagramma della pipeline architetturale, il riferimento al frontmatter canonico, la matrice completa di compilazione su 9 IDE, le modalità committata vs. zero-clutter `gitignore_targets: true`, l'importazione brownfield, l'RBAC del registro Org Pack dell'Incubator e la risoluzione dei problemi del security gate.

Quando vuoi una singola directory canonica di authoring (`.spechatch/agents/{rules,skills}`) compilata fino a **9 target IDE** (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, `windsurf`, `cline`, `roo`, `continue`), abilita l'opzione `agents.compiler` in `spechatch.project.yml`:

```yaml
agents:
  targets: [antigravity, cursor, claude, codex, copilot, windsurf, cline, roo, continue]
  compiler:
    enabled: true                   # opt-in esplicito (predefinito: false)
    source_dir: .spechatch/agents   # cartella canonica {rules,skills}
    gitignore_targets: false        # true = zero ingombro IDE in Git (ogni dev imposta SPECHATCH_AGENT_TARGETS)
    security_gate: true             # gate Layer 1 per segreti / Unicode nascosti / prompt injection
```

### Importare regole brownfield esistenti (`spechatch agents import`)

Migrare un repository che ha già file scritti a mano come `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `.claude/rules/*.md`, `.github/instructions/*.instructions.md` o `.windsurf/rules/*.md` richiede un solo comando. `spechatch agents import` salta automaticamente i file `<!-- managed-by: spechatch -->`, deduplica le regole replicate tra IDE ed esegue il security gate Layer 1 prima di scrivere:

```bash
# Anteprima di cosa verrà saltato, deduplicato e importato
spechatch agents import --dry-run

# Importa in .spechatch/agents/{rules,skills}
spechatch agents import

# Compila in modo deterministico su ogni IDE configurato e verifica zero deriva
spechatch agents sync
spechatch agents check
```

![spechatch agents import --dry-run che mostra l'esclusione dei file gestiti, la deduplicazione cross-IDE e le importazioni canoniche pianificate](/images/agents-import-dry-run.png)

### Condividere pack tra repository (`spechatch agents push` / `pull` / `registry`)

I team che utilizzano un server Incubator condiviso possono pubblicare una volta sola pack versionati a livello di organizzazione (`maintainer+`/`superuser`) e scaricarli in qualsiasi repository con verifica checksum SHA-256 + sicurezza Layer 1:

```bash
# Pubblica un pack canonico da .spechatch/packs/acme-security/ sull'Incubator
spechatch agents push acme-security --version 1.0.0 --description "Org security rules"

# Elenca gli org pack pubblicati sull'Incubator
spechatch agents registry

# Scarica in un altro repo e compila subito su tutti gli IDE configurati
spechatch agents pull acme-security --sync
```

### Cercare nei marketplace della community (es. `sickn33/agentic-awesome-skills`)

Puoi anche cercare su richiesta in qualsiasi repository GitHub pubblico di skill tramite `--source` (senza appesantire la ricerca predefinita):

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search su sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 6. Sandbox OS Zero-Token e Bridge MCP (`E-0007`)

Le regole di prompt come *"non leggere mai `~/.ssh` o `.env`"* consumano token di contesto a ogni turno e sono applicate solo in modo morbido. SpecHatch consente di spostare questi confini in **file di sandbox zero-token applicati a livello di OS e IDE**, mantenendo `spechatch mcp` come bridge lato host per la sincronizzazione con Incubator:

```bash
# 1. Configura la policy di sandbox canonica via CLI (con autocompletamento shell)
spechatch config set sandbox.enabled true
spechatch config add sandbox.targets claude-code cursor codex jetbrains vscode
spechatch config set sandbox.network.mode allowlist
spechatch config add sandbox.network.allowed_domains pypi.org github.com

# 2. Visualizza i diff e compila le configurazioni native di sandbox/ignore per gli IDE (zero token di prompt)
spechatch sandbox compile --dry-run
spechatch sandbox compile

# 3. Verifica zero deriva, prerequisiti OS e sicurezza delle configurazioni sandbox
spechatch sandbox compile --check
spechatch security audit --category workspace
spechatch doctor --skip-remote
```

- **Target locali al repository:** `.claude/settings.json` (`claude-code`), `.cursor/sandbox.json` (`cursor`), `.codex/config.toml` (`codex`), `.aiignore` (`jetbrains` — più `--global` opt-in `~/.junie/allowlist.json`) e `.vscode/settings.json` (`vscode`).
- **Google Antigravity:** Antigravity mantiene intenzionalmente la propria sandbox del terminale fuori dal repository affinché i repo non fidati non possano indebolirla. Configurala globalmente in `~/.gemini/antigravity-cli/settings.json` (`enableTerminalSandbox: true`) oppure per progetto nell'interfaccia Antigravity sotto **Settings > Projects**, continuando a usare `spechatch mcp` affinché la sincronizzazione Incubator funzioni anche da terminali sandbox senza rete.

---

## Prossimi passi

- **[Configurazione del server Incubator](/it/guides/incubator-setup/)** — Distribuisci il server Incubator multi-progetto condiviso con RBAC e ID atomici.
- **[Webhook e notifiche](/it/guides/webhooks-and-notifications/)** — Instrada in tempo reale gli eventi del ciclo di vita di agenti e spec verso Slack, Discord o Teams.
