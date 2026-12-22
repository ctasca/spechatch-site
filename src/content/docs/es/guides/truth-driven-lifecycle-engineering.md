---
title: "Ingeniería Guiada por la Verdad (TDLE)"
description: "Linting estático anti-fake-green (Python, JS/TS, Go, Rust, PHP), alcance --staged/--diff y Release Truth Bundles SHA-256 (spechatch attest)."
---

**Truth-Driven Lifecycle Engineering (TDLE)** (`000114`, `HF-0020`) es el enfoque integral de SpecHatch para mantener a equipos humanos y agentes de IA anclados a una **Fuente Única de Verdad (SSOT) verificable y a prueba de manipulaciones** desde la especificación inicial hasta el lanzamiento en producción — de forma 100% determinista y sin llamadas a LLMs.

---

## 1. Matriz de Alineación TDLE

| Pilar TDLE | Implementación en SpecHatch |
| :--- | :--- |
| **1. SSOT Git-First** | `spechatch.project.yml`, `specs/constitution.md` con hash SHA-256, frontmatter Pydantic estricto, decisiones `DEC-*` (con alternativas rechazadas) y `specs/ROADMAP.md` autogenerado. |
| **2. Gobernanza Multi-Harness** | Compilador Universal de Agentes para 9 IDEs (`spechatch agents sync` / `compile`), puntos de entrada canónicos (`forbid_raw`, `require_confirmation`), sandboxes IDE (`spechatch sandbox compile`) y servidor MCP nativo de 11 herramientas. |
| **3. Guardias Anti-Drift y de Alcance** | `spechatch clarify`, `spechatch inspect` y `spechatch verify --staged` / `--diff <base>` (`verify.live_spec_drift`, `verify.strict_scope`, comprobación de archivos gobernados por `DEC-*`, `tests.paths` y drift del roadmap). |
| **4. Linter Políglota Anti-"Fake-Green"** | Opt-in `verify.lint_tests: true` / `spechatch verify --lint-tests` detecta estáticamente pruebas vacías, aserciones triviales, skips incondicionales y pruebas sin aserciones en **Python, JS/TS, Go, Rust y PHP**. |
| **5. Puntos de Control Humanos y Atribución** | Aprobaciones exclusivas humanas (`approved`, `done`), revisiones post-merge (`spechatch revise`) y atribución JUnit XML (`spechatch test run`). |
| **6. Release Truth Bundle SHA-256** | `spechatch attest -o truth-bundle.json` emite un manifiesto JSON determinista (`schema_version: 1`) con resumen `bundle_sha256`; `spechatch attest --verify` detecta manipulación y drift del repositorio. |

---

## 2. Linter Estático Políglota Anti-"Fake-Green" (`verify.lint_tests`)

### 2.1 Lenguajes Soportados (5 Ecosistemas)

- **Python (`*.py`):** analizador basado en `ast` de la biblioteca estándar (pytest, unittest, helpers `assert*`/`verify*`/`check*`/`expect*`).
- **JavaScript / TypeScript (`*.js`, `*.jsx`, `*.ts`, `*.tsx`, `*.mjs`, `*.cjs`):** analizador estático para `test(...)`, `it(...)`, `expect(...)`, `assert.*`, `it.skip`.
- **Go (`*_test.go`):** `func Test*(t *testing.T)`, `t.Error*`, `t.Fatal*`, `t.Skip*`, testify `assert.*`/`require.*`.
- **Rust (`*.rs`):** `#[test]`, `#[ignore]`, `assert!`, `assert_eq!`, `assert_ne!`, `#[should_panic]`.
- **PHP (`*.php`):** PHPUnit (`test*`, `@test`, `#[Test]`, `$this->assert*`, `markTestSkipped`) y Pest (`test()`, `it()`, `expect()`).

### 2.2 Los 5 Códigos de Linting

| Código | Qué Detecta |
| :--- | :--- |
| `fake_green_empty_test` | Cuerpo de prueba vacío (`pass`, `...`, solo comentarios o docstring) |
| `fake_green_trivial_assert` | Aserciones tautológicas constantes (`assert True`, `assert not False`, `expect(true).toBe(true)`) |
| `fake_green_unconditional_skip` | Skips incondicionales (`@pytest.mark.skip`, `pytest.skip(...)`, `it.skip`, `t.Skip`, `#[ignore]`, `markTestSkipped`) |
| `fake_green_no_assertions` | Prueba sin ninguna aserción, `pytest.raises` ni helper de verificación |
| `fake_green_syntax_error` | Error de sintaxis Python en un archivo de pruebas vinculado |

### 2.3 Activación, Alcance Seguro por Equipo y Excepción Inline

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

- **Alcance seguro por equipo (`HF-0020`):** con `--staged` o `--diff <base>`, el linter analiza **solo los archivos de prueba modificados** en el diff actual, evitando que pruebas heredadas de compañeros bloqueen tu PR.
- **Excepción explícita inline:** añade `# spechatch: allow-fake-green: <motivo>` o `// spechatch: allow-no-assert: <motivo>` en la línea anterior o dentro del cuerpo de la prueba.

---

## 3. Release Truth Bundle Determinista (`spechatch attest`)

```bash
# Genera un manifiesto JSON determinista con hash SHA-256
spechatch attest \
  --lint-tests \
  --junit reports/junit.xml \
  --sarif reports/semgrep.sarif \
  -o release/truth-bundle.json

# Verifica integridad criptográfica (detección de manipulación) y cero drift
spechatch attest --verify release/truth-bundle.json
```

El manifiesto (`schema_version: 1`) incluye `project`, `mode`, `locale`, `version`, `generated_at`, `git`, `constitution` (SHA-256), `roadmap` (SHA-256 + `has_drift`), `decisions`, `specs` (con `content_sha256`, `ac_checked`/`ac_total`, `tests_paths` y `links`), `verification`, `junit` (opcional), `sarif` (opcional) y el resumen canónico `bundle_sha256`.

> **Habilidades Core Integradas:** Usa **`/spechatch-review`** para revisiones de PR/diff deterministas basadas en especificaciones (`spechatch verify --diff <base> --lint-tests`, cobertura `AC-*`, decisiones `DEC-*` y `spechatch security audit`) y **`/spechatch-release`** para ejecutar la puerta de lanzamiento TDLE completa (`verify --lint-tests`, `test run`, `security audit`, bump SemVer, `CHANGELOG.md` y `spechatch attest` + `--verify`) con punto de control humano antes de etiquetar o subir cambios.

Consulta también [Metodología y Filosofía](/es/guides/methodology-and-philosophy/), [Enlace Externo de Especificaciones](/es/guides/external-spec-linking/) y [Referencia completa de CLI](/es/guides/cli-reference/).
