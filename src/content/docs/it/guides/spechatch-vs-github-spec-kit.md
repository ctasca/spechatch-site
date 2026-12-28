---
title: "SpecHatch vs GitHub Spec Kit: confronto"
description: "Confronto tecnico tra SpecHatch e GitHub Spec Kit: verifiche offline, server MCP, attribuzione test JUnit, compilatore 9 IDE e migrazione."
---

> **Trasparenza e aggiornamento:** Questo confronto è pubblicato dal team di SpecHatch. Tutti i dettagli su GitHub Spec Kit sono verificati dalla documentazione pubblica ([github.com/github/spec-kit](https://github.com/github/spec-kit) e [speckit.org](https://speckit.org)) a **dicembre 2026**. Entrambi i progetti sono open-source con licenza MIT.

**SpecHatch** e **GitHub Spec Kit** condividono lo stesso principio di fondo: abbandonare il coding improvvisato in chat e salvare specifiche Markdown versionate in Git prima che un agente AI scriva codice di produzione.

La differenza sta in **ciò che accade dopo la bozza della specifica**. GitHub Spec Kit (`specify`) è uno starter kit leggero guidato da comandi slash e affiancato da un server MCP locale (`specify mcp`). SpecHatch (`spechatch`) aggiunge sopra le specifiche Git un motore deterministico di verifica pre-commit e CI: linting AST anti-fake-green dei test, attribuzione JUnit per singola spec, Decisioni Architetturali (`DEC-*`), Lezioni Apprese (`LL-*`) collegate agli stack trace, compilatore per 9 IDE AI e un server Incubator self-hosted opzionale per team in parallelo.

## Verdetto rapido

- **Scegli [GitHub Spec Kit](https://github.com/github/spec-kit)** se cerchi lo starter kit MIT più leggero possibile con comandi slash intuitivi (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`), supporto GitHub e un workflow guidato dai prompt.
- **Scegli [SpecHatch](/it/guides/getting-started/)** se vuoi **guardrail deterministici senza chiavi API LLM** identici in locale e in CI: blocco dei marker `[NEEDS CLARIFICATION]`, linting anti-fake-green (`verify --lint-tests`), attribuzione test JUnit per spec, comandi canonici `Makefile`/`justfile`, compilatore di regole per 9 IDE e una **Live Spec Board** opzionale per più sviluppatori e agenti.

---

## Matrice di confronto

| Capacità | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) |
| :--- | :---: | :---: |
| **Licenza e prezzo** *(dicembre 2026)* | MIT — Gratuito e open source (core 100% locale; Incubator self-hosted opzionale) | MIT — Gratuito e open source |
| **Runtime e installazione** | Python 3.11+ (`uv tool install spechatch` / `pip`) | Python (`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`) |
| **Specifiche in Git** | `specs/<id>-<slug>/` (`specification.md`, `plan.md`, `tasks.md`) + frontmatter YAML validato | Template Markdown in `.specify/` (`constitution`, `spec`, `plan`, `tasks`) |
| **Verifica CLI senza API LLM** | **Sì** — Tutti i gate (`clarify`, `inspect`, `verify`, `test run`, `attest`) sono deterministici | Parziale — Lo scaffolding CLI è locale; i controlli di fase dipendono dall'LLM dell'IDE |
| **Server MCP nativo** | **Sì** — Server stdio a 11 tool (`full`) / 5 tool (`core`) (`spechatch mcp`) | **Sì** — Server stdio locale (`specify mcp`) per artefatti e comandi |
| **Gate anti-ambiguità** | **Sì** — Blocco deterministico su `[NEEDS CLARIFICATION]` (`clarify` + `verify`) | Parziale — Flusso `/speckit.clarify` guidato dall'LLM |
| **Linting anti-fake-green dei test** | **Sì** — Linter AST poliglotta (`verify --lint-tests`: Python, JS/TS, Go, Rust, PHP) | No |
| **Attribuzione JUnit per spec** | **Sì** — Mappa pass/fail reali su ogni singola spec (`spechatch test run`) | No |
| **Rilevamento deriva live** | **Sì** — `verify --staged` / `--diff` intercetta modifiche non revisionate a spec completate | No |
| **Decisioni Architetturali (`DEC-*`)** | **Sì** — Mirate per glob di file, avvisi pre-commit, iniezione MCP solo delle decisioni attive | Parziale — Singolo file di costituzione (`.specify/memory/constitution.md`) |
| **Lezioni Apprese (`LL-*`) e Retro** | **Sì** — Matching automatico sugli errori di test + `spechatch retro` | No |
| **Compilatore multi-IDE** | **Sì** — Compila da un'unica sorgente verso 9 IDE AI con security gate anti prompt-injection | Parziale — Genera template per assistente al momento di `specify init` |
| **Comandi canonici** | **Sì** — Impone `Makefile` / `justfile` e vieta binari grezzi | No |
| **Coordinamento team e Board live** | **Sì** — `spechatch board --local` + Incubator FastAPI opzionale (ID atomici, lease TTL, SSE, RBAC, webhook) | Parziale — Solo branch e pull request Git |
| **Attestazione crittografica release** | **Sì** — Bundle SHA-256 (`spechatch attest`) | No |

---

## Le 5 differenze architetturali principali

### 1. Workflow guidato dai prompt vs. verifica deterministica

GitHub Spec Kit guida bene l'agente AI durante la stesura tramite comandi slash (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`). Resta però dipendente dalla disciplina del modello: non esegue un motore deterministico in pre-commit o CI che blocchi assert vuoti (`assert True`), modifiche non revisionate a spec completate o marker di ambiguità aperti.

SpecHatch trasforma le specifiche Markdown in **contratti verificabili meccanicamente**. `spechatch verify --staged --lint-tests` gira in pochi millisecondi senza chiamate LLM e fallisce in modo deterministico se restano marker `[NEEDS CLARIFICATION]`, se un test collegato è mancante o finto verde, o se le regole IDE compilate sono andate in deriva.

### 2. Server MCP nativi (`specify mcp` vs. `spechatch mcp`)

Entrambi offrono un server MCP stdio locale. `specify mcp` espone artefatti e comandi del progetto `.specify/`. `spechatch mcp` espone un ciclo di vita completo a 11 tool (o profilo compatto `core` a 5 tool) per allocare ID atomici, chiarire ambiguità, eseguire e attribuire suite JUnit, verificare la deriva e sincronizzare roadmap e Live Spec Board rispettando i gate di approvazione esclusivamente umani.

### 3. Regole multi-IDE e sicurezza

Se il team usa contemporaneamente Cursor, Claude Code, GitHub Copilot, Codex, Windsurf e Antigravity, mantenere allineati i file di regole a mano genera deriva costante. Il **Compilatore Universale di Agenti** di SpecHatch compila da un'unica sorgente verso 9 IDE AI, supporta `gitignore_targets: true` per mantenere pulite le PR e scansiona ogni regola contro prompt injection e segreti esposti prima di scrivere su disco.

### 4. Memoria istituzionale (`DEC-*` e `LL-*`)

Oltre a `specs/constitution.md`, SpecHatch mantiene **Decisioni Architetturali (`DEC-*`)** legate a glob di file (iniettate via MCP solo se `active`) e **Lezioni Apprese (`LL-*`)** abbinate automaticamente agli errori dei test falliti (`error_signature`), evitando che gli agenti ripetano errori già risolti.

### 5. Dal lavoro in singolo al team in parallelo

Entrambi funzionano al 100% in locale su Git. Quando più sviluppatori e agenti lavorano in parallelo sullo stesso repository, l'Incubator FastAPI opzionale di SpecHatch aggiunge ID atomici cross-branch, lease TTL per evitare conflitti sulla stessa spec, API key separate (`human`, `agent`, `ci`) e notifiche Slack/Discord/Teams.

---

## Migrare da GitHub Spec Kit (`.specify/`) a SpecHatch

La migrazione richiede pochi minuti e non modifica il codice applicativo:

```bash
spechatch init --scan
spechatch constitute --scan
spechatch agents import --dry-run
spechatch agents import
spechatch hatch --dry-run
spechatch install-hooks
```

Copia i principi da `.specify/memory/constitution.md` in `specs/constitution.md`, importa le regole IDE esistenti e usa `spechatch hatch` per generare le spec di base dai moduli esistenti.

### Quando SpecHatch è eccessivo (compromessi)

SpecHatch è un progetto open-source indipendente con una community più piccola rispetto al toolkit ufficiale di GitHub, e il suo frontmatter YAML rigoroso insieme ai gate di verifica aggiunge una struttura concreta. Se stai costruendo un prototipo veloce, uno script usa-e-getta o un piccolo repository personale in cui ti bastano template Markdown leggeri senza configurazione, **GitHub Spec Kit è più semplice e rapido per iniziare**.

## Prossimi passi

- [Guida introduttiva (SDD locale)](/it/guides/getting-started/) — Installa SpecHatch e verifica la tua prima spec in 5 minuti.
- [Strumenti SDD: Spec Kit, Kiro e OpenSpec](/it/guides/spec-driven-development-tools-compared/) — Confronto completo a 4 strumenti.
- [Previeni la deriva degli agenti AI in Git](/it/guides/prevent-ai-coding-agent-drift/) — Scopri come funziona `verify --staged --lint-tests`.
