---
title: "Guida a Retrospettive e Planning Poker AI"
description: "Chiudi il ciclo dello Spec-Driven Development con Planning Poker Fibonacci Umano-AI (spechatch estimate), badge Live Board e retrospettive basate su evidenze (spechatch retro)."
---

Gran parte dei workflow AI si ferma al merge della PR. SpecHatch chiude il ciclo di apprendimento con due strumenti complementari, 100% offline-first:

1. **Prima di scrivere codice — Planning Poker Umano-AI (`spechatch estimate` + `/spechatch-planning-poker`):** Fa emergere vincoli nascosti (`DEC-*`, `LL-*`) e rischi di scope usando carte di Fibonacci (`1, 2, 3, 5, 8, 13, 21, ?`).
2. **Dopo il rilascio — Retrospettive Basate su Evidenze (`spechatch retro` + `/spechatch-retro`):** Misura la delivery reale, correla i punti stimati agli attriti effettivi (stalli del repair loop, revisioni post-merge, difetti) e trasforma gli imprevisti in `LL-*` duraturi.

## 1. Planning Poker Umano-AI senza bias di ancoraggio

Nello sviluppo assistito da AI, stimare in "ore" è rumoroso; stimare la **complessità relativa e l'impatto** con Fibonacci è molto più affidabile:

1. L'agente carica le ancore storiche con `spechatch estimate calibrate --json`.
2. Analizza silenziosamente `specification.md`, `plan.md`, `tasks.md`, `AC-*`, `DEC-*` e `LL-*` scegliendo la propria carta a faccia in giù.
3. Chiede prima a te la carta Fibonacci (`1, 2, 3, 5, 8, 13, 21, ?`).

![Selezione della carta nel Round 1 di Planning Poker Umano-AI](/images/planning-poker-round.png)

4. Rivela la propria carta con motivazione puntuale: le divergenze fanno emergere vincoli dimenticati o semplificazioni possibili. Con consenso **`>= 13`**, SpecHatch suggerisce automaticamente di dividere la spec.

![Rivelazione delle carte Umano vs Agente con motivazione basata su DEC-* e LL-*](/images/planning-poker-reveal.png)

### Perché dividere le spec `>= 13` fa risparmiare token reali

Nello sviluppo agentico il consumo di token cresce in modo **super-lineare** rispetto alla complessità: ogni file letto resta nel contesto a ogni turno successivo e le spec grandi generano più cicli di retry. Dividere una spec da `13` punti in due o tre spec atomiche da `3`/`5` punti (eseguite in sessioni pulite) consuma quasi sempre **molti meno token totali** — con meno regressioni — rispetto a un'unica sessione enorme. Giocare `?` ed eseguire prima `spechatch clarify` evita inoltre di sprecare token su requisiti ambigui.

## 2. Salvare le stime con `spechatch estimate`

```bash
spechatch skills add spechatch-planning-poker
spechatch estimate NTH-0005 5
spechatch estimate 000145 --from-tasks
spechatch estimate calibrate --json
```

Le stime compaiono automaticamente nella colonna `Punti` di `specs/ROADMAP.md` (con roll-up sugli Epic) e come badge `5 pts` sulle card della **Live Spec Board** (`--local` e Incubator).

![Badge 5 pts sulla card NTH-0005 nella Live Spec Board](/images/live-board-points-pill.png)

## 3. Chiudere il ciclo con `spechatch retro`

```bash
spechatch retro --since 14d
spechatch retro --epic E-0011 --format json
```

`spechatch retro` aggrega automaticamente:
- **Delivery & Defect Ratio:** spec, epic, bugfix e hotfix rilasciati.
- **Velocity & Calibrazione Fibonacci:** punti consegnati e tabella per fascia di punti (tentativi medi di repair loop, tasso di stallo, tasso di revisioni post-merge `Change Delta`).
- **Hotspot di attrito e Lacune di memoria:** evidenzia `defects_without_lessons` per trasformare ogni `BUG-*`/`HF-*` in una lezione `LL-*` riutilizzabile.

Vedi anche: [Guida a Skill e Rule Pack integrati](/it/guides/bundled-skills-and-rules/) · [Decisioni Architetturali](/it/guides/architectural-decisions/)
