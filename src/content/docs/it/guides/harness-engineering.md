---
title: "Harness Engineering (Lezioni, Invalidazione e Repair Loop)"
description: "Lezioni apprese LL-* con matching JUnit error_signature, invalidazione selettiva upstream su depends_on:, repair loop limitati, rilevamento stalli e --review-package."
---
> *"Il prompting fa partire un agente. Un harness deterministico mantiene un team di agenti preciso, entro limiti sicuri e capace di accumulare conoscenza nel tempo."*

Introdotto attraverso l'**Epic `E-0010`** (`000132`–`000134`), **`000135`**, **`000136`** e **`000137`** (`v0.121.0`–`v0.125.2`), il livello di **Harness Engineering** di SpecHatch evolve lo Spec-Driven Development (SDD) da semplici istruzioni statiche a un harness ingegneristico deterministico a ciclo chiuso, con **zero chiamate LLM**:

1. **Memoria cumulativa (`LL-*` Lessons Learned):** Lezioni retrospettive associate ai file che emergono automaticamente in `spechatch_context`, riconoscono i fallimenti JUnit tramite `error_signature`, si sincronizzano con l'Incubator e la Live Spec Board e possono essere promosse a decisioni `DEC-*` o regole di repository.
2. **Invalidazione selettiva upstream (`needs_revalidation`):** Tracciamento tramite hash del contenuto sugli archi `depends_on:`, così che la revisione di una specifica upstream segnali chirurgicamente solo le specifiche downstream impattate anziché richiedere un re-audit dell'intero repository.
3. **Repair Loop limitato, rilevamento stalli e Human Review Package:** Limiti deterministici ai tentativi (`max_attempts`), rilevamento di errori identici ripetuti (`stall_threshold`), escalation `needs_human` e pacchetto di revisione in un solo comando (`spechatch understand <id> --review-package`).

<pre class="mermaid">
flowchart LR
    CTX["1. Contesto mirato&lt;br/&gt;spechatch_context&lt;br/&gt;DEC-* attive + LL-* pertinenti"]
    IMPL["2. Implementazione agente&lt;br/&gt;Vincolata a specifiche e regole"]
    VERIFY["3. Verifica e Test&lt;br/&gt;spechatch verify / test run&lt;br/&gt;JUnit error_signature -&gt; LL-*"]
    LOOP{"4. Repair Loop&lt;br/&gt;accepted | repair_needed&lt;br/&gt;blocked | exhausted"}
    REV["5. Revisione upstream&lt;br/&gt;spechatch revise&lt;br/&gt;depends_on -&gt; needs_revalidation"]
    HUMAN["6. Passaggio all'umano&lt;br/&gt;spechatch understand --review-package&lt;br/&gt;spechatch lessons add / revalidate"]

    CTX --&gt; IMPL --&gt; VERIFY --&gt; LOOP
    LOOP -- "repair_needed" --&gt; IMPL
    LOOP -- "blocked / exhausted (needs_human)" --&gt; HUMAN
    LOOP -- "accepted" --&gt; REV
    REV -- "specifiche downstream obsolete" --&gt; HUMAN
    HUMAN -- "nuova LL-* / hash rivalidato" --&gt; CTX
</pre>

---

## 1. Pilastro 1 — Lezioni apprese retrospettive (`LL-*`) e memoria cumulativa

*Implementato nell'Epic `E-0010`: `000132` (core locale), `000133` (matching JUnit `error_signature`), `000134` (sincronizzazione Incubator e Live Board).*

Le decisioni architetturali (`DEC-*`) catturano *scelte progettuali deliberate e alternative scartate*. Le **Lessons Learned (`LL-*`)** catturano invece *insidie operative, modalità di errore ricorrenti e soluzioni apprese durante il debugging*, associate a percorsi file precisi affinché le sessioni future degli agenti non ripetano gli stessi errori.

### 1.1 File standalone delle lezioni (`specs/lessons/LL-*.md`)

Le lezioni vivono in Git sotto `paths.lessons_dir` (predefinito: `specs/lessons/`) con frontmatter YAML validato da Pydantic:

