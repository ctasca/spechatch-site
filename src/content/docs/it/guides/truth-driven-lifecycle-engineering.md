---
title: "Ingegneria del Ciclo di Vita (TDLE)"
description: "Linting statico anti-fake-green (Python, JS/TS, Go, Rust, PHP), scoping --staged/--diff e Release Truth Bundle SHA-256 (spechatch attest)."
---

**Truth-Driven Lifecycle Engineering (TDLE)** (`000114`, `HF-0020`) è l'approccio end-to-end di SpecHatch per mantenere team umani e agenti AI ancorati a una **Single Source of Truth (SSOT) verificabile e a prova di manomissione** dalla specifica iniziale fino al rilascio in produzione — in modo 100% deterministico e senza chiamate LLM.

---

## 1. Matrice di Allineamento TDLE

| Pilastro TDLE | Implementazione in SpecHatch |
| :--- | :--- |
| **1. Git-First SSOT** | `spechatch.project.yml`, `specs/constitution.md` con hash SHA-256, frontmatter Pydantic rigoroso, decisioni `DEC-*` (con alternative scartate) e `specs/ROADMAP.md` auto-generata. |
| **2. Governance Multi-Harness** | Universal Agent Compiler per 9 IDE (`spechatch agents sync` / `compile`), entrypoint canonici (`forbid_raw`, `require_confirmation`), sandbox IDE (`spechatch sandbox compile`) e server MCP nativo a 11 tool. |
| **3. Guardie Anti-Drift e Scope** | `spechatch clarify`, `spechatch inspect` e `spechatch verify --staged` / `--diff <base>` (`verify.live_spec_drift`, `verify.strict_scope`, controlli sui file governati da `DEC-*`, `tests.paths` e roadmap drift). |
| **4. Linter Poliglotta Anti-"Fake-Green"** | Opt-in `verify.lint_tests: true` / `spechatch verify --lint-tests` rileva staticamente test vuoti, asserzioni banali, skip incondizionati e test senza asserzioni su **Python, JS/TS, Go, Rust e PHP**. |
| **5. Checkpoint Umani e Attribuzione Test** | Approvazioni riservate agli umani (`approved`, `done`), revisioni post-merge (`spechatch revise`) e attribuzione JUnit XML (`spechatch test run`). |
| **6. Release Truth Bundle SHA-256** | `spechatch attest -o truth-bundle.json` genera un manifest JSON deterministico (`schema_version: 1`) con digest `bundle_sha256`; `spechatch attest --verify` rileva manomissioni e drift del repository. |

---

## 2. Linter Statico Poliglotta Anti-"Fake-Green" (`verify.lint_tests`)

### 2.1 Linguaggi Supportati (5 Ecosistemi)

- **Python (`*.py`):** analizzatore basato su `ast` della libreria standard (pytest, unittest, helper `assert*`/`verify*`/`check*`/`expect*`).
- **JavaScript / TypeScript (`*.js`, `*.jsx`, `*.ts`, `*.tsx`, `*.mjs`, `*.cjs`):** analizzatore statico per `test(...)`, `it(...)`, `expect(...)`, `assert.*`, `it.skip`.
- **Go (`*_test.go`):** `func Test*(t *testing.T)`, `t.Error*`, `t.Fatal*`, `t.Skip*`, testify `assert.*`/`require.*`.
- **Rust (`*.rs`):** `#[test]`, `#[ignore]`, `assert!`, `assert_eq!`, `assert_ne!`, `#[should_panic]`.
- **PHP (`*.php`):** PHPUnit (`test*`, `@test`, `#[Test]`, `$this->assert*`, `markTestSkipped`) e Pest (`test()`, `it()`, `expect()`).

### 2.2 Tutti e 5 i Codici di Linting

| Codice | Cosa Rileva |
| :--- | :--- |
| `fake_green_empty_test` | Corpo del test vuoto (`pass`, `...`, solo commenti o docstring) |
| `fake_green_trivial_assert` | Asserzioni tautologiche costanti (`assert True`, `assert not False`, `expect(true).toBe(true)`) |
| `fake_green_unconditional_skip` | Skip incondizionati (`@pytest.mark.skip`, `pytest.skip(...)`, `it.skip`, `t.Skip`, `#[ignore]`, `markTestSkipped`) |
| `fake_green_no_assertions` | Test senza alcuna asserzione, `pytest.raises` o helper di verifica |
| `fake_green_syntax_error` | Errore di sintassi Python nei file di test collegati |

### 2.3 Attivazione, Diff Scoping Sicuro per Team e Opt-Out Inline

```yaml
# spechatch.project.yml
verify:
  lint_tests: true
```

```bash
spechatch config set verify.lint_tests true
spechatch verify --lint-tests
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

- **Scoping sicuro per team (`HF-0020`):** con `--staged` o `--diff <base>`, il linter analizza **solo i file di test modificati** nel diff corrente, così i test legacy di altri colleghi non bloccano mai la tua PR.
- **Escape hatch inline:** aggiungi `# spechatch: allow-fake-green: <motivo>` oppure `// spechatch: allow-no-assert: <motivo>` sulla riga precedente o dentro il corpo del test per escludere intenzionalmente uno smoke test.

---

## 3. Release Truth Bundle Deterministico (`spechatch attest`)

```bash
# Genera un manifest JSON deterministico con hash SHA-256
spechatch attest \
  --lint-tests \
  --junit reports/junit.xml \
  --sarif reports/semgrep.sarif \
  -o release/truth-bundle.json

# Verifica integrità crittografica (anti-manomissione) e assenza di drift del repository
spechatch attest --verify release/truth-bundle.json
```

Il manifest (`schema_version: 1`) include `project`, `mode`, `locale`, `version`, `generated_at`, `git`, `constitution` (SHA-256), `roadmap` (SHA-256 + `has_drift`), `decisions`, `specs` (con `content_sha256`, `ac_checked`/`ac_total`, `tests_paths` e `links`), `verification`, `junit` (opzionale), `sarif` (opzionale) e il digest canonico `bundle_sha256`.

> **Skill Core Integrate:** Usa **`/spechatch-review`** per revisioni PR/diff deterministiche ancorate alle specifiche (`spechatch verify --diff <base> --lint-tests`, copertura `AC-*`, decisioni `DEC-*` e `spechatch security audit`) e **`/spechatch-release`** per eseguire il gate di rilascio TDLE completo (`verify --lint-tests`, `test run`, `security audit`, bump SemVer, `CHANGELOG.md` e `spechatch attest` + `--verify`) con checkpoint umano prima di taggare o fare push.

Consulta anche [Metodologia e Filosofia](/it/guides/methodology-and-philosophy/), [Collegamento Esterno delle Specifiche](/it/guides/external-spec-linking/) e [Riferimento completo CLI](/it/guides/cli-reference/).
