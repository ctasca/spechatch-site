---
title: "Guida a Skill e Rule Pack integrati"
description: "Riferimento ai 34 skill AI e 20 rule pack integrati in SpecHatch: ruolo di ciascuno, installazione, sync multi-IDE e uso quotidiano."
---

SpecHatch include **34 skill AI** e **20 rule pack** pronti all'uso — localizzati in **5 lingue** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100% offline-first e sincronizzati su tutti i tuoi IDE AI configurati (`antigravity`, `cursor`, `claude`, `codex`, `copilot` e altri) a partire da un singolo file `spechatch.project.yml`.

Invece di copiare template di prompt fragili tra repository diversi, dichiari quali skill e rule pack adotta il tuo team e lasci che `spechatch agents sync` mantenga ogni editor allineato.

![Catalogo degli skill e rule pack integrati in SpecHatch](/images/agents-catalog.webp)

## Come installare, elencare e sincronizzare

### 1. Esplora il catalogo integrato

```bash
# Elenca tutti gli skill e i rule pack disponibili
spechatch skills list
spechatch rules list

# Filtra per livello (core, methodology, tooling)
spechatch skills list --tier methodology
spechatch rules list --tier tooling
```

### 2. Aggiungi o rimuovi skill e rule pack

```bash
# Aggiungi skill di metodologia opzionali (es. Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Aggiungi rule pack di metodologia e linguaggio
spechatch rules add conventional-commits tdd-first python-uv

# Rimuovi un pack non più necessario
spechatch skills remove spechatch-bdd-testing

# Installa uno skill globalmente nella directory utente del tuo IDE (senza spechatch.project.yml)
spechatch skills add spechatch-setup-wizard --global --ide auto
```

Ogni comando `add` / `remove` aggiorna `spechatch.project.yml` e sincronizza automaticamente i file generati nei target IDE configurati.

### 3. Sincronizza manualmente tutti gli IDE configurati

```bash
# Materializza skill e regole gestite su tutte le destinazioni configurate
spechatch agents sync
```

![Sincronizzazione di skill e regole su più IDE AI](/images/agents-sync-9-ides.webp)

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
  skills:
    - spechatch-driven-development
    - spechatch-checkpoint
    - spechatch-pull-request
    - spechatch-planning-poker
  rule_packs:
    - spechatch-core
    - acceptance-criteria
    - python-uv