```yaml
---
id: LL-0001
title: Keep spechatch.project.yml in sync when adding ProjectConfig fields
status: active                       # active | retired | promoted
severity: high                       # low | medium | high | critical
scope:
  - src/spechatch/config.py
  - spechatch.project.yml
error_signature: "ValidationError.*ProjectConfig"
source_spec: '000136'
tags:
  - config
  - dogfooding
promoted_to: null                    # ID DEC-* o percorso regola dopo la promozione
created: '2026-12-24 09:10'
updated: '2026-12-24 09:10'
---

## What Happened
Adding new fields to `VerifyConfig` without updating `spechatch.project.yml` left defaults implicit.

## Prevention / Rule of Thumb
Whenever a spec introduces new `ProjectConfig` keys, explicitly declare them in `spechatch.project.yml` and update `docs/project-config-reference.md`.
```

### 1.2 Flusso CLI (`spechatch lessons`)

```bash
# Registra una nuova lezione retrospettiva (sincronizzazione automatica con Incubator se auto_sync=true)
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value" \
  --source-spec 000134 \
  --tags mysql,migrations

# Elenca le lezioni attive (filtrabili per scope, severità, tag o stato)
spechatch lessons list
spechatch lessons list --scope "src/spechatch/incubator/**" --severity high --json

# Ritira una lezione quando il problema alla radice è eliminato
spechatch lessons retire LL-0001

# Promuovi una lezione consolidata a decisione DEC-* o regola permanente
spechatch lessons promote LL-0001 --to DEC-0002
```

### 1.3 Matching automatico JUnit `error_signature` (`000133`)

Quando `spechatch test run` o il tool MCP `spechatch_test_run` esegue la suite di test e analizza i fallimenti JUnit XML, SpecHatch confronta automaticamente il messaggio e lo stack trace (`JUnitCase.details`) con l'`error_signature` di ogni lezione attiva (regex o sottostringa):

- Le lezioni corrispondenti vengono restituite in **`matched_lessons`** nell'output JSON della CLI e nelle risposte MCP.
- Gli agenti ricevono subito la soluzione già documentata per quella firma di errore senza ripetere cicli di debugging falliti.

### 1.4 Iniezione nel contesto, Incubator e Live Spec Board (`000134`)

- **MCP `spechatch_context`:** Restituisce automaticamente `active_lessons` ordinate per pertinenza di percorso (`focus_paths`), insieme alle decisioni `DEC-*` attive.
- **Incubator Server:** Salva le lezioni nella tabella `spechatch_lessons` (migrazione Alembic `0014_lessons_ledger.py`, compatibile con MySQL/MariaDB/PostgreSQL/SQLite) con endpoint RBAC (`developer+`) `GET/PUT/POST /api/spechatch/v1/projects/{slug}/lessons`, retry su `IntegrityError` ed eventi SSE post-commit `lesson.created` / `lesson.updated`.
- **Live Spec Board:** Scheda dedicata **Lessons** con badge di severità (`critical`, `high`, `medium`, `low`), filtro di ricerca, chip di scope e aggiornamenti SSE in tempo reale.
- **`specs/ROADMAP.md`:** Include automaticamente la tabella `## Lessons Learned` sincronizzata da `spechatch roadmap sync`.

---

## 2. Pilastro 2 — Invalidazione selettiva upstream (`needs_revalidation`)

*Implementato nella Spec `000135` (`v0.124.0`).*

Nei repository reali le specifiche dipendono da altre specifiche tramite `depends_on:`. Quando una specifica upstream cambia dopo il merge (via `spechatch revise` o modifica diretta), le specifiche downstream verificate sul vecchio contratto possono andare in deriva silenziosa — ma riverificare l'intero repository è lento e rumoroso.

SpecHatch risolve il problema in modo deterministico tramite **invalidazione upstream basata su hash del contenuto**:

### 2.1 Come funziona `upstream_hashes`

Il frontmatter di ogni specifica può memorizzare gli hash SHA-256 dei propri prerequisiti upstream:

