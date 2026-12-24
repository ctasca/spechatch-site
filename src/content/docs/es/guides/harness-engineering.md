---
title: "Harness Engineering (Lecciones, Invalidación y Bucles de Reparación)"
description: "Lecciones aprendidas LL-* con coincidencia JUnit error_signature, invalidación selectiva upstream en depends_on:, bucles de reparación acotados, detección de bloqueos y --review-package."
---
> *"El prompting pone en marcha a un agente. Un harness determinista mantiene a un equipo de agentes preciso, acotado y acumulando conocimiento durante meses."*

Introducido en la **Épica `E-0010`** (`000132`–`000134`), **`000135`**, **`000136`** y **`000137`** (`v0.121.0`–`v0.125.2`), el nivel de **Harness Engineering** de SpecHatch lleva el Desarrollo Guiado por Especificaciones (SDD) más allá de los prompts estáticos hacia un harness determinista de ciclo cerrado, con **cero llamadas LLM**:

1. **Memoria acumulativa (`LL-*` Lessons Learned):** Lecciones retrospectivas asociadas a rutas de archivos que aparecen automáticamente en `spechatch_context`, coinciden con fallos de pruebas JUnit mediante `error_signature`, se sincronizan con Incubator y Live Spec Board y pueden promoverse a decisiones `DEC-*` o reglas del repositorio.
2. **Invalidación selectiva upstream (`needs_revalidation`):** Seguimiento por hash de contenido en los enlaces `depends_on:` para que revisar una especificación upstream marque quirúrgicamente solo las especificaciones downstream afectadas en lugar de re-auditar todo el repositorio.
3. **Bucle de reparación acotado, detección de estancamiento y Human Review Package:** Límites deterministas de reintentos (`max_attempts`), detección de fallos idénticos repetidos (`stall_threshold`), escalado `needs_human` y paquete de revisión en un solo comando (`spechatch understand <id> --review-package`).

<pre class="mermaid">
flowchart LR
    CTX["1. Contexto acotado&lt;br/&gt;spechatch_context&lt;br/&gt;DEC-* activas + LL-* relevantes"]
    IMPL["2. Agente implementa&lt;br/&gt;Alineado a specs y reglas"]
    VERIFY["3. Verifica y prueba&lt;br/&gt;spechatch verify / test run&lt;br/&gt;JUnit error_signature -&gt; LL-*"]
    LOOP{"4. Bucle de reparación&lt;br/&gt;accepted | repair_needed&lt;br/&gt;blocked | exhausted"}
    REV["5. Revisión upstream&lt;br/&gt;spechatch revise&lt;br/&gt;depends_on -&gt; needs_revalidation"]
    HUMAN["6. Entrega a humano&lt;br/&gt;spechatch understand --review-package&lt;br/&gt;spechatch lessons add / revalidate"]

    CTX --&gt; IMPL --&gt; VERIFY --&gt; LOOP
    LOOP -- "repair_needed" --&gt; IMPL
    LOOP -- "blocked / exhausted (needs_human)" --&gt; HUMAN
    LOOP -- "accepted" --&gt; REV
    REV -- "specs downstream obsoletas" --&gt; HUMAN
    HUMAN -- "nueva LL-* / hash revalidado" --&gt; CTX
</pre>

---

## 1. Pilar 1 — Lecciones aprendidas retrospectivas (`LL-*`) y memoria acumulativa

*Implementado en la Épica `E-0010`: `000132` (núcleo local), `000133` (coincidencia JUnit `error_signature`), `000134` (sincronización con Incubator y Live Board).*

Las decisiones arquitectónicas (`DEC-*`) registran *elecciones de diseño deliberadas y alternativas rechazadas*. Las **Lecciones Aprendidas (`LL-*`)** capturan *trampas operativas, modos de fallo recurrentes y hallazgos de depuración* ligados a archivos concretos para que ninguna sesión futura repita el mismo error.

