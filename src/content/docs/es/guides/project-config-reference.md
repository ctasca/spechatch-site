---
title: "Referencia de spechatch.project.yml"
description: "Referencia de spechatch.project.yml: rutas, contadores, runners multilenguaje (Python, JS, React, PHP, Rust), hooks, agentes, comandos y seguridad."
---
`spechatch.project.yml` es la única fuente de verdad para la estructura de Desarrollo Guiado por Especificaciones (SDD) de un repositorio, los contadores monotónicos de IDs, los ejecutores de pruebas, los estados del ciclo de vida, los hooks, los paquetes de agentes de IA, los puntos de entrada de comandos canónicos y los escáneres de seguridad de Capa 2.


---

## Cómo localiza `spechatch` el archivo de configuración

De forma predeterminada, `spechatch` lee `spechatch.project.yml` en el directorio de trabajo actual. Puedes sobrescribir su ruta de dos formas (mayor prioridad primero):

1. Flag de la CLI: `spechatch --config path/to/spechatch.project.yml <command>`
2. Variable de entorno: `SPECHATCH_CONFIG=path/to/spechatch.project.yml`

Genera un archivo inicial con `spechatch init` o rellénalo automáticamente a partir del stack detectado en tu repositorio con `spechatch init --scan --auto-packs`.

---

## Tabla de contenidos

