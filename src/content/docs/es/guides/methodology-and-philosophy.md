---
title: "Metodología y filosofía"
description: "Por qué el Desarrollo Guiado por Especificaciones (specdriven.ai + TDD + BDD) mantiene sincronizados a humanos y agentes de programación de IA."
---
`spechatch` no es solo una CLI ni una base de datos: es un flujo de trabajo de ingeniería con criterio propio basado en la metodología de Desarrollo Guiado por Especificaciones (SDD) definida en **[specdriven.ai](https://specdriven.ai/)**, combinada con **Desarrollo Guiado por Pruebas (TDD)** y **Desarrollo Guiado por Comportamiento (BDD)** para equipos modernos de humanos y agentes de IA.

> **Guías paso a paso:** [Primeros pasos](/es/guides/getting-started/) · [Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/) · [Configuración del servidor Incubator](/es/guides/incubator-setup/) · [Webhooks y notificaciones](/es/guides/webhooks-and-notifications/) · [Referencia de la CLI](/es/guides/cli-reference/)

---

## 1. Por qué SDD — Resolviendo la sincronización de equipos y agentes

Los asistentes de programación de IA han hecho que generar código sea 10 veces más rápido, pero también han hecho que introducir **derivas, desalineaciones y suposiciones implícitas** sea 10 veces más fácil.

Cuando un equipo depende de prompts efímeros en un chat:
- El desarrollador A y el desarrollador B (o dos agentes de IA en paralelo) toman decisiones arquitectónicas contradictorias sin saberlo.
- Los requisitos quedan atrapados en hilos de Slack o en sesiones de chat desaparecidas en lugar del control de versiones.
- Nadie sabe con certeza qué pruebas demuestran qué funcionalidad, ni cuándo una refactorización rompió silenciosamente un contrato anterior.

**`spechatch` resuelve el problema de sincronización del equipo** convirtiendo las especificaciones en Markdown versionadas (y opcionalmente el registro compartido multiproyecto del Incubator) en la **única fuente de verdad viva**:
- Cada funcionalidad, bugfix, hotfix y épica obtiene un ID monotónico, un alcance explícito, criterios de aceptación verificables y trazabilidad de propiedad de archivos y pruebas.
- `specs/ROADMAP.md` y `CHANGELOG.md` se generan de forma determinista a partir de las especificaciones; nunca se editan a mano.
- En equipos con múltiples desarrolladores y agentes, el Incubator coordina IDs atómicos, arrendamientos consultivos suaves con TTL (`claim`), colas DAG de épicas (`epic next`) y notificaciones en tiempo real en Slack/Discord/Teams.

---

## 2. Pensamiento de ingeniería de software en el corazón de cada especificación

En `spechatch`, una especificación **no** es burocracia documental: es donde ocurre la **verdadera ingeniería de software antes de escribir una sola línea de código**:

- **Planteamiento del problema y exclusiones (non-goals):** Obliga a dejar claro *por qué* se construye algo y *qué queda explícitamente fuera de alcance*.
- **Arquitectura y compromisos (`plan.md`):** Razona por adelantado sobre límites de módulos, contratos de datos, concurrencia, migraciones, fronteras de seguridad y modos de fallo.
- **Puerta de cero ambigüedad (`[NEEDS CLARIFICATION]`):** `spechatch test` y `spechatch verify` bloquean la promoción mientras existan marcadores de ambigüedad sin resolver.
- **Ejecución atómica (`tasks.md`):** Divide la implementación en pasos pequeños y verificables en lugar de diffs gigantescos e imposibles de revisar.

El código se convierte en una derivación limpia y verificable de buenas decisiones de ingeniería, no en el resultado de una lotería de prompts.

---

## 3. Siempre con humanos en el bucle para especificaciones y código

Los agentes de IA son multiplicadores de fuerza extraordinarios para redactar especificaciones, explorar bases de código, escribir pruebas e implementar tareas atómicas, **pero los humanos siguen siendo siempre responsables de la intención arquitectónica, la seguridad y las decisiones de lanzamiento.**

`spechatch` impone **Human-in-the-Loop** a nivel técnico, no solo por convención:

1. **Puntos de control humanos explícitos:** Las habilidades de agente (`spechatch-driven-development`) se detienen para revisión humana tras redactar o aclarar una especificación y antes de finalizar commits o merges.
2. **Distinción criptográfica de actores (`human` frente a `agent` / `ci`):** En despliegues autenticados del Incubator (`SPECHATCH_AUTH_ENABLED=true`), registrar una aprobación inmutable de punto de control (`spechatch approve` / `POST /approvals`) **requiere una clave API de tipo `human`**. Intentar aprobar con una clave `agent` o `ci` se rechaza con `403 Forbidden`.
3. **Estados controlados por humanos y objetivos con confirmación:** Las transiciones de estado a `approved` y `done` están protegidas por humanos, y los objetivos de comandos pesados o sensibles (como `make check` o instalaciones de paquetes) pueden exigir confirmación humana explícita (`require_confirmation: true`).

![Agente de IA pausando en un punto de control humano para aprobación explícita antes de implementar una especificación](/images/human-checkpoint.png)

---

## 4. La importancia del plano arquitectónico (`spechatch create blueprint`)

Antes de escribir tus primeras diez especificaciones, los equipos necesitan un **mapa compartido de alto nivel** del sistema. Empezar con un **Architecture Blueprint** evita optimizaciones locales que choquen tres sprints más tarde.

`spechatch` incluye un generador dedicado que funciona incluso antes de `spechatch init`:

```bash
# Genera <slug>-blueprint.md usando la plantilla de arquitectura integrada
spechatch create blueprint --name "Payments Platform"

# O escribe en una ruta personalizada
spechatch create blueprint --name "Payments Platform" --output docs/architecture-blueprint.md
```

El plano integrado guía a tu equipo a través de:
- Resumen ejecutivo, objetivos y exclusiones (non-goals)
- Arquitectura y compromisos de la pila tecnológica
- Modelos de datos, contratos de API y salvaguardas de seguridad/operaciones
- Estructura propuesta del repositorio, hoja de ruta por fases y preguntas abiertas

### Personalización de la plantilla de Blueprint

Cada organización tiene su propio estilo de RFC o Registro de Decisiones de Arquitectura (ADR). `spechatch create blueprint` resuelve las plantillas en estricto orden de prioridad:

1. **Flag explícito:** `--template path/to/custom-blueprint.md`
2. **Sobrescritura local del repositorio:** `.spechatch/templates/blueprint.md` (confirmado en git para que todo el equipo comparta exactamente la misma estructura de plano)
3. **Plantilla predeterminada integrada**

Todas las plantillas personalizadas soportan automáticamente la sustitución segura de marcadores para `{{name}}`, `{{slug}}`, `{{project}}` y `{{date}}`.

---

## 5. Documentación viva con criterios de aceptación BDD `GIVEN / WHEN / THEN`

Al igual que los archivos **`.feature` de Gherkin en BDD**, `spechatch` redacta los Criterios de Aceptación en casillas estructuradas **`GIVEN / WHEN / THEN`**:

```markdown
- [ ] **AC-1:** **GIVEN** an authenticated developer calling `POST /projects/{slug}/ids` with an `Idempotency-Key`,
  **WHEN** the same request is retried after a network timeout,
  **THEN** the server returns the exact same allocated spec ID without advancing the counter.
```

Por qué este formato funciona tan bien tanto para humanos como para agentes de IA:
- **Documentación viva:** Cualquiera (product managers, QA, nuevos ingenieros) puede leer una especificación seis meses después y entender de inmediato el comportamiento exacto del sistema sin descifrar el código de implementación.
- **Contrato de pruebas sin ambigüedades:** Cada `AC-*` se corresponde 1:1 con pruebas automatizadas unitarias, de integración o BDD/Gherkin, y `spechatch` impide marcar una especificación como `done` hasta que cada casilla `AC-*` esté verificada.
- **Soporte BDD integrado:** Habilita el paquete de reglas incluido `acceptance-criteria` y la habilidad `spechatch-bdd-testing` (`spechatch agents add acceptance-criteria spechatch-bdd-testing --sync`) para exigir `GIVEN / WHEN / THEN` en cada especificación y traducir los AC limpiamente a archivos `.feature` reutilizables y definiciones de pasos.

---

## 6. Sobre cimientos probados: `specdriven.ai`, TDD y BDD

`spechatch` sintetiza tres disciplinas de ingeniería contrastadas en un único flujo de trabajo cohesionado:

- **Ciclo de vida de [specdriven.ai](https://specdriven.ai/):** **Constituir** (`spechatch constitute`) → **Especificar** (`spechatch new`) → **Clarificar** (resolver `[NEEDS CLARIFICATION]`) → **Planificar** (`plan.md`) → **Tareas** (`tasks.md`) → **Implementar** → **Verificar** (`spechatch verify` y `spechatch test run`).
- **Desarrollo Guiado por Pruebas (TDD):** Reforzado por el paquete de reglas incluido `tdd-first` y aplicado mecánicamente por la **puerta de ejecución JUnit no vacía** de `spechatch` (`executed_count > 0`): una especificación nunca se marca como `healthy` hasta que las pruebas reales vinculadas se ejecuten y pasen.
- **Desarrollo Guiado por Comportamiento (BDD):** Expresado mediante Criterios de Aceptación legibles por humanos `GIVEN / WHEN / THEN` (paquete de reglas `acceptance-criteria` + habilidad `spechatch-bdd-testing`) para que las especificaciones actúen también como documentación ejecutable y viva.

---

## 7. Puntos de entrada de comandos canónicos (`Makefile` / `justfile`) — Sin comandos descontrolados de agentes

Una de las salvaguardas de mayor impacto en `spechatch` es **declarar puntos de entrada de comandos canónicos** en `spechatch.project.yml`:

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

### Por qué esto importa
Sin gobernanza explícita de comandos, los agentes de IA suelen improvisar comandos de shell: invocan `pytest` directamente fuera del entorno virtual, omiten comprobaciones de tipos o linters, ejecutan flags inconsistentes entre sesiones o lanzan comandos pesados o destructivos sin preguntar.

Cuando ejecutas `spechatch init --scan` y `spechatch agents sync`:
1. `spechatch` detecta automáticamente tus objetivos de `Makefile` o `justfile` multiplataforma.
2. Genera la regla gestionada **`spechatch-command-entrypoints`** en Antigravity, Cursor, Claude Code, Codex y Copilot, indicando a los agentes que usen **exclusivamente** tus puntos de entrada canónicos y **nunca** invoquen comandos prohibidos directamente.
3. Los objetivos marcados con `require_confirmation: true` obligan a los agentes a pedir permiso a un humano antes de ejecutarlos.

¿Necesitas envoltorios cortos `sh-*` en tu proyecto? Genéralos con un solo comando:

```bash
spechatch create makefile --append   # macOS / Linux
spechatch create justfile --append   # Multiplataforma (macOS / Linux / Windows)
```

---

## 8. Truth-Driven Lifecycle Engineering (TDLE)

**Truth-Driven Lifecycle Engineering (TDLE)** amplía Spec-Driven Development con gobernanza estricta y determinista en todo el ciclo de vida del software: trata las especificaciones y decisiones versionadas en Git como la **Single Source of Truth (SSOT)** autoritativa, gobierna múltiples entornos de agentes AI desde una única fuente canónica, bloquea tanto la deriva de especificaciones como las pruebas "fake-green", y genera atestaciones de lanzamiento verificables.

### Cómo SpecHatch cubre cada pilar de TDLE

| Pilar TDLE | Capacidad de SpecHatch |
| :--- | :--- |
| **Single Source of Truth (SSOT) Git-First** | `spechatch.project.yml`, `specs/constitution.md` con hash SHA-256, validación Pydantic estricta del frontmatter, Memoria de Decisiones Arquitectónicas `DEC-*` (con alternativas rechazadas) y `specs/ROADMAP.md` autogenerado. |
| **Gobernanza Multi-Harness** | Compilador universal para 9 IDEs (`spechatch agents sync` / `compile`), puntos de entrada canónicos (`forbid_raw` + `require_confirmation`), políticas sandbox de IDE y servidor MCP compacto de 11 herramientas (`full`) / 5 herramientas (`core`). |
| **Guardias Anti-Deriva y Alcance** | `spechatch clarify`, `spechatch inspect` y `spechatch verify --staged` / `--diff <base>` para detectar `[NEEDS CLARIFICATION]`, deriva de plantillas/roadmap, `tests.paths` rotos, archivos gobernados por `DEC-*` y `verify.live_spec_drift` / `spec_scope_creep`. |
| **Linting Estático Políglota Anti-"Fake-Green"** | Analizador estático sin dependencias (`verify.lint_tests: true` o `spechatch verify --lint-tests`) en **Python (`ast`), JavaScript/TypeScript, Go, Rust y PHP** que detecta pruebas vacías, aserciones triviales (`assert True`, `expect(true).toBe(true)`), skips incondicionales y pruebas sin aserciones. |
| **Puertas de Verificación y Ciclo de Vida** | Puntos de aprobación humana (`approved`, `done`), revisiones post-merge (`spechatch revise`) y atribución JUnit XML + seguimiento de regresiones con `spechatch test run` en el Incubator. |
| **Release Truth Bundle Attestation** | `spechatch attest` emite y verifica manifiestos JSON deterministas con hash SHA-256 (metadatos Git, hash de constitution, hashes de specs y decisiones, conteo de ACs, verificación y resúmenes opcionales JUnit/SARIF). |

### Linting Políglota Anti-"Fake-Green" (`--lint-tests`)

Habilita el linting estático de pruebas en `spechatch.project.yml` o pasa `--lint-tests`:

```yaml
verify:
  lint_tests: true
```

```bash
# Auditoría completa de todas las pruebas vinculadas en el repositorio
spechatch verify --lint-tests

# Seguro para equipos en pre-commit / PR CI: limita automáticamente el linting a las pruebas modificadas
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

Para pruebas de humo intencionales o cuarentenas temporales documentadas, añade `# spechatch: allow-no-assert` / `# spechatch: allow-fake-green` (Python) o `// spechatch: allow-no-assert` / `// spechatch: allow-fake-green` (JS/TS, Go, Rust, PHP).

### Release Truth Bundle Attestation (`spechatch attest`)

Genera un Truth Bundle JSON (`schema_version: 1`) en CI al publicar una versión y verifícalo contra manipulación o deriva:

```bash
spechatch attest -o release-truth.json \
  --junit reports/junit.xml \
  --sarif reports/security.sarif \
  --lint-tests

spechatch attest --verify release-truth.json
```

**Buena práctica para equipos:** trata `release-truth.json` como un artefacto de CI / etiqueta de release (adjunto a GitHub Releases) en lugar de commitearlo en ramas paralelas de funcionalidad.

---

## ¿Listo para empezar?

- **[Primeros pasos (SDD local)](/es/guides/getting-started/)** — Inicializa tu primer repositorio en 5 minutos.
- **[Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)** — Sincroniza el catálogo de 36 paquetes y conecta el servidor MCP de 11 herramientas.
