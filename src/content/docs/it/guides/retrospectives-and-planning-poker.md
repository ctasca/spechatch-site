---
title: "Retrospettive e Planning Poker AI"
description: "Chiudi il ciclo SDD con Planning Poker Fibonacci Umano-AI (spechatch estimate), badge Live Board e retrospettive basate su evidenze (spechatch retro)."
---

La maggior parte dei flussi di coding AI si ferma nell'istante in cui viene fatto il merge di una PR. SpecHatch chiude l'intero ciclo di feedback ingegneristico con due funzionalità complementari e 100% offline-first:

1. **Prima dell'implementazione — Planning Poker Agile Umano-AI (`spechatch estimate` + `/spechatch-planning-poker`):** Fa emergere vincoli architetturali nascosti, blast radius e rischi di scope tramite carte di complessità Fibonacci rigide (`1, 2, 3, 5, 8, 13, 21, ?`).
2. **Dopo il rilascio — Retrospettive Basate su Evidenze (`spechatch retro` + `/spechatch-retro`):** Misura la velocità oggettiva di consegna, correla i punti stimati agli attriti reali (stalli del repair-loop, revisioni post-merge, tasso di difetti) e trasforma i bug in lezioni `LL-*` e decisioni `DEC-*` durature.

---

## 1. Perché il Planning Poker Umano-AI funziona nell'SDD

Nello sviluppo assistito da AI, le stime in ore ("2 ore", "1,5 giorni") sono rumorose e poco affidabili. Ciò che predice davvero rischi e rilavorazioni sono **complessità, ambiguità, blast radius e superficie di verifica**.

Il Planning Poker Agile risolve il problema con la **rivelazione al buio anti-ancoraggio**:

1. **Calibrazione sulla storia reale:** L'agente esegue `spechatch estimate calibrate --json` per recuperare spec già rilasciate come ancore di riferimento (es. com'era davvero una `1`, una `3` e una `8` nel tuo repository).
2. **Analisi silenziosa:** L'agente legge `specification.md`, `plan.md`, `tasks.md`, conta gli `AC-*` BDD e verifica `DEC-*` e `LL-*` attive, scegliendo la propria carta *senza* rivelarla in anticipo.
3. **L'umano sceglie per primo:** Scegli la tua carta Fibonacci (`1, 2, 3, 5, 8, 13, 21`, oppure `?` se la spec richiede ancora `spechatch clarify`).

![Turno 1 interattivo di Planning Poker Umano-AI con scelta della carta](/images/planning-poker-round.png)

4. **Rivelazione e confronto sugli scostamenti:** Il vero valore emerge quando le due carte differiscono. Se giochi `3` e l'agente gioca `5` o `8`, potrebbe aver individuato un vincolo `DEC-*` di concorrenza, un'insidia `LL-*` o un vincolo di schema che non avevi considerato. Se il consenso cade su **`13` o `21`**, SpecHatch ti avvisa automaticamente di **dividere la spec** in spec atomiche più piccole prima di scrivere codice.

![Rivelazione del Planning Poker con confronto tra carta Umano e Agente e motivazioni DEC-* e LL-*](/images/planning-poker-reveal.png)

### Perché dividere le spec `>= 13` fa risparmiare token reali

Nel coding agentico il consumo di token cresce in modo **super-lineare** rispetto alla complessità: ogni modulo extra letto nel contesto viene reinviato a ogni turno successivo e le spec più grandi innescano più cicli di retry su lint, typecheck e test. Dividere una spec da `13` punti in due o tre spec atomiche da `3`/`5` punti (eseguite in sessioni pulite o compattate) consuma quasi sempre **molti meno token complessivi** e produce meno regressioni. Giocare `?` ed eseguire `spechatch clarify` prima evita di bruciare token di esplorazione su requisiti ambigui.

---

## 2. Salvare le stime con `spechatch estimate`

Abilita una sola volta lo skill opzionale di metodologia:

```bash
spechatch skills add spechatch-planning-poker
```

