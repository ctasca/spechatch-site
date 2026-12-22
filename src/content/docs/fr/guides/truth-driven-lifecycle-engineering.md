---
title: "Ingénierie Guidée par la Vérité (TDLE)"
description: "Linting statique anti-fake-green (Python, JS/TS, Go, Rust, PHP), portée --staged/--diff et Release Truth Bundles SHA-256 (spechatch attest)."
---

**Truth-Driven Lifecycle Engineering (TDLE)** (`000114`, `HF-0020`) est l'approche complète de SpecHatch pour garder les équipes humaines et les agents IA ancrés sur une **Source Unique de Vérité (SSOT) vérifiable et infalsifiable** de la spécification initiale jusqu'à la mise en production — de manière 100 % déterministe et sans appel LLM.

---

## 1. Matrice d'Alignement TDLE

| Pilier TDLE | Implémentation dans SpecHatch |
| :--- | :--- |
| **1. SSOT Git-First** | `spechatch.project.yml`, `specs/constitution.md` hachée en SHA-256, frontmatter Pydantic strict, décisions `DEC-*` (avec alternatives rejetées) et `specs/ROADMAP.md` auto-générée. |
| **2. Gouvernance Multi-Harness** | Compilateur Universel d'Agents pour 9 IDE (`spechatch agents sync` / `compile`), points d'entrée canoniques (`forbid_raw`, `require_confirmation`), sandboxes IDE (`spechatch sandbox compile`) et serveur MCP natif à 11 outils. |
| **3. Gardes Anti-Drift et de Portée** | `spechatch clarify`, `spechatch inspect` et `spechatch verify --staged` / `--diff <base>` (`verify.live_spec_drift`, `verify.strict_scope`, vérification des fichiers régis par `DEC-*`, `tests.paths` et drift de la roadmap). |
| **4. Linter Polyglotte Anti-"Fake-Green"** | Opt-in `verify.lint_tests: true` / `spechatch verify --lint-tests` détecte statiquement les tests vides, assertions triviales, skips inconditionnels et tests sans assertion en **Python, JS/TS, Go, Rust et PHP**. |
| **5. Points de Contrôle Humains & Attribution** | Approbations réservées aux humains (`approved`, `done`), révisions post-merge (`spechatch revise`) et attribution JUnit XML (`spechatch test run`). |
| **6. Release Truth Bundle SHA-256** | `spechatch attest -o truth-bundle.json` produit un manifeste JSON déterministe (`schema_version: 1`) signé par `bundle_sha256` ; `spechatch attest --verify` détecte falsifications et dérives du dépôt. |

---

## 2. Linter Statique Polyglotte Anti-"Fake-Green" (`verify.lint_tests`)

### 2.1 Langages Supportés (5 Écosystèmes)

- **Python (`*.py`) :** analyseur `ast` de la bibliothèque standard (pytest, unittest, helpers `assert*`/`verify*`/`check*`/`expect*`).
- **JavaScript / TypeScript (`*.js`, `*.jsx`, `*.ts`, `*.tsx`, `*.mjs`, `*.cjs`) :** analyseur statique pour `test(...)`, `it(...)`, `expect(...)`, `assert.*`, `it.skip`.
- **Go (`*_test.go`) :** `func Test*(t *testing.T)`, `t.Error*`, `t.Fatal*`, `t.Skip*`, testify `assert.*`/`require.*`.
- **Rust (`*.rs`) :** `#[test]`, `#[ignore]`, `assert!`, `assert_eq!`, `assert_ne!`, `#[should_panic]`.
- **PHP (`*.php`) :** PHPUnit (`test*`, `@test`, `#[Test]`, `$this->assert*`, `markTestSkipped`) et Pest (`test()`, `it()`, `expect()`).

### 2.2 Les 5 Codes de Linting

| Code | Ce qu'il Détecte |
| :--- | :--- |
| `fake_green_empty_test` | Corps de test vide (`pass`, `...`, commentaires ou docstring uniquement) |
| `fake_green_trivial_assert` | Assertions tautologiques constantes (`assert True`, `assert not False`, `expect(true).toBe(true)`) |
| `fake_green_unconditional_skip` | Skips inconditionnels (`@pytest.mark.skip`, `pytest.skip(...)`, `it.skip`, `t.Skip`, `#[ignore]`, `markTestSkipped`) |
| `fake_green_no_assertions` | Test sans aucune assertion, `pytest.raises` ni helper de vérification |
| `fake_green_syntax_error` | Erreur de syntaxe Python dans un fichier de test lié |

### 2.3 Activation, Portée Sécurisée en Équipe et Exception Inline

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

- **Portée sécurisée en équipe (`HF-0020`) :** avec `--staged` ou `--diff <base>`, le linter analyse **uniquement les fichiers de test modifiés** dans le diff courant afin que des tests anciens ne bloquent jamais une PR sans rapport.
- **Exception explicite inline :** ajoutez `# spechatch: allow-fake-green: <raison>` ou `// spechatch: allow-no-assert: <raison>` sur la ligne précédente ou dans le corps du test.

---

## 3. Release Truth Bundle Déterministe (`spechatch attest`)

```bash
# Génère un manifeste JSON déterministe avec empreinte SHA-256
spechatch attest \
  --lint-tests \
  --junit reports/junit.xml \
  --sarif reports/semgrep.sarif \
  -o release/truth-bundle.json

# Vérifie l'intégrité cryptographique (détection de falsification) et l'absence de dérive
spechatch attest --verify release/truth-bundle.json
```

Le manifeste (`schema_version: 1`) regroupe `project`, `mode`, `locale`, `version`, `generated_at`, `git`, `constitution` (SHA-256), `roadmap` (SHA-256 + `has_drift`), `decisions`, `specs` (avec `content_sha256`, `ac_checked`/`ac_total`, `tests_paths` et `links`), `verification`, `junit` (optionnel), `sarif` (optionnel) et l'empreinte canonique `bundle_sha256`.

> **Skills Core Intégrées :** Utilisez **`/spechatch-review`** pour des revues de PR/diff déterministes ancrées sur les specs (`spechatch verify --diff <base> --lint-tests`, couverture `AC-*`, décisions `DEC-*` et `spechatch security audit`) et **`/spechatch-release`** pour exécuter le contrôle complet de release TDLE (`verify --lint-tests`, `test run`, `security audit`, bump SemVer, `CHANGELOG.md` et `spechatch attest` + `--verify`) avec validation humaine avant tout tag ou push.

Voir aussi [Méthodologie et Philosophie](/fr/guides/methodology-and-philosophy/), [Liaison Externe des Spécifications](/fr/guides/external-spec-linking/) et [Référence complète de la CLI](/fr/guides/cli-reference/).
