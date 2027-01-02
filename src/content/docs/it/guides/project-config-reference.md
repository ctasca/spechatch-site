---
title: "Riferimento spechatch.project.yml"
description: "Riferimento per spechatch.project.yml: path, contatori, test runner multi-linguaggio (Python, JS, React, PHP, Rust), hook, agenti e sicurezza."
---
`spechatch.project.yml` è l'unica fonte di verità per la struttura Spec-Driven Development (SDD) di un repository, i contatori monotonici degli ID, i test runner, gli stati del ciclo di vita, gli hook, i pack per agenti AI, gli entrypoint di comando canonici e gli scanner di sicurezza Layer 2.


---

## Come `spechatch` individua il file di configurazione

Per impostazione predefinita, `spechatch` legge `spechatch.project.yml` dalla directory di lavoro corrente. Puoi sovrascriverne il percorso in due modi (priorità più alta per prima):

1. Flag CLI: `spechatch --config path/to/spechatch.project.yml <command>`
2. Variabile d'ambiente: `SPECHATCH_CONFIG=path/to/spechatch.project.yml`

Genera un file iniziale con `spechatch init` oppure popolalo automaticamente dallo stack rilevato nel repo con `spechatch init --scan --auto-packs`.

---

## Indice

- [Metadati di base](#1-metadati-di-base)
- [`paths` — Posizioni di directory e file](#2-paths--posizioni-di-directory-e-file)
- [`artifacts` — Struttura dei file per tipo](#3-artifacts--struttura-dei-file-per-tipo)
- [`counters` — Sequenze monotoniche di ID delle spec](#4-counters--sequenze-monotoniche-di-id-delle-spec)
- [`tests` — Requisiti di test e runner multi-linguaggio](#5-tests--requisiti-di-test-e-runner-multi-linguaggio)
  - [Ricette per linguaggio (Python, JavaScript, React, PHP, Rust)](#ricette-per-linguaggio-per-testsrunners)
  - [Configurare più `tests.runners` (poliglotta / monorepo)](#configurare-più-testsrunners-poliglotta--monorepo)
- [`statuses` — Ciclo di vita delle spec e gate umani](#6-statuses--ciclo-di-vita-delle-spec-e-gate-umani)
- [`hooks` — Comandi di automazione del ciclo di vita](#7-hooks--comandi-di-automazione-del-ciclo-di-vita)
- [`agents` — Skill e rule pack multi-IDE](#8-agents--skill-e-rule-pack-multi-ide)
- [`commands` — Entrypoint di comando canonici](#9-commands--entrypoint-di-comando-canonici)
- [`security` — Scanner di sicurezza esterni Layer 2](#10-security--scanner-di-sicurezza-esterni-layer-2)
- [Esempio completo annotato](#11-esempio-completo-annotato)

---

## 1. Metadati di base

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `schema_version` | `1` (intero letterale) | `1` | Versione dello schema di `spechatch.project.yml`. Deve essere `1`. |
| `project` | `str` (lunghezza min 1) | *(obbligatorio)* | Slug del progetto usato in roadmap, constitution, URL dell'Incubator e prefissi derivati dei segreti. |
| `secret_prefix` | `str \| null` | Derivato automaticamente da `project` | Prefisso maiuscolo per variabili d'ambiente (`^[A-Z][A-Z0-9_]*$`) usato da `spechatch secret` per isolare le credenziali per progetto (es. `SPECHATCH_MYAPP_API_KEY`). |
| `locale` | `str` | `"en-US"` | Locale BCP 47 predefinito per i template delle spec generati, constitution e `ROADMAP.md` (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). Sovrascritto da `--lang` o `SPECHATCH_LOCALE`. |
| `mode` | `"advisory" \| "strict"` | `"strict"` | Modalità di applicazione della governance. In modalità `strict`, `spechatch verify` fallisce (exit `1`) in caso di deriva, collegamenti ai test mancanti o marker `[NEEDS CLARIFICATION]` irrisolti sulle spec `clarified`. In modalità `advisory`, i problemi vengono segnalati come warning. |

```yaml
schema_version: 1
project: acme-platform
secret_prefix: ACME_PLATFORM
locale: en-US
mode: strict
```

---

## 2. `paths` — Posizioni di directory e file

Controlla dove `spechatch` legge e scrive spec, constitution, roadmap e override dei template personalizzati.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `paths.specs_dir` | `str` | `"specs"` | Directory root in cui risiedono tutte le specifiche. |
| `paths.decisions_dir` | `str \| null` | `"specs/decisions"` | Directory in cui risiedono i documenti standalone delle decisioni architetturali (`DEC-0001-<slug>.md`; predefinito `<paths.specs_dir>/decisions`). |
| `paths.lessons_dir` | `str \| null` | `"specs/lessons"` | Directory in cui risiedono le lezioni apprese retrospettive standalone (`LL-0001-<slug>.md`; predefinito `<paths.specs_dir>/lessons`). |
| `paths.constitution_file` | `str` | `"specs/constitution.md"` | Percorso della constitution di progetto generata da `spechatch constitute` ed esposta tramite `spechatch://constitution`. |
| `paths.roadmap_file` | `str` | `"specs/ROADMAP.md"` | Percorso della roadmap deterministica scritta da `spechatch roadmap sync`. |
| `paths.changelog_file` | `str` | `"CHANGELOG.md"` | Percorso del file Keep a Changelog scritto da `spechatch changelog` e dalla sincronizzazione automatica opt-in (`changelog.auto_sync`). |
| `paths.templates_dir` | `str` | `".spechatch/templates"` | Directory opzionale per override di template Markdown personalizzati (controllata prima dei template localizzati integrati sia da `spechatch new` sia da `spechatch inspect`). |
| `paths.kinds` | `dict[str, str]` | Vedi sotto | Mappa ogni `kind` di spec alla relativa sottocartella rispetto a `paths.specs_dir` (`"."` posiziona le spec direttamente dentro `specs_dir`). |

`paths.kinds` predefinito:

```yaml
paths:
  specs_dir: specs
  constitution_file: specs/constitution.md
  roadmap_file: specs/ROADMAP.md
  changelog_file: CHANGELOG.md
  templates_dir: .spechatch/templates
  kinds:
    epic: epics
    spec: .
    bugfix: bugfixes
    hotfix: hotfixes
    brainstorm: brainstorms
    nice-to-have: nice-to-have
    code-review: reviews
```

---

## 3. `artifacts` — Struttura dei file per tipo

Definisce se ogni `kind` di spec viene creato come **directory multi-file** o come **singolo file Markdown**.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `artifacts.<kind>` | `list[str]` | Vedi sotto | Elenco dei nomi file da generare dentro `<specs_dir>/<kind_dir>/<id>-<slug>/` (es. `["specification.md", "plan.md", "tasks.md"]`), oppure `["single"]` per creare un singolo file `<id>-<slug>.md`. Verificato anche da `spechatch inspect`. |

```yaml
artifacts:
  spec:
    - specification.md
    - plan.md
    - tasks.md
  epic:
    - EPIC.md
  bugfix: [single]
  hotfix: [single]
  brainstorm: [single]
  nice-to-have: [single]
  code-review: [single]
```

---

## 4. `counters` — Sequenze monotoniche di ID delle spec

Controlla come `spechatch new` (e `spechatch promote`) formatta e incrementa gli ID delle spec in locale e sull'Incubator.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `counters.<name>.counter` | `str \| null` | `null` | Riferimento opzionale a un'altra chiave contatore (es. `spec` punta a `global` così le spec condividono la sequenza `000001`). Deve fare riferimento a una chiave esistente in `counters`. |
| `counters.<name>.prefix` | `str \| null` | `""` / `"E-"` / `"BUG-"` / ecc. | Prefisso stringa anteposto al numero formattato (es. `BUG-`, `HF-`, `E-`). |
| `counters.<name>.start` | `int \| null` (`>= 0`) | `1` | Valore intero iniziale per il primo ID allocato. |
| `counters.<name>.pad` | `int \| null` (`>= 1`) | `6` (`global`) / `4` (altri) | Larghezza dello zero-padding (es. `pad: 4` con `prefix: "BUG-"` produce `BUG-0001`). |
| `counters.<name>.step` | `int \| null` (`>= 1`) | `1` | Passo di incremento tra ID consecutivi. |

```yaml
counters:
  global:
    prefix: ""
    start: 1
    pad: 6
    step: 1
  spec:
    counter: global
  epic:
    counter: epic
    prefix: E-
    start: 1
    pad: 4
    step: 1
  bugfix:
    counter: bugfix
    prefix: BUG-
    start: 1
    pad: 4
    step: 1
```

---

## 5. `tests` — Requisiti di test e runner multi-linguaggio

Stabilisce quali tipi di spec richiedono collegamenti a test automatici e come `spechatch test` esegue le tue suite di test per produrre JUnit XML ai fini dell'attribuzione dello stato di salute a livello di spec.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `tests.required` | `list[str]` | `["epic", "spec", "bugfix", "hotfix", "code-review"]` | Tipi di spec che devono dichiarare `tests.files` (e superare i test prima di passare a `done` in modalità `strict`). |
| `tests.optional` | `list[str]` | `["brainstorm", "nice-to-have"]` | Tipi di spec per cui i test collegati sono opzionali. |
| `tests.runners` | `dict[str, TestRunnerConfig]` | `{}` | Voci nominate di test runner eseguite da `spechatch test` e `spechatch_test_run`. |
| `tests.runners.<name>.command` | `str` | *(obbligatorio per runner)* | Comando shell per eseguire il runner. Supporta due segnaposto template: `{report}` (popolato automaticamente con un percorso temporaneo di file JUnit XML quotato in sicurezza per il sistema operativo) e `{targets}` (espanso quando si eseguono specifici file di test). |

### Come funziona `tests.runners` a runtime

Quando esegui `spechatch test` (o il tool MCP `spechatch_test_run`):

1. `spechatch` crea una directory temporanea e assegna a ogni runner configurato un percorso dedicato per il file JUnit XML (`<tmpdir>/<runner_name>.xml`) sostituito in `{report}`.
2. Esegue ogni runner configurato (oppure uno solo quando passi `--runner <name>`).
3. Analizza tutti i report JUnit XML generati, unisce i test case e attribuisce i conteggi pass/fail a ogni spec che dichiara percorsi corrispondenti in `tests.files` (o `tests.<runner_name>`) nel proprio frontmatter YAML.
4. Quando `--remote` o `SPECHATCH_INCUBATOR_AUTO_SYNC=true` è attivo, invia all'Incubator lo stato di salute attribuito alla spec (`healthy` / `regressed`).

### Ricette per linguaggio per `tests.runners`

#### Python (`pytest`)
```yaml
tests:
  runners:
    pytest:
      command: "uv run pytest {targets} --junitxml={report}"
```

#### JavaScript / TypeScript (`vitest` o `jest`)
```yaml
tests:
  runners:
    # Vitest (reporter JUnit integrato — zero pacchetti extra)
    vitest:
      command: "npx vitest run {targets} --reporter=junit --outputFile={report}"

    # Oppure Jest (richiede jest-junit: npm i -D jest-junit)
    jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest {targets} --reporters=default --reporters=jest-junit"
```

#### React (Vitest + React Testing Library, oppure Jest + React Testing Library)
```yaml
tests:
  runners:
    # Vite + React + Testing Library (consigliato)
    react-vitest:
      command: "pnpm --filter web exec vitest run {targets} --reporter=junit --outputFile={report}"

    # Oppure Create React App / Next.js + Jest + jest-junit
    react-jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest --config apps/web/jest.config.ts {targets} --reporters=jest-junit"
```

#### PHP (`PHPUnit` o `Pest`)
```yaml
tests:
  runners:
    # PHPUnit (flag --log-junit integrato)
    phpunit:
      command: "vendor/bin/phpunit {targets} --log-junit {report}"

    # Oppure Pest PHP (flag --log-junit integrato)
    pest:
      command: "vendor/bin/pest {targets} --log-junit={report}"
```

#### Rust (`cargo-nextest` o `cargo2junit`)
```yaml
tests:
  runners:
    # cargo-nextest (consigliato — JUnit XML nativo tramite .config/nextest.toml o --profile ci)
    # Abbina a un profilo o copia il file JUnit in {report}:
    rust:
      command: "cargo nextest run --profile ci && cp target/nextest/ci/junit.xml {report}"

    # Oppure cargo test standard passato in pipe a cargo2junit:
    cargo-junit:
      command: "cargo test -- -Z unstable-options --format json | cargo2junit > {report}"
```

### Configurare più `tests.runners` (poliglotta / monorepo)

Puoi dichiarare tutti i runner di cui il tuo repository ha bisogno sotto `tests.runners`. `spechatch test` li esegue **tutti** e unisce i risultati JUnit XML in un unico report di salute delle spec — oppure puoi isolare una singola suite con `--runner <name>`:

```yaml
tests:
  required: [epic, spec, bugfix, hotfix, code-review]
  optional: [brainstorm, nice-to-have]
  runners:
    api-pytest:
      command: "uv run pytest services/api/tests {targets} --junitxml={report}"
    web-react:
      command: "pnpm --dir apps/web exec vitest run {targets} --reporter=junit --outputFile={report}"
    billing-php:
      command: "vendor/bin/phpunit services/billing/tests {targets} --log-junit {report}"
    worker-rust:
      command: "cargo nextest run --manifest-path services/worker/Cargo.toml --profile ci && cp services/worker/target/nextest/ci/junit.xml {report}"
```

```bash
# Esegui TUTTE e 4 le suite e attribuisci i risultati a tutte le spec
spechatch test

# Esegui solo la suite di test React
spechatch test --runner web-react

# Esegui solo la suite PHP e invia i risultati all'Incubator
spechatch test --runner billing-php --remote
```

Nel frontmatter YAML di ogni spec, elenca i file di test di proprietà di quella spec — `spechatch` li associa indipendentemente da quale runner li abbia eseguiti:

```yaml
tests:
  required: true
  files:
    - services/api/tests/test_checkout.py
    - apps/web/src/components/CheckoutForm.test.tsx
```

---

## 6. `statuses` — Ciclo di vita delle spec e gate umani

Definisce gli stati validi, le loro categorie, i flag di applicazione, le transizioni consentite e gli override per tipo.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `statuses.default` | `str` | `"draft"` | Stato iniziale assegnato da `spechatch new`. Deve esistere in `statuses.definitions`. |
| `statuses.definitions` | `dict[str, StatusDefinition]` | 9 stati integrati | Mappa nome stato → oggetto regole (vedi sotto). |
| `statuses.definitions.<name>.category` | `"open" \| "active" \| "complete" \| "closed"` | *(obbligatorio)* | Categoria del ciclo di vita usata da `spechatch context`, `spechatch roadmap` e `spechatch inspect --active-only` (`complete` e `closed` sono trattati come terminali). |
| `statuses.definitions.<name>.requires_test` | `bool` | `false` (`true` su `done`) | Richiede file di test collegati e test superati prima di raggiungere questo stato. |
| `statuses.definitions.<name>.requires_no_ambiguity` | `bool` | `false` (`true` su `clarified`) | Rifiuta marker `[NEEDS CLARIFICATION]` irrisolti in `spechatch verify` e `spechatch clarify`. |
| `statuses.definitions.<name>.requires_human_approval` | `bool` | `false` (`true` su `approved`, `done`) | Impone approvazione solo umana (`spechatch approve`) quando l'RBAC dell'Incubator è attivo. |
| `statuses.transitions` | `dict[str, list[str]]` | `{}` | Allowlist esplicita opzionale della macchina a stati (`from_status: [allowed_next_statuses...]`). Un `{}` vuoto consente qualsiasi transizione definita. |
| `statuses.by_kind` | `dict[str, list[str]]` | `{}` | Sottoinsieme opzionale di stati consentiti per tipo di spec. Ogni stato elencato deve esistere in `statuses.definitions`. |

```yaml
statuses:
  default: draft
  definitions:
    draft:
      category: open
    clarified:
      category: open
      requires_no_ambiguity: true
    approved:
      category: open
      requires_human_approval: true
    in_progress:
      category: active
    in_review:
      category: active
    blocked:
      category: active
    done:
      category: complete
      requires_test: true
      requires_human_approval: true
    deferred:
      category: closed
    abandoned:
      category: closed
  transitions:
    draft: [clarified, abandoned]
    clarified: [approved, draft]
    approved: [in_progress, deferred]
  by_kind:
    brainstorm: [draft, done, deferred, abandoned]
```

---

## 7. `hooks` — Comandi di automazione del ciclo di vita

Comandi shell eseguiti automaticamente prima o dopo che `spechatch new` genera una spec (disattivabili con `--no-hooks`).

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `hooks.before-spec` | `list[HookCommand]` | `[]` | Comandi eseguiti **prima** della creazione di una nuova spec. Un codice di uscita diverso da zero interrompe la creazione. |
| `hooks.after-spec` | `list[HookCommand]` | `[]` | Comandi eseguiti **dopo** la creazione di una nuova spec. |
| `hooks.<event>[].command` | `str` | *(obbligatorio)* | Comando shell da eseguire (riceve variabili d'ambiente di contesto della spec come `SPECHATCH_SPEC_ID`, `SPECHATCH_SPEC_KIND`). |
| `hooks.<event>[].kinds` | `list[str] \| null` | `null` (tutti i tipi) | Filtro opzionale che limita l'hook a specifici tipi di spec (es. `["spec", "epic"]`). |

```yaml
hooks:
  before-spec:
    - command: "git diff --quiet"
      kinds: [spec, epic]
  after-spec:
    - command: "spechatch roadmap sync"
```

---

## 8. `agents` — Skill e rule pack multi-IDE

Controlla quali assistenti di coding AI ricevono skill e regole sincronizzate quando si esegue `spechatch agents sync` (o `spechatch rules sync` / `spechatch skills sync`).

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `agents.targets` | `list[str]` | `["antigravity", "cursor"]` | Target IDE abilitati: `antigravity`, `cursor`, `claude`, `codex`, `copilot`. |
| `agents.skills` | `list[str]` | `["spechatch-driven-development", "spechatch-context", "spechatch-sync-cursor"]` | Nomi di skill pack inclusi o personalizzati da installare nelle cartelle skill dei target. |
| `agents.rule_packs` | `list[str]` | `["spechatch-core"]` | Nomi di rule pack inclusi o personalizzati da installare nelle cartelle regole dei target. |
| `agents.pack_dirs` | `list[str]` | `[".spechatch/packs"]` | Directory locali o condivise in cui cercare skill e rule pack personalizzati/di team (Tier 3). |
| `agents.marketplaces` | `list[str]` | `[]` | Repository GitHub pubblici (`"owner/repo"`, `"owner/repo@ref"`) o URL di indici marketplace JSON aperti interrogati da `spechatch agents market search`. |
| `agents.compiler` | `AgentCompilerConfig` | *(vedi sotto)* | Impostazioni opt-in del Compilatore universale di regole e skill per agenti (`E-0003`). |
| `agents.compiler.enabled` | `bool` | `false` | Abilita esplicitamente il Compilatore universale di agenti su `spechatch agents sync`. Se `false`, il comportamento legacy di sincronizzazione dei pack resta invariato al 100%. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Directory canonica che ospita le regole standalone del progetto (`<source_dir>/rules/*.md`) e le skill (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | Se `true`, le directory target IDE compilate sono pensate per essere ignorate in `.gitignore` e compilate localmente per ciascuno sviluppatore. |
| `agents.compiler.security_gate` | `bool` | `true` | Esegue i controlli di sicurezza Layer 1 (segreti, Unicode nascosti, pattern di prompt injection) su regole e skill canoniche prima di emettere i file target. |

```yaml
agents:
  targets: [antigravity, cursor, claude, codex, copilot]
  skills:
    - spechatch-driven-development
    - spechatch-context
    - spechatch-domain-driven-design
  rule_packs:
    - spechatch-core
    - python-uv
    - domain-driven-design
  pack_dirs:
    - .spechatch/packs
  compiler:
    enabled: true
    source_dir: .spechatch/agents
    gitignore_targets: false
    security_gate: true
```

---

## 9. `commands` — Entrypoint di comando canonici

Dichiara i task runner canonici del repository (`Makefile`, `justfile`, script di `package.json`, ecc.) affinché `spechatch constitute` e `spechatch agents sync` generino guardrail che istruiscono gli agenti AI a eseguire i target canonici anziché i tool grezzi sottostanti.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `commands.strict` | `bool` | `false` | Se `true`, le regole generate per gli agenti vietano rigorosamente l'invocazione dei tool grezzi elencati in `forbid_raw`. |
| `commands.entrypoints` | `list[CommandEntrypointConfig]` | `[]` | Elenco degli entrypoint di comando dichiarati. |
| `commands.entrypoints[].name` | `str` | *(obbligatorio)* | Identificatore dell'entrypoint (es. `make`, `just`, `npm`). |
| `commands.entrypoints[].file` | `str` | *(obbligatorio)* | Percorso del manifest dell'entrypoint (es. `Makefile`, `justfile`). |
| `commands.entrypoints[].invoke` | `str` | *(obbligatorio)* | Prefisso del comando usato per invocare i target (es. `make`, `just`, `pnpm run`). |
| `commands.entrypoints[].forbid_raw` | `list[str]` | `[]` | Binari CLI grezzi che gli agenti non devono invocare direttamente (es. `["pytest", "ruff", "mypy"]`). |
| `commands.entrypoints[].targets` | `dict[str, CommandTargetConfig]` | `{}` | Mappa nome target → metadati. |
| `commands.entrypoints[].targets.<t>.description` | `str` | `""` | Riepilogo leggibile di ciò che fa il target. |
| `commands.entrypoints[].targets.<t>.require_confirmation` | `bool` | `false` | Istruisce gli agenti AI a chiedere conferma umana prima di eseguire questo target (es. `make check` o `make deploy`). |

```yaml
commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: make
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test:
          description: Run test suite
        lint:
          description: Run linters and format checks
        check:
          description: Run full quality gate (lint, typecheck, test)
          require_confirmation: true
```

---

## 10. `security` — Scanner di sicurezza esterni Layer 2

Configura gli scanner di sicurezza esterni specifici del progetto orchestrati da `spechatch security scan` (e dal tool MCP `spechatch_security(mode="scan")`), con esportazione unificata in JSON e SARIF 2.1.0.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `security.fail_on` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Soglia minima di severità predefinita che fa uscire `spechatch security scan` con codice `1` (sovrascrivibile tramite `--fail-on`). |
| `security.scanners` | `dict[str, SecurityScannerConfig]` | `{}` | Definizioni nominate di scanner di sicurezza esterni. |
| `security.scanners.<name>.command` | `str` (lunghezza min 1) | *(obbligatorio)* | Comando shell eseguito dalla root del repository. |
| `security.scanners.<name>.format` | `"ruff-json" \| "pip-audit-json" \| "npm-audit-json" \| "bandit-json" \| "sarif" \| "exit-code"` | `"exit-code"` | Parser dell'output usato per normalizzare i risultati in elementi `SecurityFinding`. Usa `"exit-code"` per qualsiasi CLI personalizzata (`gitleaks`, `trivy`, `cargo-audit`, ecc.). |
| `security.scanners.<name>.severity` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Severità di fallback assegnata ai fallimenti `exit-code` o ai risultati privi di un campo di severità esplicito. |
| `security.scanners.<name>.timeout_seconds` | `int` (`>= 1`) | `300` | Timeout di esecuzione per singolo scanner in secondi. |

```yaml
security:
  fail_on: high
  scanners:
    ruff-security:
      command: "uv run ruff check --select S --output-format json"
      format: ruff-json
      severity: medium
      timeout_seconds: 120
    pip-audit:
      command: "uv run pip-audit --format json"
      format: pip-audit-json
      severity: high
    gitleaks:
      command: "gitleaks detect --no-git --exit-code 1"
      format: exit-code
      severity: critical
```

---

## 11. `sandbox` — Policy Canonica Sandbox IDE

Definisce una policy di sandbox opt-in e zero-token compilata da `spechatch sandbox compile` in file nativi di sandbox e ignore per `claude-code`, `cursor`, `codex`, `jetbrains` e `vscode`.

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `sandbox.enabled` | `bool` | `false` | Interruttore opt-in per `spechatch sandbox compile`. |
| `sandbox.fail_if_unavailable` | `bool` | `true` | Richiede fallimento rigoroso se le primitive sandbox OS non sono disponibili (usato da Claude Code). |
| `sandbox.writable_paths` | `list[str]` | `["."]` | Percorsi scrivibili all'interno della sandbox. |
| `sandbox.deny_read` | `list[str]` | `["~/.config/spechatch/.env", ".spechatch/.env", ".env", ".env.*", "~/.ssh", "~/.aws"]` | Percorsi/glob negati in lettura agli agenti (compilati in `.claude/settings.json` e `.aiignore`). |
| `sandbox.deny_write` | `list[str]` | `[]` | Percorsi/glob negati esplicitamente in scrittura. |
| `sandbox.network.mode` | `"none" \| "allowlist" \| "full"` | `"none"` | Policy di rete in uscita per i comandi shell in sandbox. |
| `sandbox.network.allowed_domains` | `list[str]` | `[]` | Hostname consentiti quando `sandbox.network.mode` è `"allowlist"`. |
| `sandbox.deny_env_vars` | `list[str]` | `[]` | Variabili d'ambiente sensibili oscurate nelle shell in sandbox. |
| `sandbox.allowed_executables` | `list[str]` | `[]` | Comandi pre-approvati per le allowlist del terminale (VS Code e allowlist `--global` Junie). |
| `sandbox.targets` | `list[str]` | `[]` | Target IDE abilitati: `claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`. |

```yaml
sandbox:
  enabled: true
  fail_if_unavailable: true
  writable_paths: ["."]
  deny_read:
    - "~/.config/spechatch/.env"
    - ".spechatch/.env"
    - ".env"
    - ".env.*"
    - "~/.ssh"
    - "~/.aws"
  network:
    mode: allowlist
    allowed_domains: [pypi.org, github.com]
  targets: [claude-code, cursor, codex, jetbrains, vscode]
```

---

## 11b. `changelog` — Sincronizzazione automatica opt-in di `CHANGELOG.md`

Controlla se `spechatch roadmap sync` e `spechatch version bump` (oltre agli strumenti MCP `spechatch_roadmap_sync` e `spechatch_version`) rigenerano automaticamente `paths.changelog_file` e se `spechatch verify` segnala la deriva del changelog (`changelog_drift`).

| Chiave | Tipo | Predefinito | Descrizione |
| :--- | :--- | :--- | :--- |
| `changelog.auto_sync` | `bool` | `false` | Quando `true`, `roadmap sync` e `version bump` rigenerano `paths.changelog_file` (sovrascrivibile per invocazione con `--changelog` / `--no-changelog`) e `spechatch verify` segnala i changelog obsoleti (`changelog_drift`). |

```yaml
changelog:
  auto_sync: true
```

---

## 12. Esempio completo annotato

```yaml
schema_version: 1
project: acme-platform
secret_prefix: ACME_PLATFORM
locale: en-US
mode: strict

paths:
  specs_dir: specs
  constitution_file: specs/constitution.md
  roadmap_file: specs/ROADMAP.md
  changelog_file: CHANGELOG.md
  templates_dir: .spechatch/templates
  kinds:
    epic: epics
    spec: .
    bugfix: bugfixes
    hotfix: hotfixes
    brainstorm: brainstorms
    nice-to-have: nice-to-have
    code-review: reviews

artifacts:
  spec: [specification.md, plan.md, tasks.md]
  epic: [EPIC.md]
  bugfix: [single]
  hotfix: [single]
  brainstorm: [single]
  nice-to-have: [single]
  code-review: [single]

counters:
  global: { prefix: "", start: 1, pad: 6, step: 1 }
  epic: { counter: epic, prefix: "E-", start: 1, pad: 4, step: 1 }
  spec: { counter: global }
  bugfix: { counter: bugfix, prefix: "BUG-", start: 1, pad: 4, step: 1 }
  hotfix: { counter: hotfix, prefix: "HF-", start: 1, pad: 4, step: 1 }
  brainstorm: { counter: brainstorm, prefix: "BS-", start: 1, pad: 4, step: 1 }
  nice-to-have: { counter: nice-to-have, prefix: "NTH-", start: 1, pad: 4, step: 1 }
  code-review: { counter: code-review, prefix: "CR-", start: 1, pad: 4, step: 1 }

tests:
  required: [epic, spec, bugfix, hotfix, code-review]
  optional: [brainstorm, nice-to-have]
  runners:
    pytest:
      command: "uv run pytest {targets} --junitxml={report}"
    web-vitest:
      command: "pnpm --dir apps/web exec vitest run {targets} --reporter=junit --outputFile={report}"

statuses:
  default: draft
  definitions:
    draft: { category: open }
    clarified: { category: open, requires_no_ambiguity: true }
    approved: { category: open, requires_human_approval: true }
    in_progress: { category: active }
    in_review: { category: active }
    blocked: { category: active }
    done: { category: complete, requires_test: true, requires_human_approval: true }
    deferred: { category: closed }
    abandoned: { category: closed }
    wont_fix: { category: closed }

hooks:
  after-spec:
    - command: "spechatch roadmap sync"

agents:
  targets: [antigravity, cursor, claude, codex, copilot]
  skills: [spechatch-driven-development, spechatch-context, spechatch-sync-cursor]
  rule_packs: [spechatch-core, python-uv]
  pack_dirs: [.spechatch/packs]

commands:
  strict: true
  entrypoints:
    - name: make
      file: Makefile
      invoke: make
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test: { description: "Run test suite" }
        check: { description: "Run full quality gate", require_confirmation: true }

security:
  fail_on: high
  scanners:
    ruff-security:
      command: "uv run ruff check --select S --output-format json"
      format: ruff-json
      severity: medium
      timeout_seconds: 120

verify:
  live_spec_drift: false   # controlli opt-in living_spec_drift e spec_scope_creep (predefinito: false)
  strict_scope: false      # eleva i warning spec_scope_creep a errori (predefinito: false)
  lint_tests: false        # linting statico poliglotta anti-fake-green sui test (Python, JS/TS, Go, Rust, PHP)
  invalidation_depth: direct  # profondità di invalidazione upstream depends_on: 'direct' (predefinito) o 'transitive'
  block_stale_done: false  # blocca la transizione a 'done' per specifiche stale fino a `spechatch revalidate` (predefinito: false)
  max_attempts: 5          # tentativi massimi del repair loop limitato prima di verdict='exhausted' (predefinito: 5)
  stall_threshold: 2       # tentativi consecutivi identici prima di verdict='blocked' / needs_human (predefinito: 2)
  coverage: "off"          # rilevatore copertura codice orfano/senza spec: 'off' (predefinito), 'warn' o 'strict'
  coverage_ignore:         # glob poliglotti esclusi dai controlli di copertura codice orfano
    - specs/**
    - docs/**
    - "*.md"
    - uv.lock
    - package-lock.json
    - yarn.lock
    - pnpm-lock.yaml
    - Cargo.lock
    - go.sum
    - composer.lock
    - .github/**
    - .agents/**
    - .cursor/**
    - .claude/**
    - .gitignore
    - LICENSE
```

---

## Variabili d'ambiente (`SPECHATCH_*`)

Tutta la configurazione a runtime viene caricata tramite `SpechatchSettings` (`pydantic-settings` in `src/spechatch/settings.py`) con precedenza rigorosa tra livelli:

1. **Variabili d'ambiente di processo** (priorità massima — CI/CD, Docker)
2. **`.spechatch/.env` locale al repo** (`spechatch secret ... --local`, auto-gitignored)
3. **`.env` nella root del repo**
4. **`~/.config/spechatch/.env` globale utente** (predefinito per `spechatch secret ...`)

All'interno di ciascun livello, le variabili con prefisso di progetto `SPECHATCH_<SECRET_PREFIX>_<KEY>` prevalgono su quelle condivise `SPECHATCH_<KEY>`. Quando eseguito in una directory di progetto, `load_settings()` rileva automaticamente `secret_prefix` da `spechatch.project.yml`.

Consulta [.env.example](https://github.com/ctasca/spechatch/blob/main/.env.example) per un template pronto da copiare.

| Variabile | Predefinito | Descrizione |
| :--- | :--- | :--- |
| `SPECHATCH_URL` | `http://127.0.0.1:8787` | URL base del server Incubator usato dai comandi CLI. |
| `SPECHATCH_TIMEOUT` | `30.0` | Timeout HTTP in secondi per le chiamate all'Incubator (aumentalo per il risveglio di DB cloud scale-to-zero o grandi ingest di test; sovrascritto da `--timeout`). |
| `SPECHATCH_CONFIG` | `spechatch.project.yml` | Percorso predefinito del file di configurazione del progetto. |
| `SPECHATCH_LOCALE` | *(non impostato; fallback su `locale` di progetto / `en-US`)* | Override locale BCP 47 per template e roadmap generati (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). |
| `SPECHATCH_AUTHOR` | *(non impostato)* | Handle autore predefinito inserito automaticamente in `authors:` del frontmatter da `spechatch new` e `spechatch_new_spec` (sovrascritto da `--author`). |
| `SPECHATCH_AGENT_TARGETS` | *(non impostato)* | Elenco personale separato da virgole di target IDE (es. `cursor,claude,windsurf`) usato da `spechatch agents sync` quando `agents.compiler.gitignore_targets: true` (sovrascritto da `--targets`). |
| `SPECHATCH_INCUBATOR_AUTO_SYNC` | `false` | Imposta `true` affinché sia i comandi CLI (`new`, `promote`, `roadmap sync`, `step`, `test run`/`ingest`, `version`; passa `--local` per disabilitare) sia i tool MCP si sincronizzino automaticamente con l'Incubator (avvisa e continua in locale se non raggiungibile). |
| `SPECHATCH_MCP_PROFILE` | `full` | Profilo di esposizione tool MCP per `spechatch mcp`: `full` (predefinito, tutti gli 11 tool) o `core` (5 tool essenziali del ciclo di vita per ridurre l'impronta degli schemi nel prompt; sovrascritto da `--profile`). |
| `SPECHATCH_NO_SPINNER` | `false` | Imposta `true` per disabilitare gli spinner interattivi della CLI su `stderr` (disabilitati automaticamente anche in CI, pipe e stream non-TTY). |
| `SPECHATCH_NO_UPDATE_CHECK` | `false` | Imposta `true` per disabilitare il controllo aggiornamenti PyPI in `spechatch doctor`, `spechatch status` e `spechatch_context`. |
| `SPECHATCH_API_KEY` | *(non impostato)* | API key Bearer (`shk_...`) per l'autenticazione verso l'Incubator. |
| `SPECHATCH_API_TOKEN` | *(non impostato)* | Alias legacy per `SPECHATCH_API_KEY`. |
| `SPECHATCH_DATABASE_URL` | `sqlite:///spechatch.db` | PostgreSQL/Neon (`postgres://`/`postgresql://` → `postgresql+psycopg://`), MySQL/MariaDB (`mysql://`/`mariadb://` → `mysql+pymysql://`, richiede extra `[mysql]`), o fallback SQLite locale. |
| `SPECHATCH_TABLE_PREFIX` | `spechatch_` | Prefisso applicato a tutte le tabelle SQLModel e alla tabella `alembic_version` di Alembic per un isolamento sicuro su database condivisi. |
| `SPECHATCH_AUTH_ENABLED` | `true` | Impone API key Bearer, RBAC per progetto e approvazioni ai checkpoint solo `human` (predefinito `true`); imposta `false` o passa `--allow-insecure-open-mode` per la modalità aperta locale individuale. |
| `SPECHATCH_ADMIN_USERNAME` | *(non impostato)* | Username del superuser iniziale creato al bootstrap del server. |
| `SPECHATCH_ADMIN_PASSWORD` | *(non impostato)* | Password del superuser iniziale (hashata con Argon2id all'avvio). |
| `SPECHATCH_BOOTSTRAP_API_KEY` | *(non impostato)* | API key iniziale deterministica opzionale `shk_...` per il superuser creato al bootstrap. |
| `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` | `3` | Raggruppa `> N` webhook `spec.regressed` / `spec.recovered` da un singolo ingest JUnit in un'unica scheda digest (`0` disabilita il batching). |
| `SPECHATCH_BOARD_SESSION_TTL_SECONDS` | `28800` | Durata predefinita (TTL) del cookie di sessione Live Spec Board in secondi (`300`–`86400`, predefinito 8h) quando `--ttl` non è specificato. |
| `SPECHATCH_BOARD_SESSION_SLIDING` | `true` | Abilita il rinnovo scorrevole (sliding) throttled della sessione quando il TTL residuo della Live Spec Board scende sotto il 50%. |
| `SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS` | `604800` | Durata massima assoluta in secondi (`300`–`2592000`, predefinito 7 giorni) per le sessioni scorrevoli della Live Spec Board. |