Persisti le stime in modo deterministico da CLI (senza modificare YAML a mano):

```bash
# Assegna una carta Fibonacci rigida (1, 2, 3, 5, 8, 13, 21) e sincronizza ROADMAP.md
spechatch estimate NTH-0005 5

# Oppure annota i task in tasks.md come `- [ ] **T1 — Schema** [2]` e fai il rollup
spechatch estimate 000145 --from-tasks

# Elenca le ancore di calibrazione già rilasciate raggruppate per carta Fibonacci
spechatch estimate calibrate --json

# Rimuovi una stima
spechatch estimate clear NTH-0005
```

### Visibilità automatica in `ROADMAP.md` e Live Spec Board

- **`specs/ROADMAP.md`:** Aggiunge automaticamente la colonna localizzata `Points` (solo quando almeno una spec ha una stima) e somma i punti delle spec figlie sulle Epic padre.
- **Live Spec Board (`--local` e Incubator):** Mostra un badge indaco compatto `5 pts` sulle card stimate, visualizza `Estimate` nel cassetto laterale e somma i punti figli sulle card Epic, trasmettendo gli aggiornamenti in tempo reale via SSE.

![Live Spec Board con il badge Fibonacci 5 pts sulla card NTH-0005](/images/live-board-points-pill.png)

---

## 3. Chiudere il ciclo con `spechatch retro`

Le retrospettive tradizionali si basano su ricordi vaghi. `spechatch retro` calcola una retrospettiva deterministica e offline-first direttamente dagli artefatti SDD in Git:

```bash
# Ultimi 14 giorni in Markdown
spechatch retro --since 14d

# Limitata a una singola Epic in JSON strutturato
spechatch retro --epic E-0011 --format json

# Finestra temporale personalizzata salvata su file
spechatch retro --from 2026-12-01 --to 2026-12-31 -o reports/retro.md
```

### Cosa misura `spechatch retro`

1. **Consegna e mix di difetti:** Spec, epic, bugfix e hotfix rilasciati insieme al rapporto oggettivo di difetti (`(bugfixes + hotfixes) / shipped`).
2. **Velocità e calibrazione Fibonacci:** Punti Fibonacci totali consegnati e tabella di calibrazione per fascia di punti che confronta la taglia stimata con **media dei tentativi di repair-loop**, **tasso di stallo** e **tasso di revisione `Change Delta` post-merge**. Se le spec da `8` punti si bloccano il doppio rispetto a quelle da `3`, hai dati oggettivi per spezzare prima.
3. **Punti caldi di attrito:** Evidenzia gli stalli del repair-loop (`blocked`/`exhausted`), le revisioni `Change Delta` post-merge, le spec bloccate e le dipendenze a monte obsolete (`needs_revalidation`).
4. **Lacune nella memoria istituzionale:** Elenca le decisioni `DEC-*` e le lezioni `LL-*` catturate nel periodo e segnala esplicitamente `defects_without_lessons` (cioè `BUG-*` o `HF-*` rilasciati ma non ancora trasformati in una lezione `LL-*` riutilizzabile).

---

## 4. Usare i due skill insieme (`/spechatch-planning-poker` + `/spechatch-retro`)

1. **Pianifica:** Esegui `/spechatch-planning-poker` sulle prossime spec o epic per calibrare la complessità, scoprire vincoli `DEC-*`/`LL-*` in anticipo e dividere le spec `>= 13`.
2. **Consegna:** Implementa con `/spechatch-driven-development` e monitora avanzamento punti e stato dei test in diretta su `spechatch board`.
3. **Rifletti e consolida:** A fine sprint, release o epic esegui `/spechatch-retro`. Analizza la calibrazione della velocità e gli attriti, poi converti i difetti ricorrenti in lezioni `LL-*` (`spechatch lessons add`) così la sessione di Planning Poker successiva partirà già più consapevole.

Vedi anche: [Guida a Skill e Rule Pack integrati](/it/guides/bundled-skills-and-rules/) · [Decisioni Architetturali](/it/guides/architectural-decisions/)
