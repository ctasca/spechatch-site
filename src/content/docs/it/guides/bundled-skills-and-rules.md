---
title: "Guida a Skill e Rule Pack integrati"
description: "Guida completa alle 30 skill AI e ai 19 rule pack integrati in SpecHatch: cosa fanno, come installarli e sincronizzarli su più IDE e come usarli ogni giorno."
---

SpecHatch include **30 skill AI** e **19 rule pack** pronti all'uso — tutti tradotti in **5 lingue** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100% offline-first e sincronizzati automaticamente sui tuoi IDE AI (`antigravity`, `cursor`, `claude`, `codex`, `copilot` e altri) da un unico `spechatch.project.yml`.

![Catalogo di skill e rule pack integrati in SpecHatch](/images/agents-catalog.png)

## Come installare, elencare e sincronizzare

```bash
# Elenca tutte le skill e i rule pack disponibili
spechatch skills list
spechatch rules list

# Installa skill opzionali di metodologia (es. Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Installa rule pack di metodologia e linguaggio
spechatch rules add conventional-commits tdd-first python-uv

# Sincronizza i file gestiti su tutti gli IDE configurati
spechatch agents sync
```

![Sincronizzazione di skill e regole su più IDE AI](/images/agents-sync-9-ides.png)

## Skill Core (18)

Le skill core governano lo sviluppo Spec-Driven quotidiano, le verifiche, la memoria architetturale e i rilasci:

- **`spechatch-driven-development`** — Flusso SDD end-to-end (Specify → Clarify → Plan → Tasks → Verify → Sync).
- **`spechatch-context`** e **`spechatch-checkpoint`** — Orientamento iniziale di sessione, verifica salute MCP/Incubator e stato branch Git.
- **`spechatch-understand`** — Spiega cosa è stato implementato per qualsiasi spec, epic, bugfix o hotfix (pubblico tecnico o stakeholder).
- **`spechatch-roadmap-summarize`** — Riepiloghi di sprint, release o executive con invio opzionale via webhook.
- **`spechatch-decisions`** e **`spechatch-lessons`** — Gestione della memoria duratura: Decisioni Architetturali (`DEC-*`) e Lessons Learned (`LL-*`).
- **`spechatch-retro`** — Retrospettive di sprint, release o epic basate su evidenze reali (`spechatch retro`).
- **`spechatch-pull-request`** — Genera titoli e descrizioni PR deterministici dal template del repository (`spechatch git pr`).
- **`spechatch-ask`** e **`spechatch-search`** — Risposte grounded sulle guide ufficiali (`spechatch ask`) e ricerca BM25 locale.
- **`spechatch-link-spec`** — Collega le spec a Jira, GitHub, GitLab, Linear, Notion e oltre 13 provider.
- **`spechatch-release`**, **`spechatch-review`**, **`spechatch-security`**, **`spechatch-triage`**, **`spechatch-onboard`**, **`spechatch-sync-cursor`** — Quality gate TDLE, code review basata su spec, audit di sicurezza/sandbox, triage bug, onboarding in 5 minuti e mirroring Cursor.

![Esempio di /spechatch-ask per scegliere tra Lesson Learned e Decision](/images/skill-spechatch-ask.png)

![Esempio di /spechatch-understand con verifica DEC-0001](/images/skill-spechatch-understand.png)

## Skill Opzionali di Metodologia (12)

Installabili singolarmente con `spechatch skills add <nome>`:

- **`spechatch-planning-poker`** — Planning Poker Agile Umano-AI con carte di Fibonacci (`1, 2, 3, 5, 8, 13, 21, ?`), rivelazione cieca e salvataggio con `spechatch estimate`.
- **`spechatch-bdd-testing`**, **`spechatch-domain-driven-design`**, **`spechatch-architecture-design`** — BDD/Gherkin, DDD strategico/tattico e ADR.
- **`spechatch-hatch`** e **`spechatch-blueprint`** — Onboarding brownfield e blueprint architetturali greenfield.
- **`spechatch-code-review`**, **`spechatch-bug-triage`**, **`spechatch-safe-refactor`**, **`spechatch-security-review`**, **`spechatch-semver`**, **`spechatch-accessibility-audit`** — Checklist operative pronte all'uso.

## Rule Pack integrati (19)

- **Core (4):** `spechatch-core`, `gitflow`, `quality-gate`, `release`.
- **Metodologia (11):** `acceptance-criteria`, `conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`.
- **Linguaggi & Tooling (4):** `python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`.

Vedi anche: [Guida a Retrospettive e Planning Poker AI](/it/guides/retrospectives-and-planning-poker/) · [Compilatore Universale di Agenti](/it/guides/universal-agent-compiler/)