```

---

## Skill Core (22)

Gli skill Core guidano lo Spec-Driven Development quotidiano: verifica, memoria istituzionale e preparazione dei rilasci. Invocali tramite comandi slash (es. `/spechatch-checkpoint`, `/spechatch-review`, `/spechatch-pull-request`) oppure chiedendo direttamente al tuo agente AI.

| Skill | Cosa fa | Ancorato in |
| :--- | :--- | :--- |
| `spechatch-driven-development` | Workflow SDD completo: costituzione, decisioni, specifica, chiarificazione, ispezione, piano, task, verifica e sincronizzazione. | `spechatch new`, `clarify`, `verify`, `roadmap sync` |
| `spechatch-context` | Orientamento SDD di inizio sessione: carica costituzione, spec attive, `DEC-*`, `LL-*` e stato del branch Git. | `spechatch_context` / `spechatch status` |
| `spechatch-checkpoint` | Controllo completo di prontezza: contesto SDD, allineamento workflow, salute MCP + Incubator e verifica branch Git. | `spechatch_context`, `spechatch_doctor` |
| `spechatch-understand` | Spiega cosa è stato effettivamente implementato per qualsiasi spec, epic, bugfix o hotfix (taglio tecnico o divulgativo). | `spechatch understand <ID>` |
| `spechatch-roadmap-summarize` | Genera riepiloghi sprint, release o esecutivi su misura per il pubblico (con invio webhook opzionale). | `spechatch roadmap summarize` |
| `spechatch-decisions` | Interroga, registra, sostituisce o depreca le Decisioni Architetturali (`DEC-*`) e le alternative scartate. | `spechatch decisions` |
| `spechatch-lessons` | Cattura, interroga, ritira e promuove Lezioni Apprese (`LL-*`) mirate per percorso file. | `spechatch lessons` |
| `spechatch-retro` | Conduce retrospettive basate su evidenze (sprint, release o epic) e trasforma i riscontri in `LL-*` o `DEC-*`. | `spechatch retro` |
| `spechatch-pull-request` | Genera titoli PR deterministici e descrizioni Markdown pronte da incollare a partire dal tuo template. | `spechatch git pr` |
| `spechatch-ask` | Risponde a domande su CLI, configurazione e workflow SpecHatch basandosi sulle guide ufficiali `spechatch.dev/guides`. | `spechatch ask` |
| `spechatch-search` | Ricerca BM25 deterministica su spec locali, epic, bugfix, decisioni e lezioni. | `spechatch search` |
| `spechatch-link-spec` | Collega le spec a Jira, GitHub, GitLab, Linear, Notion e oltre 13 provider con lookup inverso. | `spechatch link` |
| `spechatch-release` | Esegue l'intero gate di rilascio TDLE: `verify --lint-tests`, attribuzione test, audit sicurezza, SemVer e `attest`. | `spechatch attest`, `verify`, `version` |
| `spechatch-review` | Esegue una review PR/diff ancorata alla spec contro criteri BDD `AC-*`, `DEC-*` attive e controlli anti-fake-green. | `spechatch verify --diff --lint-tests` |
| `spechatch-security` | Esegue audit di sicurezza in profondità, scansioni SARIF, anteprima sandbox IDE e igiene dei token. | `spechatch security audit/scan`, `sandbox` |
| `spechatch-triage` | Workflow disciplinato bugfix/hotfix: cerca contesto pregresso, scrivi prima un test di regressione in rosso, correggi e attribuisci. | `spechatch new bugfix/hotfix`, `test run` |
| `spechatch-onboard` | Offre a un nuovo collega o a un repository brownfield un tour SDD in sola lettura di 5 minuti. | `spechatch setup summarize`, `hatch --dry-run` |
| `spechatch-setup-wizard` | Procedura guidata interattiva zero-CLI per repository nuovi o brownfield: scansiona lo stack, genera la costituzione, sincronizza skill/regole IDE, avvia spec e CI opzionali ed esegue doctor. | `spechatch init --scan`, `constitute`, `agents sync`, `doctor` |
| `spechatch-workspace` | Gestore workspace e pack zero-CLI: modifica `spechatch.project.yml`, gestisci/importa skill e regole, avvia `spechatch board`, installa hook, genera `Makefile`/`justfile` e aggiorna la CLI. | `spechatch config`, `agents`, `board`, `install-hooks` |
| `spechatch-spec-ops` | Manutenzione e recupero spec zero-CLI: promuovi `BS-*`/`NTH-*`, apri revisioni living, azzera `needs_revalidation`, risolvi conflitti ID/ROADMAP e sincronizza spec `DRAFT-*` offline. | `spechatch promote`, `revise`, `revalidate`, `resolve`, `sync` |
| `spechatch-incubator-ops` | Operazioni opt-in Team Incubator: setup self-hosted, RBAC e amministrazione, webhook azionabili e ispezione sicura mascherata dei segreti. | `spechatch incubator`, `admin`, `webhook`, `secret list` |
| `spechatch-sync-cursor` | Mantiene `.agents/rules/*.md` sincronizzato con i mirror `.cursor/rules/*.mdc`. | `spechatch rules sync` |

![Uso di /spechatch-ask per distinguere Lezioni Apprese e Decisioni Architetturali](/images/skill-spechatch-ask.webp)

![Uso di /spechatch-understand per verificare la governance di DEC-0001 prima dell'implementazione](/images/skill-spechatch-understand.webp)

---

## Skill di Metodologia Opzionali (12)

Installa solo gli skill di metodologia che rispecchiano il modo di lavorare del tuo team (`spechatch skills add <nome>`):

| Skill | Cosa fa |
| :--- | :--- |
| `spechatch-planning-poker` | Planning Poker Agile Umano-AI interattivo con carte Fibonacci rigide (`1, 2, 3, 5, 8, 13, 21, ?`), rivelazione al buio, discussione degli scostamenti e salvataggio via `spechatch estimate`. |
| `spechatch-bdd-testing` | Workflow BDD/Gherkin agnostico che traduce gli `AC-*` della spec in file `.feature` riutilizzabili e step definition componibili. |
| `spechatch-domain-driven-design` | DDD strategico e tattico: Event Storming, Ubiquitous Language, Bounded Context, Aggregate, Value Object e Domain Event. |
| `spechatch-architecture-design` | Valuta compromessi architetturali (stile ADR), confini di modulo e pattern pragmatici dentro `plan.md`. |
| `spechatch-hatch` | Onboarding SDD brownfield: scopre le superfici di codice con `spechatch hatch --dry-run`, genera bozze di spec e guida la chiarificazione. |
| `spechatch-blueprint` | Blueprinting architetturale greenfield e grandi iniziative tramite `spechatch create blueprint` e scomposizione in Epic/Spec. |
| `spechatch-code-review` | Checklist strutturata di code review spec-verso-diff (correttezza, casi limite, contratti, copertura). |
| `spechatch-bug-triage` | Workflow di root-cause analysis (riproduci, isola l'invariante, test di regressione in rosso, fix minimale). |
| `spechatch-safe-refactor` | Refactoring a comportamento invariato con test di caratterizzazione e piccoli passi verificati. |
| `spechatch-security-review` | Checklist di security review su segreti, autenticazione/autorizzazione, validazione input ed esposizione dipendenze. |
| `spechatch-semver` | Workflow di incremento Semantic Versioning (`PATCH` / `MINOR` / `MAJOR`) e aggiornamento sincronizzato dei manifesti. |
| `spechatch-accessibility-audit` | Checklist di audit WCAG 2.1 AA (semantica HTML, focus tastiera, ARIA, contrasto, riduzione animazioni). |

---

## Rule Pack integrati (20)

I rule pack sono guardrail persistenti iniettati in `.agents/rules/` e compilati verso Cursor, Claude Code, Copilot, Windsurf, Codex e gli altri IDE supportati.

### Rule Pack Core (4)
- **`spechatch-core`** — Workflow spec-first, registrazione nella roadmap e rispetto del ciclo di vita Incubator.
- **`gitflow`** — Mai implementare direttamente sui branch protetti; lavora su branch GitFlow con Conventional Commits.
- **`quality-gate`** — Impone l'esecuzione dei target canonici di lint, typecheck e test prima di ogni commit.
- **`release`** — Sincronizza gli incrementi di versione SemVer su tutti i manifesti del progetto prima dei commit di rilascio.

### Rule Pack Metodologia (12)
- **`acceptance-criteria`** — Richiede checkbox BDD `GIVEN / WHEN / THEN` numerati `AC-*` in spec, epic, bugfix e hotfix.
- **`conventional-commits`** — Commit atomici in formato Conventional Commits con marcatori espliciti per breaking change.
- **`tdd-first`** — Scrivi prima test automatizzati in rosso rispetto al codice di produzione; mai eliminare o indebolire asserzioni.
- **`security-hygiene`** — Zero segreti hardcoded, query parametrizzate, validazione degli input e redazione dei segreti.
- **`sql-migrations`** — Migrazioni database forward-only o reversibili; mai modificare migrazioni già applicate.
- **`docs-sync`** — Mantieni `README.md`, `.env.example` e documentazione CLI/API sincronizzati nella stessa PR.
- **`always-bump-semver`** — Attiva `spechatch-semver` prima di ogni commit per tenere allineati i manifesti.
- **`clean-code`** — Funzioni brevi a responsabilità singola, guard clause, nomi chiari e zero codice morto.
- **`design-patterns`** — Principi SOLID, composizione invece di ereditarietà e pragmatismo KISS/YAGNI.
- **`accessibility`** — Guardrail UI WCAG 2.1 AA (HTML semantico, focus tastiera, etichette, contrasto, ARIA valido).
- **`domain-driven-design`** — Ubiquitous Language, Bounded Context/ACL, Aggregate piccoli riferiti per ID e Value Object immutabili.
- **`typed-config`** — Centralizza le variabili d'ambiente in configurazioni tipizzate (niente `os.getenv`/`process.env` sparsi) e mantiene sincronizzati `.env.example` e documentazione.

### Rule Pack Linguaggi e Tooling (4)
- **`python-uv`** — Disciplina Python moderno + `uv` (`uv run` / `uv add`, tipizzazione rigorosa, `ruff` / `mypy`).
- **`typescript-strict`** — TypeScript strict (`noImplicitAny`, `strictNullChecks`, tipi di dominio espliciti, igiene del lockfile).
- **`go-standard`** — Go idiomatico (`gofmt`, `go vet`, wrapping esplicito `%w`, table-driven test).
- **`rust-cargo`** — Rust idiomatico (`cargo fmt`, `clippy -D warnings`, propagazione `?` al posto di `.unwrap()`).

---

## Flusso quotidiano consigliato

Una sessione SpecHatch tipica ruota attorno a 4 comandi slash:

1. **Inizio sessione:** `/spechatch-checkpoint` — carica costituzione, spec attive, `DEC-*`, `LL-*`, salute MCP e branch Git.
2. **Prima di programmare:** `/spechatch-planning-poker` — esegue un rapido turno Fibonacci al buio per far emergere vincoli nascosti prima di scrivere codice.
3. **Implementazione:** `/spechatch-driven-development` — guida Specify → Clarify → Plan → Tasks → Implement → Verify con checkpoint umani.
4. **Prima della PR e fine sprint:** `/spechatch-pull-request` genera una descrizione PR pronta dal tuo template, e `/spechatch-retro` trasforma gli attriti di consegna in lezioni `LL-*` durature.

Vedi anche: [Retrospettive e Planning Poker AI](/it/guides/retrospectives-and-planning-poker/) · [Compilatore Universale di Agenti](/it/guides/universal-agent-compiler/)