```yaml
depends_on:
  - '000132'
  - '000134'
upstream_hashes:
  '000132': sha256:9f86d081884c7d65...
  '000134': sha256:4b227777d4dd1fc6...
```

Quando `compute_upstream_invalidation()` viene eseguito (visita sicura rispetto ai cicli sul grafo `depends_on:`):
- Calcola l'hash della specifica upstream e lo confronta con `upstream_hashes`.
- Qualsiasi discrepanza marca la specifica downstream come **`needs_revalidation`** (`stale`) elencando gli ID upstream modificati.
- Controllabile tramite due opzioni `verify:` in `spechatch.project.yml`:
  - `verify.invalidation_depth`: `direct` (predefinito — solo dipendenti diretti) oppure `transitive` (propagazione lungo l'intera catena di dipendenze).
  - `verify.block_stale_done`: `false` (predefinito — avviso non bloccante) oppure `true` (fallisce `spechatch verify` se una specifica `done` ha dipendenze upstream non rivalidate).

### 2.2 Rivalidare le specifiche downstream (`spechatch revalidate`)

Dopo aver verificato o aggiornato una specifica downstream segnalata, aggiorna gli hash registrati:

```bash
# Rivalida una singola specifica downstream
spechatch revalidate 000136

# Rivalida tutte le specifiche stale nel repository
spechatch revalidate --all

# Anteprima senza scrivere modifiche
spechatch revalidate --all --dry-run --json
```

### 2.3 Visibilità su CLI, MCP, Roadmap e Live Board

| Superficie | Cosa viene mostrato |
| :--- | :--- |
| **`spechatch verify`** | Emette finding `[upstream_stale]` con gli ID esatti delle specifiche upstream modificate. |
| **`spechatch_context`** | Espone `stale_specs` affinché gli agenti sappiano che una dipendenza è cambiata prima di scrivere codice. |
| **`specs/ROADMAP.md`** | Segnala le righe impattate come stale nella roadmap generata. |
| **Incubator e Live Board** | `spechatch revise` pubblica un evento SSE post-commit `spec.needs_revalidation`; le card mostrano il chip **`stale`** e gli archi evidenziati nel grafo. |

---

## 3. Pilastro 3 — Repair Loop limitato, rilevamento stalli e Human Review Package

*Implementato nella Spec `000136` (`v0.125.0`).*

Gli agenti autonomi possono facilmente entrare in cicli di correzione costosi e ripetitivi — rieseguendo la stessa verifica fallita 10+ volte con piccole modifiche che producono sempre la stessa firma di errore.

SpecHatch introduce una **macchina a stati locale e deterministica per il repair loop** (`src/spechatch/repair_loop.py`) e un **Human Review Package in un solo comando** per passaggi di consegne chiari.

### 3.1 Esiti del Repair Loop ed escalation

Ogni valutazione di `spechatch verify --spec <id>` o `spechatch_verify(spec_id=...)` registra il tentativo nel file locale (in `.gitignore`) `.spechatch/runs/<spec_id>.json` e calcola uno stato deterministico:

| Stato | Significato | `needs_human` |
| :--- | :--- | :--- |
| **`accepted`** | Verifica superata con 0 finding bloccanti. Il contatore si azzera. | `false` |
| **`repair_needed`** | Restano finding nuovi o variati e i tentativi sono sotto `max_attempts`. L'agente può riprovare. | `false` |
| **`blocked`** | **Stallo rilevato:** la stessa firma ordinata di finding si è ripetuta per `stall_threshold` tentativi consecutivi. | `true` |
| **`exhausted`** | Raggiunto il limite `max_attempts` senza superare la verifica. | `true` |

Quando `needs_human: true` è attivo:
- Sia `spechatch_verify` sia `spechatch_context` espongono lo stato `repair_loop` affinché l'agente **interrompa il ciclo** e passi il controllo all'umano.
- La Live Spec Board mostra il badge **`needs_human`** sulla card della specifica.

### 3.2 Limiti globali e per singola specifica

Configura i valori predefiniti del repository in `spechatch.project.yml`:

```yaml
verify:
  max_attempts: 5        # Tentativi consecutivi falliti prima di 'exhausted'
  stall_threshold: 2     # Hash di finding identici consecutivi prima di 'blocked'
```

Sovrascrivi i limiti per una singola specifica nel suo frontmatter:

```yaml
limits:
  max_attempts: 3
  stall_threshold: 2
```

### 3.3 Human Review Package in un comando (`spechatch understand --review-package`)

Quando un agente raggiunge un checkpoint umano (`approved`, `done`) o segnala `needs_human: true`, genera un unico pacchetto di revisione autocontenuto:

```bash
# Stampa il pacchetto di revisione in Markdown su stdout
spechatch understand 000136 --review-package

# Output JSON strutturato (per commenti PR, CI o dashboard)
spechatch understand 000136 --review-package --json

# Scrivi il pacchetto su file
spechatch understand 000136 --review-package -o review-000136.md
```

Il pacchetto aggrega:
1. Intento della specifica, stato, versione target e avanzamento dei Criteri di Accettazione BDD (`completati / totali`).
2. Test collegati e ultimo stato di verifica / repair loop (`status`, `attempts`, `needs_human`, ultimi finding).
3. Stato delle dipendenze upstream (`upstream_hashes` / `needs_revalidation`).
4. Decisioni architetturali `DEC-*` attive e lezioni `LL-*` pertinenti.
5. Branch Git corrente e riepilogo del diff.

---

## 4. Configurazione completa in `spechatch.project.yml`

Tutti e tre i pilastri si configurano in modo dichiarativo in `spechatch.project.yml` (con valori predefiniti sicuri se omessi):

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions
  lessons_dir: specs/lessons         # Pilastro 1: directory delle lezioni LL-*

counters:
  lesson:
    counter: lesson
    prefix: LL-
    start: 1
    pad: 4                           # Genera LL-0001, LL-0002, ...
    step: 1

verify:
  live_spec_drift: false
  strict_scope: false
  lint_tests: true
  invalidation_depth: direct         # Pilastro 2: direct | transitive
  block_stale_done: false            # Pilastro 2: true blocca verify su specifiche 'done' stale
  max_attempts: 5                    # Pilastro 3: limite tentativi repair loop
  stall_threshold: 2                 # Pilastro 3: soglia di stallo su finding identici
```

---

## 5. Concorrenza multi-sviluppatore e dogfooding (`000137`, `DEC-0001`, `LL-0001`)

Tutti e tre i pilastri di Harness Engineering sono usati quotidianamente nel repository `spechatch` e testati sotto carico concorrente multi-sviluppatore:

- **`DEC-0001`** ([`specs/decisions/DEC-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/decisions/DEC-0001-require-multi-developer-concurrency-simulation-c.md)) impone che ogni funzionalità Incubator, MCP e Live Board sia coperta in `tests/test_concurrent_mcp_incubator_simulation.py` su **SQLite, PostgreSQL, MySQL e MariaDB** in CI — verificando upsert concorrenti di `LL-*`, `matched_lessons` da JUnit, `revise` → SSE `spec.needs_revalidation` ed escalation `repair_loop`.
- **`LL-0001`** ([`specs/lessons/LL-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/lessons/LL-0001-keep-spechatch-project-yml-in-sync-when-adding-p.md)) garantisce che `spechatch.project.yml` resti sempre sincronizzato ogni volta che vengono introdotti nuovi campi in `ProjectConfig`.

---

## Guide correlate

- **[Decisioni Architetturali](/it/guides/architectural-decisions/)** — Decisioni `DEC-*`, alternative scartate e controlli anti-obsolescenza
- **[Truth-Driven Lifecycle Engineering (TDLE)](/it/guides/truth-driven-lifecycle-engineering/)** — Linting statico anti-fake-green e Release Truth Bundle SHA-256 (`spechatch attest`)
- **[Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)** — `spechatch_context`, `spechatch_verify`, `spechatch_test_run` e skill integrate (`spechatch-lessons`, `spechatch-decisions`)
- **[Riferimento completo CLI](/it/guides/cli-reference/)** — Tutti i flag di `spechatch lessons`, `spechatch revalidate` e `spechatch understand --review-package`