### 1.1 Archivos independientes de lecciones (`specs/lessons/LL-*.md`)

Las lecciones viven en Git bajo `paths.lessons_dir` (por defecto: `specs/lessons/`) con frontmatter YAML validado por Pydantic:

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
promoted_to: null                    # ID DEC-* o ruta de regla tras la promoción
created: '2026-12-24 09:10'
updated: '2026-12-24 09:10'
---

## What Happened
Adding new fields to `VerifyConfig` without updating `spechatch.project.yml` left defaults implicit.

## Prevention / Rule of Thumb
Whenever a spec introduces new `ProjectConfig` keys, explicitly declare them in `spechatch.project.yml` and update `docs/project-config-reference.md`.
```

### 1.2 Flujo CLI (`spechatch lessons`)

```bash
# Registrar una nueva lección retrospectiva (se sincroniza con Incubator si auto_sync=true)
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value" \
  --source-spec 000134 \
  --tags mysql,migrations

# Listar lecciones activas (filtrables por scope, severidad, etiqueta o estado)
spechatch lessons list
spechatch lessons list --scope "src/spechatch/incubator/**" --severity high --json

# Retirar una lección cuando el problema subyacente desaparece
spechatch lessons retire LL-0001

# Promover una lección probada a una decisión DEC-* o regla permanente
spechatch lessons promote LL-0001 --to DEC-0002
```

### 1.3 Coincidencia automática JUnit `error_signature` (`000133`)

Cuando `spechatch test run` o la herramienta MCP `spechatch_test_run` ejecuta las pruebas y analiza fallos JUnit XML, SpecHatch compara automáticamente el mensaje y stack trace (`JUnitCase.details`) con el `error_signature` de cada lección activa (regex o subcadena):

- Las lecciones coincidentes se devuelven directamente en **`matched_lessons`** en la salida JSON de la CLI y en las respuestas MCP.
- Los agentes reciben al instante la solución documentada para esa firma de error sin repetir bucles de depuración fallidos.

### 1.4 Inyección de contexto, Incubator y Live Spec Board (`000134`)

- **MCP `spechatch_context`:** Devuelve automáticamente `active_lessons` priorizadas por ruta (`focus_paths`), junto con las decisiones `DEC-*` activas.
- **Servidor Incubator:** Almacena lecciones en la tabla `spechatch_lessons` (migración Alembic `0014_lessons_ledger.py`, compatible con MySQL/MariaDB/PostgreSQL/SQLite) con endpoints RBAC (`developer+`) `GET/PUT/POST /api/spechatch/v1/projects/{slug}/lessons`, reintento en `IntegrityError` y eventos SSE post-commit `lesson.created` / `lesson.updated`.
- **Live Spec Board:** Pestaña dedicada **Lessons** con etiquetas de severidad (`critical`, `high`, `medium`, `low`), búsqueda, chips de alcance y actualizaciones SSE en vivo.
- **`specs/ROADMAP.md`:** Incluye automáticamente la tabla `## Lessons Learned` sincronizada por `spechatch roadmap sync`.

---

## 2. Pilar 2 — Invalidación selectiva upstream (`needs_revalidation`)

*Implementado en la Spec `000135` (`v0.124.0`).*

En repositorios reales las especificaciones dependen de otras mediante `depends_on:`. Cuando una especificación upstream cambia tras el merge (`spechatch revise` o edición directa), las especificaciones downstream verificadas contra el contrato anterior pueden desincronizarse en silencio, mientras que re-verificar todo el repositorio resulta lento y ruidoso.

SpecHatch resuelve esto de forma determinista mediante **invalidación upstream basada en hash de contenido**:

### 2.1 Cómo funciona `upstream_hashes`

El frontmatter de cada especificación puede almacenar un mapa de huellas SHA-256 de sus prerequisitos upstream:

