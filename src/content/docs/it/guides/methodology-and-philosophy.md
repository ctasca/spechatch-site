---
title: "Metodologia e filosofia"
description: "Perché lo Spec-Driven Development (SDD + TDD + BDD) mantiene sincronizzati i team di sviluppo e gli agenti AI in Git senza deriva delle specifiche."
---
`spechatch` non è solo una CLI o un database — è un workflow ingegneristico strutturato costruito sulla metodologia Spec-Driven Development (SDD) definita su **[specdriven.ai](https://specdriven.ai/)**, combinata con **Test-Driven Development (TDD)** e **Behavior-Driven Development (BDD)** per team moderni composti da umani e agenti AI.

> **Guide passo dopo passo:** [Guida introduttiva](/it/guides/getting-started/) · [Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/) · [Configurazione del server Incubator](/it/guides/incubator-setup/) · [Webhook e notifiche](/it/guides/webhooks-and-notifications/) · [Riferimento CLI](/it/guides/cli-reference/)

---

## 1. Perché SDD — Risolvere la sincronizzazione tra team e agenti

Gli assistenti di coding AI hanno reso la generazione di codice 10 volte più veloce — e hanno reso **deriva, disallineamento e assunzioni implicite** 10 volte più facili da introdurre.

Quando un team si affida a prompt di chat effimeri:
- Lo sviluppatore A e lo sviluppatore B (o due agenti AI in parallelo) compiono inconsapevolmente scelte architetturali in conflitto.
- I requisiti restano sepolti in thread Slack o sessioni di chat scomparse invece che nel versionamento del codice.
- Nessuno sa quali test dimostrino davvero quale funzionalità, né quando un refactor abbia silenziosamente rotto un contratto precedente.

**`spechatch` risolve il problema della sincronizzazione del team** rendendo le specifiche Markdown versionate (e facoltativamente il ledger condiviso dell'Incubator multi-progetto) l'**unica fonte di verità vivente**:
- Ogni funzionalità, bugfix, hotfix ed epic riceve un ID monotonico, uno scope esplicito, criteri di accettazione testabili e tracciamento di file e test di proprietà.
- `specs/ROADMAP.md` e `CHANGELOG.md` vengono generati in modo deterministico dalle spec — mai modificati a mano.
- Nei team con più sviluppatori e più agenti, l'Incubator coordina ID atomici, lease TTL consultivi soft (`claim`), code DAG degli epic (`epic next`) e notifiche in tempo reale su Slack/Discord/Teams.

---

## 2. Il pensiero di ingegneria del software al centro di ogni spec

In `spechatch`, una specifica **non** è burocrazia cartacea — è il luogo in cui avviene la **vera ingegneria del software prima che venga scritta una sola riga di codice**:

- **Inquadramento del problema e non-obiettivi:** impone chiarezza sul *perché* si costruisce qualcosa e su *cosa è esplicitamente fuori scope*.
- **Architettura e compromessi (`plan.md`):** permette di ragionare in anticipo su confini dei moduli, contratti dati, concorrenza, migrazioni, perimetri di sicurezza e modalità di errore.
- **Gate a zero ambiguità (`[NEEDS CLARIFICATION]`):** `spechatch test` e `spechatch verify` bloccano la promozione finché restano marker di ambiguità irrisolti.
- **Esecuzione atomica (`tasks.md`):** suddivide l'implementazione in passi piccoli e verificabili anziché in diff enormi e impossibili da revisionare.

Il codice diventa una derivazione pulita e verificabile di idee ingegneristiche solide — non il risultato casuale di una lotteria di prompt.

---

## 3. Sempre Human-in-the-Loop per spec e codice

Gli agenti AI sono straordinari moltiplicatori di forza per redigere spec, esplorare codebase, scrivere test e implementare task atomici — **ma gli umani restano sempre responsabili dell'intento architetturale, della sicurezza e delle decisioni di rilascio.**

`spechatch` applica il principio **Human-in-the-Loop** a livello tecnico, non solo per convenzione:

1. **Checkpoint umani espliciti:** le skill degli agenti (`spechatch-driven-development`) si fermano per la revisione umana dopo la stesura/chiarificazione di una spec e prima di finalizzare commit o merge.
2. **Distinzione crittografica dell'attore (`human` vs. `agent` / `ci`):** nei deployment Incubator autenticati (`SPECHATCH_AUTH_ENABLED=true`), registrare un'approvazione immutabile di checkpoint (`spechatch approve` / `POST /approvals`) **richiede una API key `human`**. Tentare di approvare con una chiave `agent` o `ci` viene respinto con `403 Forbidden`.
3. **Stati con gate umano e target con conferma:** le transizioni di stato verso `approved` e `done` sono protette da gate umano, e i target di comando pesanti o sensibili (come `make check` o l'installazione di pacchetti) possono richiedere una conferma umana esplicita (`require_confirmation: true`).

![Agente AI in pausa a un Checkpoint Umano in attesa di approvazione esplicita prima di implementare una spec](/images/human-checkpoint.png)

---

## 4. L'importanza del Blueprinting (`spechatch create blueprint`)

Prima di scrivere le prime dieci spec, i team hanno bisogno di una **mappa ad alto livello** condivisa del sistema. Partire da un **Architecture Blueprint** evita ottimizzazioni locali che entrano in conflitto tre sprint dopo.

`spechatch` include uno scaffolder dedicato che funziona anche prima di `spechatch init`:

```bash
# Genera <slug>-blueprint.md usando il template architetturale integrato
spechatch create blueprint --name "Payments Platform"

# Oppure scrivi su un percorso personalizzato
spechatch create blueprint --name "Payments Platform" --output docs/architecture-blueprint.md
```

Il blueprint integrato guida il team attraverso:
- Riepilogo esecutivo, obiettivi e non-obiettivi
- Architettura e compromessi sullo stack tecnologico
- Modelli dati, contratti API e guardrail di sicurezza/operazioni
- Struttura proposta del repository, roadmap a fasi e domande aperte

### Personalizzare il template del Blueprint

Ogni organizzazione ha il proprio stile di RFC o Architecture Decision Record (ADR). `spechatch create blueprint` risolve i template secondo un ordine di priorità rigoroso:

1. **Flag esplicito:** `--template path/to/custom-blueprint.md`
2. **Override locale al repository:** `.spechatch/templates/blueprint.md` (committato in git affinché l'intero team condivida esattamente la stessa struttura di blueprint)
3. **Template predefinito integrato**

Tutti i template personalizzati supportano automaticamente la sostituzione sicura dei segnaposto `{{name}}`, `{{slug}}`, `{{project}}` e `{{date}}`.

---

## 5. Documentazione vivente con Acceptance Criteria BDD `GIVEN / WHEN / THEN`

Proprio come i **file `.feature` Gherkin del BDD**, `spechatch` esprime gli Acceptance Criteria come checkbox strutturate **`GIVEN / WHEN / THEN`**:

```markdown
- [ ] **AC-1:** **GIVEN** an authenticated developer calling `POST /projects/{slug}/ids` with an `Idempotency-Key`,
  **WHEN** the same request is retried after a network timeout,
  **THEN** the server returns the exact same allocated spec ID without advancing the counter.
```

Perché questo formato funziona così bene sia per gli umani sia per gli agenti AI:
- **Documentazione vivente:** chiunque (product manager, QA, nuovi ingegneri) può leggere una spec sei mesi dopo e capire immediatamente il comportamento esatto del sistema senza decodificare il codice di implementazione.
- **Contratto di test privo di ambiguità:** ogni `AC-*` corrisponde 1:1 a test automatici unit, di integrazione o BDD/Gherkin — e `spechatch` impedisce di marcare una spec `done` finché ogni checkbox `AC-*` non è verificata.
- **Supporto BDD integrato:** abilita il rule pack incluso `acceptance-criteria` e la skill `spechatch-bdd-testing` (`spechatch agents add acceptance-criteria spechatch-bdd-testing --sync`) per imporre `GIVEN / WHEN / THEN` in ogni spec e tradurre gli AC in modo pulito in file `.feature` riutilizzabili e step definition.

---

## 6. Poggiato su fondamenta comprovate: `specdriven.ai`, TDD e BDD

`spechatch` sintetizza tre discipline ingegneristiche collaudate in un unico workflow coeso:

- **Ciclo di vita [specdriven.ai](https://specdriven.ai/):** **Constitute** (`spechatch constitute`) → **Specify** (`spechatch new`) → **Clarify** (risolvi `[NEEDS CLARIFICATION]`) → **Plan** (`plan.md`) → **Tasks** (`tasks.md`) → **Implement** → **Verify** (`spechatch verify` e `spechatch test run`).
- **Test-Driven Development (TDD):** rafforzato dal rule pack incluso `tdd-first` e applicato meccanicamente dal **gate di esecuzione JUnit non vuota** di `spechatch` (`executed_count > 0`) — una spec non viene mai contrassegnata `healthy` finché i test reali collegati non vengono eseguiti e superati.
- **Behavior-Driven Development (BDD):** espresso tramite Acceptance Criteria `GIVEN / WHEN / THEN` leggibili dagli umani (rule pack `acceptance-criteria` + skill `spechatch-bdd-testing`), così le specifiche fungono anche da documentazione vivente eseguibile.

---

## 7. Entrypoint di comando canonici (`Makefile` / `justfile`) — Nessun comando agente fuori controllo

Uno dei guardrail più efficaci di `spechatch` consiste nel **dichiarare entrypoint di comando canonici** in `spechatch.project.yml`:

```yaml
commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: "make {target}"
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test:  { description: "Run test suite", require_confirmation: false }
        lint:  { description: "Run linters and format checks", require_confirmation: false }
        check: { description: "Run full quality gate", require_confirmation: true }
```

### Perché è fondamentale
Senza una governance esplicita dei comandi, gli agenti AI improvvisano spesso comandi shell — invocando `pytest` grezzo fuori dal virtualenv, saltando typecheck o linter, usando flag incoerenti tra sessioni o eseguendo comandi pesanti/distruttivi senza chiedere.

Quando esegui `spechatch init --scan` e `spechatch agents sync`:
1. `spechatch` rileva automaticamente i target del tuo `Makefile` o `justfile` multipiattaforma.
2. Genera la regola gestita **`spechatch-command-entrypoints`** su Antigravity, Cursor, Claude Code, Codex e Copilot istruendo gli agenti a usare **esclusivamente** i tuoi entrypoint canonici e a **non invocare mai** direttamente i comandi grezzi vietati.
3. I target marcati `require_confirmation: true` obbligano gli agenti a chiedere conferma a un umano prima di eseguirli.

Vuoi wrapper `sh-*` rapidi nel tuo progetto? Generali con un solo comando:

```bash
spechatch create makefile --append   # macOS / Linux
spechatch create justfile --append   # Multipiattaforma (macOS / Linux / Windows)
```

---

## 8. Truth-Driven Lifecycle Engineering (TDLE)

Il **Truth-Driven Lifecycle Engineering (TDLE)** estende lo Spec-Driven Development con una governance rigorosa e deterministica sull'intero ciclo di vita del software: tratta le specifiche e le decisioni versionate in Git come unica **Single Source of Truth (SSOT)**, governa più harness AI da una sola fonte canonica, blocca sia la deriva delle specifiche sia i test "fake-green" ed emette attestazioni di rilascio a prova di manomissione.

### Come SpecHatch copre ogni pilastro TDLE

| Pilastro TDLE | Capacità di SpecHatch |
| :--- | :--- |
| **Single Source of Truth (SSOT) Git-First** | `spechatch.project.yml`, `specs/constitution.md` con hash SHA-256, validazione rigorosa Pydantic del frontmatter, Architectural Decision Memory `DEC-*` (incluse le alternative rifiutate) e `specs/ROADMAP.md` auto-generata. |
| **Governance Multi-Harness** | Compilatore universale 9-IDE (`spechatch agents sync` / `compile`), entrypoint canonici (`forbid_raw` + `require_confirmation`), policy sandbox IDE e server MCP compatto da 11 tool (`full`) / 5 tool (`core`). |
| **Controlli Anti-Deriva e Scope** | `spechatch clarify`, `spechatch inspect` e `spechatch verify --staged` / `--diff <base>` per bloccare `[NEEDS CLARIFICATION]`, deriva di template/roadmap, `tests.paths` mancanti, file governati da `DEC-*` e `verify.live_spec_drift` / `spec_scope_creep`. |
| **Linting Statico Poliglotta Anti-"Fake-Green"** | Analizzatore statico zero-dipendenze (`verify.lint_tests: true` o `spechatch verify --lint-tests`) su **Python (`ast`), JavaScript/TypeScript, Go, Rust e PHP** per individuare test vuoti, asserzioni banali (`assert True`, `expect(true).toBe(true)`), skip incondizionati e test senza asserzioni. |
| **Gate di Verifica e Ciclo di Vita** | Checkpoint di approvazione umana (`approved`, `done`), revisioni post-merge (`spechatch revise`) e attribuzione JUnit XML + tracking regressioni con `spechatch test run` nell'Incubator. |
| **Release Truth Bundle Attestation** | `spechatch attest` emette e verifica manifest JSON deterministici con hash SHA-256 (metadati Git, hash della constitution, hash delle spec e decisioni, conteggi AC, risultati di verifica e riepiloghi opzionali JUnit/SARIF). |

### Linting Poliglotta Anti-"Fake-Green" (`--lint-tests`)

Abilita il linting statico dei test in `spechatch.project.yml` oppure passa `--lint-tests`:

```yaml
verify:
  lint_tests: true
```

```bash
# Audit completo di tutti i test collegati nel repository
spechatch verify --lint-tests

# Sicuro per team in pre-commit / PR CI: limita automaticamente il controllo ai soli test modificati
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

Per smoke test intenzionali o quarantene temporanee documentate, usa il commento inline `# spechatch: allow-no-assert` / `# spechatch: allow-fake-green` (Python) oppure `// spechatch: allow-no-assert` / `// spechatch: allow-fake-green` (JS/TS, Go, Rust, PHP).

### Release Truth Bundle Attestation (`spechatch attest`)

Genera un Truth Bundle JSON (`schema_version: 1`) in CI al momento del rilascio e verificalo contro manomissioni o deriva:

```bash
spechatch attest -o release-truth.json \
  --junit reports/junit.xml \
  --sarif reports/security.sarif \
  --lint-tests

spechatch attest --verify release-truth.json
```

**Best Practice di team:** tratta `release-truth.json` come artefatto CI / release-tag (allegato alle GitHub Release) anziché committarlo su branch paralleli di feature.

---

## Pronto per iniziare?

- **[Guida introduttiva (SDD locale)](/it/guides/getting-started/)** — Inizializza il tuo primo repository in 5 minuti.
- **[Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)** — Sincronizza il catalogo da 47 pack e collega il server MCP a 11 tool.