- [Metadatos principales](#1-metadatos-principales)
- [`paths` — Ubicaciones de directorios y archivos](#2-paths--ubicaciones-de-directorios-y-archivos)
- [`artifacts` — Distribución de archivos por tipo](#3-artifacts--distribución-de-archivos-por-tipo)
- [`counters` — Secuencias monotónicas de IDs de especificaciones](#4-counters--secuencias-monotónicas-de-ids-de-especificaciones)
- [`tests` — Requisitos de pruebas y ejecutores multilenguaje](#5-tests--requisitos-de-pruebas-y-ejecutores-multilenguaje)
  - [Recetas por lenguaje (Python, JavaScript, React, PHP, Rust)](#recetas-por-lenguaje-para-testsrunners)
  - [Configuración de múltiples `tests.runners` (políglota / monorepo)](#configuración-de-múltiples-testsrunners-políglota--monorepo)
- [`statuses` — Ciclo de vida de especificaciones y puertas humanas](#6-statuses--ciclo-de-vida-de-especificaciones-y-puertas-humanas)
- [`hooks` — Comandos de automatización del ciclo de vida](#7-hooks--comandos-de-automatización-del-ciclo-de-vida)
- [`agents` — Habilidades y paquetes de reglas multi-IDE](#8-agents--habilidades-y-paquetes-de-reglas-multi-ide)
- [`commands` — Puntos de entrada de comandos canónicos](#9-commands--puntos-de-entrada-de-comandos-canónicos)
- [`security` — Escáneres externos de seguridad de Capa 2](#10-security--escáneres-externos-de-seguridad-de-capa-2)
- [Ejemplo completo anotado](#11-ejemplo-completo-anotado)

---

## 1. Metadatos principales

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `schema_version` | `1` (entero literal) | `1` | Versión de esquema de `spechatch.project.yml`. Debe ser `1`. |
| `project` | `str` (longitud mínima 1) | *(obligatorio)* | Slug del proyecto usado en roadmaps, constituciones, URLs del Incubator y prefijos de secretos derivados. |
| `secret_prefix` | `str \| null` | Derivado automáticamente de `project` | Prefijo en mayúsculas para variables de entorno (`^[A-Z][A-Z0-9_]*$`) usado por `spechatch secret` para aislar credenciales por proyecto (p. ej., `SPECHATCH_MYAPP_API_KEY`). |
| `locale` | `str` | `"en-US"` | Configuración regional BCP 47 predeterminada para plantillas de especificaciones, constitución y `ROADMAP.md` (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). Se puede sobrescribir con `--lang` o `SPECHATCH_LOCALE`. |
| `mode` | `"advisory" \| "strict"` | `"strict"` | Modo de aplicación de gobernanza. En modo `strict`, `spechatch verify` falla (código de salida `1`) ante derivas, enlaces de pruebas faltantes o marcadores `[NEEDS CLARIFICATION]` sin resolver en especificaciones `clarified`. En modo `advisory`, los hallazgos se muestran como advertencias. |

```yaml
schema_version: 1
project: acme-platform
secret_prefix: ACME_PLATFORM
locale: en-US
mode: strict
```

---

## 2. `paths` — Ubicaciones de directorios y archivos

Controla dónde lee y escribe `spechatch` las especificaciones, la constitución, el roadmap y las sobrescrituras de plantillas personalizadas.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `paths.specs_dir` | `str` | `"specs"` | Directorio raíz donde viven todas las especificaciones. |
| `paths.decisions_dir` | `str \| null` | `"specs/decisions"` | Directorio donde viven los documentos standalone de decisiones arquitectónicas (`DEC-0001-<slug>.md`; por defecto `<paths.specs_dir>/decisions`). |
| `paths.lessons_dir` | `str \| null` | `"specs/lessons"` | Directorio donde viven las lecciones aprendidas retrospectivas standalone (`LL-0001-<slug>.md`; por defecto `<paths.specs_dir>/lessons`). |
| `paths.constitution_file` | `str` | `"specs/constitution.md"` | Ruta a la constitución del proyecto generada por `spechatch constitute` y expuesta mediante `spechatch://constitution`. |
| `paths.roadmap_file` | `str` | `"specs/ROADMAP.md"` | Ruta al roadmap determinista escrito por `spechatch roadmap sync`. |
| `paths.changelog_file` | `str` | `"CHANGELOG.md"` | Ruta al archivo Keep a Changelog escrito por `spechatch changelog` y la sincronización automática opcional (`changelog.auto_sync`). |
| `paths.templates_dir` | `str` | `".spechatch/templates"` | Directorio opcional de sobrescrituras de plantillas Markdown personalizadas (consultado antes que las plantillas localizadas integradas tanto por `spechatch new` como por `spechatch inspect`). |
| `paths.kinds` | `dict[str, str]` | Ver abajo | Asigna cada `kind` de especificación a su subcarpeta relativa a `paths.specs_dir` (`"."` coloca las especificaciones directamente bajo `specs_dir`). |

Valor predeterminado de `paths.kinds`:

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

## 3. `artifacts` — Distribución de archivos por tipo

Define si cada `kind` de especificación se crea como un **directorio multiarchivo** o como un **único archivo Markdown**.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `artifacts.<kind>` | `list[str]` | Ver abajo | Lista de nombres de archivo a generar dentro de `<specs_dir>/<kind_dir>/<id>-<slug>/` (p. ej., `["specification.md", "plan.md", "tasks.md"]`), o `["single"]` para crear un único archivo `<id>-<slug>.md`. También validado por `spechatch inspect`. |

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

## 4. `counters` — Secuencias monotónicas de IDs de especificaciones

Controla cómo `spechatch new` (y `spechatch promote`) formatea e incrementa los IDs de especificaciones en local y en el Incubator.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `counters.<name>.counter` | `str \| null` | `null` | Referencia opcional a otra clave de contador (p. ej., `spec` apunta a `global` para que las especificaciones compartan la secuencia `000001`). Debe referenciar una clave existente en `counters`. |
| `counters.<name>.prefix` | `str \| null` | `""` / `"E-"` / `"BUG-"` / etc. | Prefijo de cadena antepuesto al número formateado (p. ej., `BUG-`, `HF-`, `E-`). |
| `counters.<name>.start` | `int \| null` (`>= 0`) | `1` | Valor entero inicial para el primer ID asignado. |
| `counters.<name>.pad` | `int \| null` (`>= 1`) | `6` (`global`) / `4` (otros) | Ancho de relleno con ceros (p. ej., `pad: 4` con `prefix: "BUG-"` produce `BUG-0001`). |
| `counters.<name>.step` | `int \| null` (`>= 1`) | `1` | Paso de incremento entre IDs consecutivos. |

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

## 5. `tests` — Requisitos de pruebas y ejecutores multilenguaje

Rige qué tipos de especificaciones requieren enlaces a pruebas automatizadas y cómo `spechatch test` ejecuta tus suites de pruebas para producir JUnit XML destinado a la atribución de salud por especificación.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `tests.required` | `list[str]` | `["epic", "spec", "bugfix", "hotfix", "code-review"]` | Tipos de especificación que deben declarar `tests.files` (y pasar las pruebas antes de pasar a `done` en modo `strict`). |
| `tests.optional` | `list[str]` | `["brainstorm", "nice-to-have"]` | Tipos de especificación donde las pruebas vinculadas son opcionales. |
| `tests.runners` | `dict[str, TestRunnerConfig]` | `{}` | Entradas de ejecutores de pruebas con nombre ejecutadas por `spechatch test` y `spechatch_test_run`. |
| `tests.runners.<name>.command` | `str` | *(obligatorio por ejecutor)* | Comando de shell para ejecutar el ejecutor. Soporta dos marcadores de plantilla: `{report}` (rellenado automáticamente con una ruta temporal de archivo JUnit XML entrecomillada de forma segura para el SO) y `{targets}` (expandido al apuntar a archivos de prueba específicos). |

### Cómo funciona `tests.runners` en tiempo de ejecución

Cuando ejecutas `spechatch test` (o la herramienta MCP `spechatch_test_run`):

1. `spechatch` crea un directorio temporal y asigna a cada ejecutor configurado una ruta dedicada de archivo JUnit XML (`<tmpdir>/<runner_name>.xml`) sustituida en `{report}`.
2. Ejecuta cada ejecutor configurado (o solo uno cuando pasas `--runner <name>`).
3. Analiza todos los informes JUnit XML generados, combina los casos de prueba y atribuye los recuentos de aprobados/fallidos a cada especificación que declare rutas coincidentes bajo `tests.files` (o `tests.<runner_name>`) en su frontmatter YAML.
4. Cuando `--remote` o `SPECHATCH_INCUBATOR_AUTO_SYNC=true` está activo, ingiere el estado de salud atribuido de cada especificación (`healthy` / `regressed`) en el Incubator.

### Recetas por lenguaje para `tests.runners`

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
    # Vitest (reportero JUnit integrado — cero paquetes extra)
    vitest:
      command: "npx vitest run {targets} --reporter=junit --outputFile={report}"

    # O Jest (requiere jest-junit: npm i -D jest-junit)
    jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest {targets} --reporters=default --reporters=jest-junit"
```

#### React (Vitest + React Testing Library, o Jest + React Testing Library)
```yaml
tests:
  runners:
    # Vite + React + Testing Library (recomendado)
    react-vitest:
      command: "pnpm --filter web exec vitest run {targets} --reporter=junit --outputFile={report}"

    # O Create React App / Next.js + Jest + jest-junit
    react-jest:
      command: "JEST_JUNIT_OUTPUT_FILE={report} npx jest --config apps/web/jest.config.ts {targets} --reporters=jest-junit"
```

#### PHP (`PHPUnit` o `Pest`)
```yaml
tests:
  runners:
    # PHPUnit (flag --log-junit integrado)
    phpunit:
      command: "vendor/bin/phpunit {targets} --log-junit {report}"

    # O Pest PHP (flag --log-junit integrado)
    pest:
      command: "vendor/bin/pest {targets} --log-junit={report}"
```

#### Rust (`cargo-nextest` o `cargo2junit`)
```yaml
tests:
  runners:
    # cargo-nextest (recomendado — JUnit XML nativo vía .config/nextest.toml o --profile ci)
    # Combínalo con un perfil o copia el archivo JUnit a {report}:
    rust:
      command: "cargo nextest run --profile ci && cp target/nextest/ci/junit.xml {report}"

    # O cargo test estándar canalizado mediante cargo2junit:
    cargo-junit:
      command: "cargo test -- -Z unstable-options --format json | cargo2junit > {report}"
```

### Configuración de múltiples `tests.runners` (políglota / monorepo)

Puedes declarar tantos ejecutores como necesite tu repositorio bajo `tests.runners`. `spechatch test` ejecuta **todos ellos** y combina sus resultados JUnit XML en un único informe unificado de salud de especificaciones, o puedes aislar una sola suite con `--runner <name>`:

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
# Ejecuta LAS 4 suites y atribuye los resultados a todas las especificaciones
spechatch test

# Ejecuta solo la suite de pruebas de React
spechatch test --runner web-react

# Ejecuta solo la suite de PHP y envía los resultados al Incubator
spechatch test --runner billing-php --remote
```

En el frontmatter YAML de cada especificación, lista los archivos de prueba que le pertenecen: `spechatch` los empareja independientemente del ejecutor que los haya corrido:

```yaml
tests:
  required: true
  files:
    - services/api/tests/test_checkout.py
    - apps/web/src/components/CheckoutForm.test.tsx
```

---

## 6. `statuses` — Ciclo de vida de especificaciones y puertas humanas

Define los estados válidos, sus categorías, los indicadores de exigencia, las transiciones permitidas y las sobrescrituras por tipo.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `statuses.default` | `str` | `"draft"` | Estado inicial asignado por `spechatch new`. Debe existir en `statuses.definitions`. |
| `statuses.definitions` | `dict[str, StatusDefinition]` | 9 estados integrados | Mapa de nombre de estado → objeto de reglas (ver abajo). |
| `statuses.definitions.<name>.category` | `"open" \| "active" \| "complete" \| "closed"` | *(obligatorio)* | Cubo del ciclo de vida usado por `spechatch context`, `spechatch roadmap` y `spechatch inspect --active-only` (`complete` y `closed` se tratan como terminales). |
| `statuses.definitions.<name>.requires_test` | `bool` | `false` (`true` en `done`) | Exige archivos de prueba vinculados y estado de pruebas aprobado antes de alcanzar este estado. |
| `statuses.definitions.<name>.requires_no_ambiguity` | `bool` | `false` (`true` en `clarified`) | Rechaza marcadores `[NEEDS CLARIFICATION]` sin resolver en `spechatch verify` y `spechatch clarify`. |
| `statuses.definitions.<name>.requires_human_approval` | `bool` | `false` (`true` en `approved`, `done`) | Impone aprobación exclusiva de humanos (`spechatch approve`) cuando el RBAC del Incubator está habilitado. |
| `statuses.transitions` | `dict[str, list[str]]` | `{}` | Lista blanca opcional explícita de máquina de estados (`from_status: [allowed_next_statuses...]`). Vacío `{}` permite cualquier transición definida. |
| `statuses.by_kind` | `dict[str, list[str]]` | `{}` | Subconjunto opcional de estados permitidos por tipo de especificación. Cada estado listado debe existir en `statuses.definitions`. |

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

## 7. `hooks` — Comandos de automatización del ciclo de vida

Comandos de shell ejecutados automáticamente antes o después de que `spechatch new` genere una especificación (se pueden omitir con `--no-hooks`).

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `hooks.before-spec` | `list[HookCommand]` | `[]` | Comandos ejecutados **antes** de crear una nueva especificación. Una salida distinta de cero aborta la creación. |
| `hooks.after-spec` | `list[HookCommand]` | `[]` | Comandos ejecutados **después** de crear una nueva especificación. |
| `hooks.<event>[].command` | `str` | *(obligatorio)* | Comando de shell a ejecutar (recibe variables de entorno de contexto de la especificación como `SPECHATCH_SPEC_ID`, `SPECHATCH_SPEC_KIND`). |
| `hooks.<event>[].kinds` | `list[str] \| null` | `null` (todos los tipos) | Filtro opcional que restringe el hook a tipos de especificación específicos (p. ej., `["spec", "epic"]`). |

```yaml
hooks:
  before-spec:
    - command: "git diff --quiet"
      kinds: [spec, epic]
  after-spec:
    - command: "spechatch roadmap sync"
```

---

## 8. `agents` — Habilidades y paquetes de reglas multi-IDE

Controla qué asistentes de programación de IA reciben habilidades y reglas sincronizadas al ejecutar `spechatch agents sync` (o `spechatch rules sync` / `spechatch skills sync`).

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `agents.targets` | `list[str]` | `["antigravity", "cursor"]` | Destinos de IDE habilitados: `antigravity`, `cursor`, `claude`, `codex`, `copilot`. |
| `agents.skills` | `list[str]` | `["spechatch-driven-development", "spechatch-context", "spechatch-sync-cursor"]` | Nombres de paquetes de habilidades integrados o personalizados para instalar en las carpetas de habilidades de destino. |
| `agents.rule_packs` | `list[str]` | `["spechatch-core"]` | Nombres de paquetes de reglas integrados o personalizados para instalar en las carpetas de reglas de destino. |
| `agents.pack_dirs` | `list[str]` | `[".spechatch/packs"]` | Directorios locales o compartidos donde se buscan habilidades y paquetes de reglas personalizados/de equipo de Nivel 3. |
| `agents.marketplaces` | `list[str]` | `[]` | Repositorios públicos de GitHub (`"owner/repo"`, `"owner/repo@ref"`) o URLs de índices JSON abiertos de marketplaces consultados por `spechatch agents market search`. |
| `agents.compiler` | `AgentCompilerConfig` | *(ver abajo)* | Ajustes opcionales del Compilador universal de reglas y habilidades de agentes (`E-0003`). |
| `agents.compiler.enabled` | `bool` | `false` | Habilita explícitamente el Compilador universal de agentes en `spechatch agents sync`. Cuando es `false`, el comportamiento heredado de sincronización de paquetes permanece 100% intacto. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Directorio canónico que contiene reglas independientes del proyecto (`<source_dir>/rules/*.md`) y habilidades (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | Cuando es `true`, los directorios de destino de IDE compilados están pensados para ignorarse en git y compilarse localmente por cada desarrollador. |
| `agents.compiler.security_gate` | `bool` | `true` | Ejecuta comprobaciones de seguridad de Capa 1 (secretos, Unicode oculto, patrones de inyección de prompts) sobre reglas y habilidades canónicas antes de emitir archivos de destino. |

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

## 9. `commands` — Puntos de entrada de comandos canónicos

Declara los ejecutores de tareas canónicos de tu repositorio (`Makefile`, `justfile`, scripts de `package.json`, etc.) para que `spechatch constitute` y `spechatch agents sync` generen salvaguardas indicando a los agentes de IA que ejecuten objetivos canónicos en lugar de herramientas subyacentes directas.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `commands.strict` | `bool` | `false` | Cuando es `true`, las reglas de agente generadas prohíben estrictamente invocar herramientas directas listadas en `forbid_raw`. |
| `commands.entrypoints` | `list[CommandEntrypointConfig]` | `[]` | Lista de puntos de entrada de comandos declarados. |
| `commands.entrypoints[].name` | `str` | *(obligatorio)* | Identificador del punto de entrada (p. ej., `make`, `just`, `npm`). |
| `commands.entrypoints[].file` | `str` | *(obligatorio)* | Ruta al manifiesto del punto de entrada (p. ej., `Makefile`, `justfile`). |
| `commands.entrypoints[].invoke` | `str` | *(obligatorio)* | Prefijo de comando usado para invocar objetivos (p. ej., `make`, `just`, `pnpm run`). |
| `commands.entrypoints[].forbid_raw` | `list[str]` | `[]` | Binarios CLI directos que los agentes no deben invocar directamente (p. ej., `["pytest", "ruff", "mypy"]`). |
| `commands.entrypoints[].targets` | `dict[str, CommandTargetConfig]` | `{}` | Mapa de nombre de objetivo → metadatos. |
| `commands.entrypoints[].targets.<t>.description` | `str` | `""` | Resumen legible por humanos de lo que hace el objetivo. |
| `commands.entrypoints[].targets.<t>.require_confirmation` | `bool` | `false` | Indica a los agentes de IA que pidan confirmación humana antes de ejecutar este objetivo (p. ej., `make check` o `make deploy`). |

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

## 10. `security` — Escáneres externos de seguridad de Capa 2

Configura escáneres de seguridad externos específicos del proyecto orquestados por `spechatch security scan` (y la herramienta MCP `spechatch_security(mode="scan")`), con exportación unificada a JSON y SARIF 2.1.0.

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `security.fail_on` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Umbral mínimo de severidad predeterminado que hace que `spechatch security scan` salga con `1` (sobrescribible con `--fail-on`). |
| `security.scanners` | `dict[str, SecurityScannerConfig]` | `{}` | Definiciones con nombre de escáneres de seguridad externos. |
| `security.scanners.<name>.command` | `str` (longitud mínima 1) | *(obligatorio)* | Comando de shell ejecutado desde la raíz del repositorio. |
| `security.scanners.<name>.format` | `"ruff-json" \| "pip-audit-json" \| "npm-audit-json" \| "bandit-json" \| "sarif" \| "exit-code"` | `"exit-code"` | Analizador de salida usado para normalizar hallazgos en elementos `SecurityFinding`. Usa `"exit-code"` para cualquier CLI personalizada (`gitleaks`, `trivy`, `cargo-audit`, etc.). |
| `security.scanners.<name>.severity` | `"critical" \| "high" \| "medium" \| "low"` | `"high"` | Severidad de respaldo asignada a fallos `exit-code` o hallazgos sin un campo explícito de severidad. |
| `security.scanners.<name>.timeout_seconds` | `int` (`>= 1`) | `300` | Tiempo límite de ejecución por escáner en segundos. |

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

## 11. `sandbox` — Política Canónica de Sandbox para IDEs

Define una política de sandbox opcional y sin tokens compilada por `spechatch sandbox compile` en archivos nativos de sandbox e ignore para `claude-code`, `cursor`, `codex`, `jetbrains` y `vscode`.

| Clave | Tipo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `sandbox.enabled` | `bool` | `false` | Interruptor opcional para `spechatch sandbox compile`. |
| `sandbox.fail_if_unavailable` | `bool` | `true` | Exige fallo estricto si las primitivas sandbox del SO no están disponibles (usado por Claude Code). |
| `sandbox.writable_paths` | `list[str]` | `["."]` | Rutas con permiso de escritura dentro de la sandbox. |
| `sandbox.deny_read` | `list[str]` | `["~/.config/spechatch/.env", ".spechatch/.env", ".env", ".env.*", "~/.ssh", "~/.aws"]` | Rutas/globs bloqueados para lectura (compilados en `.claude/settings.json` y `.aiignore`). |
| `sandbox.deny_write` | `list[str]` | `[]` | Rutas/globs explícitamente bloqueados para escritura. |
| `sandbox.network.mode` | `"none" \| "allowlist" \| "full"` | `"none"` | Política de red saliente para comandos de shell en sandbox. |
| `sandbox.network.allowed_domains` | `list[str]` | `[]` | Dominios permitidos cuando `sandbox.network.mode` es `"allowlist"`. |
| `sandbox.deny_env_vars` | `list[str]` | `[]` | Variables de entorno sensibles ocultadas en shells sandbox. |
| `sandbox.allowed_executables` | `list[str]` | `[]` | Comandos preaprobados para listas permitidas de terminal (VS Code y lista `--global` de Junie). |
| `sandbox.targets` | `list[str]` | `[]` | Destinos IDE habilitados: `claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`. |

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

## 11b. `changelog` — Sincronización automática opcional de `CHANGELOG.md`

Controla si `spechatch roadmap sync` y `spechatch version bump` (además de las herramientas MCP `spechatch_roadmap_sync` y `spechatch_version`) regeneran automáticamente `paths.changelog_file` y si `spechatch verify` protege frente a la deriva del changelog (`changelog_drift`).

| Clave | Tipo | Predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `changelog.auto_sync` | `bool` | `false` | Cuando es `true`, `roadmap sync` y `version bump` regeneran `paths.changelog_file` (sobrescribible en cada invocación con `--changelog` / `--no-changelog`) y `spechatch verify` marca los changelogs desactualizados (`changelog_drift`). |

```yaml
changelog:
  auto_sync: true
```

---

## 12. Ejemplo completo anotado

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
  live_spec_drift: false   # comprobaciones opt-in living_spec_drift y spec_scope_creep (predeterminado: false)
  strict_scope: false      # eleva las advertencias spec_scope_creep a errores (predeterminado: false)
  lint_tests: false        # linting estático políglota anti-fake-green en pruebas (Python, JS/TS, Go, Rust, PHP)
  invalidation_depth: direct  # profundidad de invalidación upstream depends_on: 'direct' (por defecto) o 'transitive'
  block_stale_done: false  # bloquea pasar specs stale a 'done' hasta ejecutar `spechatch revalidate` (por defecto: false)
  max_attempts: 5          # máximo de intentos del bucle de reparación antes de verdict='exhausted' (por defecto: 5)
  stall_threshold: 2       # intentos estancados consecutivos antes de verdict='blocked' / needs_human (por defecto: 2)
  coverage: "off"          # detector de cobertura de código huérfano/sin spec: 'off' (por defecto), 'warn' o 'strict'
  coverage_ignore:         # globs políglotas excluidos de la comprobación de cobertura huérfana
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

## Variables de entorno (`SPECHATCH_*`)

Toda la configuración en tiempo de ejecución se carga mediante `SpechatchSettings` (`pydantic-settings` en `src/spechatch/settings.py`) con precedencia estricta por capas:

1. **Variables de entorno del proceso** (máxima prioridad — CI/CD, Docker)
2. **`.spechatch/.env` local del repositorio** (`spechatch secret ... --local`, ignorado automáticamente por Git)
3. **`.env` en la raíz del repositorio**
4. **`~/.config/spechatch/.env` global de usuario** (predeterminado para `spechatch secret ...`)

Dentro de cada capa, `SPECHATCH_<SECRET_PREFIX>_<KEY>` con prefijo de proyecto sobrescribe `SPECHATCH_<KEY>` compartido. Al ejecutarse dentro de un directorio de proyecto, `load_settings()` detecta automáticamente `secret_prefix` desde `spechatch.project.yml`.

Consulta [.env.example](https://github.com/ctasca/spechatch/blob/main/.env.example) para una plantilla lista para copiar.

| Variable | Predeterminado | Descripción |
| :--- | :--- | :--- |
| `SPECHATCH_URL` | `http://127.0.0.1:8787` | URL base del servidor Incubator utilizada por los comandos CLI. |
| `SPECHATCH_TIMEOUT` | `30.0` | Tiempo de espera HTTP en segundos para llamadas al Incubator (auméntalo para arranques en frío de BD en la nube o ingestas grandes de pruebas; sobrescrito por `--timeout`). |
| `SPECHATCH_CONFIG` | `spechatch.project.yml` | Ruta predeterminada del archivo de configuración del proyecto. |
| `SPECHATCH_LOCALE` | *(sin definir; usa `locale` del proyecto / `en-US`)* | Sobrescritura de configuración regional BCP 47 para plantillas y roadmap generados (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`). |
| `SPECHATCH_AUTHOR` | *(sin definir)* | Identificador de autor predeterminado rellenado automáticamente en `authors:` del frontmatter por `spechatch new` y `spechatch_new_spec` (sobrescrito por `--author`). |
| `SPECHATCH_AGENT_TARGETS` | *(sin definir)* | Lista personal separada por comas de destinos IDE (p. ej. `cursor,claude,windsurf`) usada por `spechatch agents sync` cuando `agents.compiler.gitignore_targets: true` (sobrescrito por `--targets`). |
| `SPECHATCH_INCUBATOR_AUTO_SYNC` | `false` | Establece `true` para que tanto los comandos CLI (`new`, `promote`, `roadmap sync`, `step`, `test run`/`ingest`, `version`; pasa `--local` para excluir) como las herramientas MCP se sincronicen automáticamente con el Incubator (advierte y continúa localmente si no es accesible). |
| `SPECHATCH_MCP_PROFILE` | `full` | Perfil de exposición de herramientas MCP para `spechatch mcp`: `full` (predeterminado, las 11 herramientas) o `core` (5 herramientas esenciales del ciclo de vida para reducir el tamaño de esquemas en el prompt; sobrescrito por `--profile`). |
| `SPECHATCH_NO_SPINNER` | `false` | Establece `true` para deshabilitar los spinners interactivos de la CLI en `stderr` (también se deshabilitan automáticamente en CI, pipes y flujos no TTY). |
| `SPECHATCH_NO_UPDATE_CHECK` | `false` | Establece `true` para deshabilitar las comprobaciones de versión en PyPI en `spechatch doctor`, `spechatch status` y `spechatch_context`. |
| `SPECHATCH_API_KEY` | *(sin definir)* | Clave API Bearer (`shk_...`) para autenticarse contra el Incubator. |
| `SPECHATCH_API_TOKEN` | *(sin definir)* | Alias heredado para `SPECHATCH_API_KEY`. |
| `SPECHATCH_DATABASE_URL` | `sqlite:///spechatch.db` | PostgreSQL/Neon (`postgres://`/`postgresql://` → `postgresql+psycopg://`), MySQL/MariaDB (`mysql://`/`mariadb://` → `mysql+pymysql://`, requiere extra `[mysql]`), o respaldo local SQLite. |
| `SPECHATCH_TABLE_PREFIX` | `spechatch_` | Prefijo de nombre de tabla aplicado a todas las tablas SQLModel y a la tabla `alembic_version` de Alembic para un aislamiento seguro en bases de datos compartidas. |
| `SPECHATCH_AUTH_ENABLED` | `true` | Exige claves API Bearer, RBAC por proyecto y aprobaciones de puntos de control solo `human` (predeterminado `true`); establece `false` o pasa `--allow-insecure-open-mode` para modo abierto local individual. |
| `SPECHATCH_ADMIN_USERNAME` | *(sin definir)* | Nombre de usuario del superusuario inicial creado al arrancar el servidor. |
| `SPECHATCH_ADMIN_PASSWORD` | *(sin definir)* | Contraseña del superusuario inicial (hasheada con Argon2id al arrancar). |
| `SPECHATCH_BOOTSTRAP_API_KEY` | *(sin definir)* | Clave API inicial determinista opcional `shk_...` para el superusuario creado al arrancar. |
| `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` | `3` | Agrupa `> N` webhooks `spec.regressed` / `spec.recovered` de una sola ingesta JUnit en una única tarjeta resumen (`0` deshabilita la agrupación). |
| `SPECHATCH_BOARD_SESSION_TTL_SECONDS` | `28800` | TTL predeterminado de la cookie de sesión del Live Spec Board en segundos (`300`–`86400`, predeterminado 8h) cuando no se especifica `--ttl`. |
| `SPECHATCH_BOARD_SESSION_SLIDING` | `true` | Habilita la renovación deslizante (sliding) con limitación cuando el TTL restante del Live Spec Board cae por debajo del 50%. |
| `SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS` | `604800` | Duración máxima absoluta en segundos (`300`–`2592000`, predeterminado 7 días) para sesiones deslizantes del Live Spec Board. |