```yaml
depends_on:
  - '000132'
  - '000134'
upstream_hashes:
  '000132': sha256:9f86d081884c7d65...
  '000134': sha256:4b227777d4dd1fc6...
```

Al ejecutarse `compute_upstream_invalidation()` (recorrido seguro frente a ciclos sobre el grafo `depends_on:`):
- Calcula el hash de cada especificación upstream y lo compara con `upstream_hashes`.
- Cualquier diferencia marca la especificación downstream como **`needs_revalidation`** (`stale`) indicando los IDs upstream modificados.
- Se controla mediante dos claves `verify:` en `spechatch.project.yml`:
  - `verify.invalidation_depth`: `direct` (por defecto — solo dependientes directos) o `transitive` (propaga por toda la cadena de dependencias).
  - `verify.block_stale_done`: `false` (por defecto — advertencia no bloqueante) o `true` (falla `spechatch verify` si una spec `done` tiene cambios upstream sin revalidar).

### 2.2 Revalidar especificaciones downstream (`spechatch revalidate`)

Tras revisar o actualizar una especificación downstream marcada, actualiza sus hashes registrados:

```bash
# Revalidar una sola especificación downstream
spechatch revalidate 000136

# Revalidar todas las especificaciones stale del repositorio
spechatch revalidate --all

# Previsualizar sin escribir archivos
spechatch revalidate --all --dry-run --json
```

### 2.3 Visibilidad en CLI, MCP, Roadmap y Live Board

| Superficie | Qué muestra |
| :--- | :--- |
| **`spechatch verify`** | Emite hallazgos `[upstream_stale]` con los IDs exactos de las specs upstream modificadas. |
| **`spechatch_context`** | Expone `stale_specs` para que los agentes sepan que una dependencia cambió antes de codificar. |
| **`specs/ROADMAP.md`** | Marca las filas afectadas como stale en la tabla generada. |
| **Incubator y Live Board** | `spechatch revise` publica un evento SSE post-commit `spec.needs_revalidation`; las tarjetas muestran el chip **`stale`** y aristas resaltadas en el grafo. |

---

## 3. Pilar 3 — Bucle de reparación acotado, detección de bloqueos y Human Review Package

*Implementado en la Spec `000136` (`v0.125.0`).*

Los agentes autónomos suelen caer en bucles costosos e improductivos, ejecutando la misma verificación fallida 10+ veces con pequeños cambios que producen exactamente la misma firma de error.

SpecHatch añade una **máquina de estados determinista local para el bucle de reparación** (`src/spechatch/repair_loop.py`) junto con un **Human Review Package en un solo comando**.

### 3.1 Estados del bucle de reparación y escalado

Cada evaluación de `spechatch verify --spec <id>` o `spechatch_verify(spec_id=...)` registra el intento en `.spechatch/runs/<spec_id>.json` (en `.gitignore`) y calcula un estado determinista:

| Estado | Significado | `needs_human` |
| :--- | :--- | :--- |
| **`accepted`** | Verificación superada con 0 hallazgos bloqueantes. El contador se reinicia. | `false` |
| **`repair_needed`** | Quedan hallazgos nuevos o distintos y los intentos están por debajo de `max_attempts`. El agente puede reintentar. | `false` |
| **`blocked`** | **Estancamiento detectado:** la misma firma ordenada de hallazgos se repitió `stall_threshold` veces seguidas. | `true` |
| **`exhausted`** | Se alcanzó `max_attempts` sin superar la verificación. | `true` |

Cuando `needs_human: true` se activa:
- Tanto `spechatch_verify` como `spechatch_context` exponen `repair_loop` para que el agente **detenga el bucle** y escale a un humano.
- La Live Spec Board muestra la insignia **`needs_human`** en la tarjeta de la especificación.

### 3.2 Límites globales y por especificación

Configura los valores por defecto en `spechatch.project.yml`:

