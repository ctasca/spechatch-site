---
title: "SDD e Vibe Coding a confronto"
description: "Confronto tecnico tra Spec-Driven Development (SDD) e vibe coding basato su prompt: quando funziona ciascun approccio, perché la chat cede alla settimana due e come adottare l'SDD."
---

La programmazione guidata solo dai prompt — spesso chiamata *vibe coding* — funziona bene per prototipi usa-e-getta, script rapidi ed esperimenti individuali. Descrivi ciò che vuoi in chat, accetti il diff e iteri finché il risultato sembra corretto.

In un codebase di produzione con più sviluppatori, API longeve o requisiti di affidabilità, questo flusso si rompe rapidamente. I requisiti spariscono nelle chat chiuse, i revisori non sanno cosa il codice *dovrebbe* fare e i refactor rompono silenziosamente decisioni precedenti.

Lo **Spec-Driven Development (SDD)** mantiene la velocità degli agenti AI salvando una breve specifica versionata in Git prima di scrivere codice, supportata da gate di verifica deterministici.

## Confronto diretto

| Dimensione | Vibe Coding (solo prompt) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Fonte di verità** | Cronologia effimera della chat | Specifiche Markdown versionate in Git (`specs/`) |
| **Ambiguità** | L'agente tira a indovinare | Bloccate dal gate `[NEEDS CLARIFICATION]` |
| **Criteri di accettazione** | Impliciti o assenti | Checkbox numerati BDD (`GIVEN / WHEN / THEN`) o EARS |
| **Memoria architetturale** | Persa al cambio sessione | Decisioni `DEC-*` e lezioni `LL-*` iniettate via MCP |
| **Integrità dei test** | Controllo manuale | Linting AST anti-falsi-verdi (`--lint-tests`) + attribuzione JUnit |
| **Comandi di progetto** | Comandi shell improvvisati | Entrypoint canonici (`Makefile`, `Justfile`, `package.json`) |
| **Roadmap e changelog** | Manuali e spesso obsoleti | Generati deterministicamente da Git + Live Spec Board |
| **Ruolo umano** | Promptare e correggere regressioni | Revisionare specifiche, approvare checkpoint, guidare l'architettura |

## Perché il vibe coding cede alla settimana due

1. **Il reset del contesto cancella le decisioni:** in una nuova chat di Cursor, Claude Code o Antigravity l'agente non ricorda perché hai scelto basis point interi invece di float o PostgreSQL invece di SQLite.
2. **Scope creep nelle PR:** chiedere una piccola modifica spesso produce un diff di 15 file che altera moduli non correlati.
3. **Test falsi-verdi:** per ottenere una build verde, gli agenti indeboliscono asserzioni o lasciano stub vuoti come `assert True`.
4. **PR difficili da revisionare:** il revisore vede il diff ma non ha traccia strutturata di cosa fosse concordato e cosa fosse esplicitamente fuori scope.

## Quando il vibe coding resta la scelta giusta

- Script una tantum o spike esplorativi destinati a essere eliminati.
- Prototipi UI rapidi prima di definire requisiti di prodotto.
- Esplorazione locale di una nuova libreria o API.

Regola pratica: **se il codice sparirà venerdì, usa il vibe coding. Se qualcuno dovrà mantenerlo il mese prossimo, scrivi una specifica di 5 minuti.**

## Esempio concreto con SpecHatch

Invece di scrivere *"aggiungi codici sconto"* in chat, definisci criteri BDD verificabili in Git e lasci che SpecHatch controlli il ciclo di vita senza API key LLM:

```bash
# 1. Scansiona il repository e rileva gli entrypoint canonici (Makefile / package.json)
spechatch init --scan --auto-packs

# 2. Crea una specifica mirata
spechatch new spec "Add Promo Discount Codes" --version 0.2.0

# 3. Risolvi le ambiguità in modo deterministico prima del codice
spechatch clarify 000001
spechatch inspect 000001

# 4. Esegui i test collegati e attribuisci i risultati JUnit alla specifica
spechatch test run --local

# 5. Intercetta drift, file governati e test falsi-verdi prima del commit
spechatch verify --staged --lint-tests

# 6. Rigenera ROADMAP.md e apri la Live Spec Board locale
spechatch roadmap sync && spechatch board --local
```

Quando emerge un bug reale, registri una **Lezione Appresa (`LL-*`)** con `error_signature`: al prossimo fallimento con la stessa firma di errore, `spechatch test run` mostra automaticamente la regola di prevenzione prima che l'agente improvvisi un fix.

## Domande frequenti

### L'SDD rallenta lo sviluppo con agenti AI?
No: sposta il tempo dal **debug e rework** alla **chiarezza iniziale**. Scrivere una specifica di 30 righe richiede 3–5 minuti (anche con l'aiuto dell'agente) ed evita ore di regressioni.

### È uguale al vecchio waterfall?
No. Il waterfall produce documenti enormi mesi prima del codice; l'SDD moderno usa file Markdown atomici in Git, revisionati nella stessa PR e verificati dai test JUnit.

## Prossimi passi

- Leggi [Strumenti SDD a confronto: SpecHatch, Spec Kit, Kiro, OpenSpec](/it/guides/spec-driven-development-tools-compared/).
- Approfondisci [Metodologia e Filosofia](/it/guides/methodology-and-philosophy/) e [Guida introduttiva](/it/guides/getting-started/).
- Scopri come [Prevenire la deriva degli agenti AI in Git](/it/guides/prevent-ai-coding-agent-drift/).
