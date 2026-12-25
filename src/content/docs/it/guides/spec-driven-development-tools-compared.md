---
title: "Strumenti di Spec-Driven Development a confronto: SpecHatch vs. GitHub Spec Kit vs. Kiro vs. OpenSpec"
description: "Confronto tecnico onesto tra SpecHatch, GitHub Spec Kit, AWS Kiro e OpenSpec: verifiche offline, server MCP, attribuzione test, compilatore multi-IDE e board live."
---

Lo **Spec-Driven Development (SDD)** è diventato rapidamente l'antidoto standard al *vibe coding* fragile basato solo sulla chat. Invece di lasciare che un agente AI improvvisi da prompt effimeri, l'SDD salva specifiche Markdown versionate in Git prima di scrivere codice.

Nel 2026 quattro strumenti dominano lo spazio SDD: **SpecHatch**, **GitHub Spec Kit**, **Kiro (AWS)** e **OpenSpec (Fission AI)**. Condividono lo stesso principio — *l'intento vive in Git, non nella cronologia della chat* — ma fanno scelte architetturali molto diverse su verifiche deterministiche, vincolo all'IDE, testing e visibilità di team.

## Guida rapida alla scelta (TL;DR)

- **Scegli [GitHub Spec Kit](https://github.com/github/spec-kit)** se cerchi un workflow leggero a comandi slash (`/specify`, `/plan`, `/tasks`) agnostico rispetto all'agente, legato all'ecosistema GitHub.
- **Scegli [Kiro](https://kiro.dev)** se vuoi un IDE AI completo (fork VS Code / Code OSS di AWS) con specifiche in sintassi EARS, file *steering* e *hooks* nativi nell'editor.
- **Scegli [OpenSpec](https://openspec.dev)** se preferisci una CLI Node/npm leggerissima per repository brownfield basata su *delta spec* (`openspec/changes/`) su oltre 30 assistenti AI senza gate rigidi.
- **Scegli SpecHatch** se vuoi **verifiche deterministiche senza API key LLM** che scalano dallo **sviluppo solo offline in Git** alla **collaborazione di team in tempo reale** tramite il server self-hosted **Incubator** — con anti-drift, `--lint-tests`, attribuzione JUnit, `DEC-*`/`LL-*`, compilatore per 9 IDE, server MCP a 11 tool e **Live Spec Board & Dependency Graph**.

---

## Matrice di confronto

| Capacità | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) | Kiro (AWS) | OpenSpec (`openspec`) |
| --- | --- | --- | --- | --- |
| **Formato** | CLI Python + MCP 11 tool + Incubator opzionale | CLI Python + comandi slash | IDE AI completo (Code OSS) | CLI Node/npm + skill `/opsx:*` |
| **Open source** | Open source (MIT), core 100% locale | Open source (MIT) | IDE proprietario (AWS) | Open source (MIT) |
| **Zero API key LLM** | **Sì** — tutti i gate CLI sono deterministici | Scaffolding locale; workflow via LLM IDE | Richiede backend Kiro / AWS | CLI locale; workflow via LLM IDE |
| **Supporto IDE / Agenti** | **Agnostico** (compila regole/skill per 9 IDE AI) | **Agnostico** (10+ assistenti) | **Solo Kiro IDE** | **Agnostico** (30+ assistenti) |
| **Formato specifiche** | Markdown + frontmatter YAML rigoroso (`specs/`) | Markdown (`.specify/`) | Markdown + EARS (`.kiro/specs/`) | Delta spec Markdown (`openspec/changes/`) |
| **Gate anti-ambiguità** | `clarify` + `inspect` deterministici (`[NEEDS CLARIFICATION]`) | `/clarify` (guidato da LLM) | Rifinitura EARS nell'IDE | `/opsx:explore` (guidato da LLM) |
| **Rilevamento test falsi-verdi** | **Sì** (`verify --lint-tests` via AST) | No | No | No |
| **Attribuzione test JUnit** | **Sì** (`test run` mappa pass/fail per spec) | No | No | No |
| **Decisioni Architetturali (`DEC-*`)** | **Sì** — legate a file glob, avvisi su diff staged | Solo file constitution | File steering (`.kiro/steering/`) | `design.md` per modifica |
| **Lezioni Apprese (`LL-*`) & Retro** | **Sì** — auto-match su `error_signature` + `spechatch retro` | No | No | No |
| **Entrypoint canonici** | **Sì** — impone `Makefile`/`Justfile`/`package.json` | No | IDE Hooks (`.kiro/hooks/`) | Schemi custom (`config.yaml`) |
| **Server MCP nativo** | **Sì** — 11 tool (`full`) / 5 tool (`core`) stdio | MCP locale sperimentale | Client MCP | Basato su skill |
| **Sviluppo Solo vs. Team** | **Entrambi:** modalità solo offline 100% **+** server self-hosted **Incubator** (lease attivi, board SSE condivisa, storico test multi-dev, webhook) | Solo / PR Git | Solo IDE / PR Git | Solo / PR Git (cross-repo beta) |
| **Live Spec Board & Grafo** | **Sì** (`spechatch board --local` o Incubator SSE con spinner test per utente) | No | Pannello spec integrato nell'IDE | No |
| **Attestazione crittografica** | **Sì** (`spechatch attest` bundle SHA-256) | No | No | No |

---

## Analisi dettagliata di ogni strumento

### 1. GitHub Spec Kit (`specify`)
Combina una CLI Python (`specify init`, `specify check`) con comandi slash strutturati (`/constitution`, `/specify`, `/clarify`, `/plan`, `/tasks`, `/analyze`, `/implement`) nella cartella `.specify/`.
- **Punti di forza:** modello mentale immediato per team GitHub, template per oltre 10 agenti AI, zero lock-in.
- **Limiti:** affidato principalmente ai prompt LLM; non include linting AST dei test, attribuzione JUnit né una board visuale live.

### 2. Kiro (AWS)
Un IDE agentico basato su Code OSS incentrato su **Specs** (`.kiro/specs/` con notazione EARS), **Steering** (`.kiro/steering/`) e **Hooks** (`.kiro/hooks/`).
- **Punti di forza:** esperienza integrata molto curata, sintassi EARS nativa e automazioni su salvataggio file.
- **Limiti:** vincola il team all'uso di Kiro IDE (non utilizzabile nativamente da chi lavora in Cursor, Claude Code, Codex o Antigravity).

### 3. OpenSpec (Fission AI)
CLI open source Node/npm (`@fission-ai/openspec`) pensata per repository esistenti tramite *delta spec* (`openspec/changes/`) e comandi `/opsx:propose`, `/opsx:apply`, `/opsx:archive`.
- **Punti di forza:** bassissimo attrito su progetti brownfield e compatibilità con oltre 30 assistenti AI.
- **Limiti:** rinuncia intenzionalmente a gate deterministici in CI, linting dei test, registro decisioni/lezioni e board condivisa.

### 4. SpecHatch (`spechatch`)
CLI Python offline-first, server MCP a 11 tool e server opzionale **Incubator** progettati per **SDD** e **Truth-Driven Lifecycle Engineering (TDLE)**.
- **Punti di forza:** verifiche deterministiche senza API key (`clarify`, `verify --staged --lint-tests`, `security audit`, `attest`, `retro`), attribuzione JUnit per specifica, decisioni `DEC-*` e lezioni `LL-*` auto-abbinate agli errori, compilatore per 9 IDE AI e **Live Spec Board & Dependency Graph**.
- **Limiti:** più strutturato di un semplice kit di prompt (eccessivo per prototipi usa-e-getta); il coordinamento multi-sviluppatore in tempo reale richiede l'Incubator self-hosted (`spechatch serve`).

---

## Sviluppo Solo vs. Collaborazione di Team (Server Incubator)

GitHub Spec Kit, Kiro e OpenSpec sono pensati soprattutto per uno **sviluppatore singolo in locale**: il coordinamento tra più persone passa solo dalle Pull Request Git. SpecHatch copre **entrambi gli scenari**:

- **Modalità Solo (zero server):** tutta la CLI e `spechatch board --local` funzionano 100% offline in Git.
- **Modalità Team (`spechatch serve` — Incubator self-hosted su SQLite, PostgreSQL, MySQL o MariaDB):** aggiunge **lease attivi sulle specifiche** per evitare conflitti tra sviluppatori e agenti in parallelo, **Live Spec Board in tempo reale via SSE** con spinner dei test per utente, registro condiviso di test JUnit, decisioni `DEC-*`, lezioni `LL-*` org-wide e notifiche webhook (Slack / Teams).

---

## Iniziare con SpecHatch in 30 secondi

```bash
uv tool install "spechatch[mcp]"
spechatch init --scan --auto-packs
spechatch hatch --dry-run
spechatch board --local
```

## Prossimi passi

- Segui la [Guida introduttiva (SDD locale)](/it/guides/getting-started/).
- Leggi [SDD e Vibe Coding a confronto](/it/guides/spec-driven-development-vs-vibe-coding/).
- Scopri come [Prevenire la deriva degli agenti AI in Git](/it/guides/prevent-ai-coding-agent-drift/) e [Sincronizzare regole Cursor, Claude e Copilot](/it/guides/sync-cursor-claude-copilot-rules/).