```yaml
verify:
  max_attempts: 5        # Máximo de intentos fallidos consecutivos antes de 'exhausted'
  stall_threshold: 2     # Firmas idénticas consecutivas antes de 'blocked'
```

Sobrescribe los límites en el frontmatter de una especificación concreta:

```yaml
limits:
  max_attempts: 3
  stall_threshold: 2
```

### 3.3 Human Review Package en un comando (`spechatch understand --review-package`)

Cuando un agente llega a un punto de control humano (`approved`, `done`) o escala con `needs_human: true`, genera un único paquete autocontenido de revisión:

```bash
# Imprimir el paquete de revisión en Markdown por stdout
spechatch understand 000136 --review-package

# Emitir JSON estructurado (para comentarios de PR, CI o paneles)
spechatch understand 000136 --review-package --json

# Guardar el paquete en un archivo
spechatch understand 000136 --review-package -o review-000136.md
```

El paquete consolida:
1. Propósito de la especificación, estado, versión objetivo y progreso de Criterios de Aceptación BDD (`verificados / totales`).
2. Objetivos de prueba vinculados y último estado de verificación / bucle de reparación (`status`, `attempts`, `needs_human`, últimos hallazgos).
3. Salud de dependencias upstream (`upstream_hashes` / `needs_revalidation`).
4. Decisiones arquitectónicas `DEC-*` activas y lecciones `LL-*` aplicables.
5. Rama Git actual y resumen del diff.

---

## 4. Configuración completa en `spechatch.project.yml`

Los tres pilares se configuran declarativamente en `spechatch.project.yml` (con valores predeterminados seguros):

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions
  lessons_dir: specs/lessons         # Pilar 1: directorio de lecciones LL-*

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
  invalidation_depth: direct         # Pilar 2: direct | transitive
  block_stale_done: false            # Pilar 2: true falla verify en specs 'done' stale
  max_attempts: 5                    # Pilar 3: tope de reintentos del bucle
  stall_threshold: 2                 # Pilar 3: umbral de estancamiento por firma idéntica
```

---

## 5. Concurrencia multi-desarrollador y dogfooding (`000137`, `DEC-0001`, `LL-0001`)

Los tres pilares de Harness Engineering se aplican en el propio repositorio `spechatch` y se prueban bajo carga concurrente multi-desarrollador:

- **`DEC-0001`** ([`specs/decisions/DEC-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/decisions/DEC-0001-require-multi-developer-concurrency-simulation-c.md)) exige cubrir cada funcionalidad de Incubator, MCP y Live Board en `tests/test_concurrent_mcp_incubator_simulation.py` sobre **SQLite, PostgreSQL, MySQL y MariaDB** en CI — verificando upserts concurrentes de `LL-*`, `matched_lessons` en JUnit, `revise` → SSE `spec.needs_revalidation` y escalado `repair_loop`.
- **`LL-0001`** ([`specs/lessons/LL-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/lessons/LL-0001-keep-spechatch-project-yml-in-sync-when-adding-p.md)) garantiza mantener `spechatch.project.yml` sincronizado cada vez que se añaden campos a `ProjectConfig`.

---

## Guías relacionadas

- **[Decisiones Arquitectónicas](/es/guides/architectural-decisions/)** — Decisiones `DEC-*`, alternativas rechazadas y protecciones anti-deterioro
- **[Ingeniería de Ciclo de Vida Guiada por la Verdad (TDLE)](/es/guides/truth-driven-lifecycle-engineering/)** — Linting estático anti-fake-green y Release Truth Bundles SHA-256 (`spechatch attest`)
- **[Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)** — `spechatch_context`, `spechatch_verify`, `spechatch_test_run` y skills integradas (`spechatch-lessons`, `spechatch-decisions`)
- **[Referencia completa de la CLI](/es/guides/cli-reference/)** — Todos los flags de `spechatch lessons`, `spechatch revalidate` y `spechatch understand --review-package`
