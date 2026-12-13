---
title: "Registro de Decisiones Arquitectónicas"
description: "Mantén vivas las decisiones arquitectónicas entre sesiones de IA con archivos standalone DEC-0001-*.md, asistente interactivo ?keyword, retiro sin borrado, guardrails anti-rot, tabla en ROADMAP.md y sincronización con Incubator."
---

> *Las specs dicen a los agentes de IA **qué** construir. Las decisiones explican **por qué** — y qué se rechazó explícitamente, para que sesiones nuevas o tras compactación nunca vuelvan a proponer un callejón sin salida.*

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/architectural-decisions.mp4" type="video/mp4" />
</video>

---

## 1. ¿Por qué Memoria de Decisiones Arquitectónicas?

La mayoría de herramientas SDD solo registran *qué* construir. Dos semanas después, una nueva sesión de agente IA abre tu repositorio, piensa *"Redis / otra abstracción sería más limpia aquí"* y refactoriza en silencio una restricción deliberada — mientras todas las pruebas siguen pasando.

`spechatch decisions` resuelve esto con un **Registro de Decisiones Arquitectónicas en dos capas**:

1. **Capa 1 — Contexto para agentes (MCP `spechatch_context`):** Cada nueva sesión de IA recibe automáticamente solo las decisiones **`active`** (priorizadas por alcance de archivo), sin contaminar los prompts con historial obsoleto.
2. **Capa 2 — Guardrails deterministas (CLI y hooks de Git):** `spechatch verify --staged` muestra un aviso no bloqueante cuando un diff toca archivos gobernados, `verify` y `doctor` avisan de scopes obsoletos con 0 coincidencias y `spechatch test` valida formato de contador e integridad referencial.

---

## 2. Configuración y Almacenamiento (`spechatch.project.yml`)

Las decisiones viven en Git junto a tus specs sin requerir servidor:

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions     # Por defecto: <paths.specs_dir>/decisions

counters:
  decision:
    counter: decision
    prefix: DEC-
    start: 1
    pad: 4                           # Genera DEC-0001, DEC-0002, ...
    step: 1
```

Por defecto, `spechatch decisions add` crea un archivo Markdown standalone (`specs/decisions/DEC-0001-<slug>.md`) con frontmatter YAML estructurado y justificación extendida opcional. Incluye plantillas en 5 idiomas (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`), personalizables en `.spechatch/templates/decision.md`, y total compatibilidad con el modo inline `--inline`.

---

## 3. Creación y Consulta

```bash
# Asistente interactivo con búsqueda ?keyword, Tab-completion y vista previa glob en vivo
spechatch decisions add -i

# Creación no interactiva vinculada a una o varias specs
spechatch decisions add \
  --choice "Usar pydantic-settings para todas las variables SPECHATCH_*" \
  --rejected "os.getenv() directo" \
  --reason "Validación tipada centralizada y aislamiento en pruebas" \
  --scope "src/spechatch/**" \
  --specs 000070,000073

# Inspeccionar justificación completa, specs afectadas y archivos coincidentes
spechatch decisions show DEC-0001

# Listar decisiones activas (filtrables por --status, --file, --spec, --json)
spechatch decisions list --file src/payments/idempotency.py
```

---

## 4. Retiro sin Borrado (`supersede` y `deprecate`)

En `spechatch`, **retirar una decisión nunca la elimina**. El historial permanece en Git y en la sección colapsada de `ROADMAP.md`, mientras las decisiones retiradas dejan de inyectarse inmediatamente en los prompts de agentes IA.

```bash
spechatch decisions supersede DEC-0001 --by DEC-0002
spechatch decisions deprecate DEC-0003 --reason "Adaptador webhook XML eliminado"
```

`spechatch mcp` expone intencionadamente `active_decisions` en **solo lectura** vía `spechatch_context` y no incluye herramientas MCP de mutación: retirar una decisión siempre pasa por Git y revisión humana.

---

## 5. Guardrails Anti-Rot, `ROADMAP.md` y Sincronización Incubator

- **`spechatch verify --staged`:** Aviso no bloqueante al modificar archivos gobernados por una decisión activa.
- **Detección de scopes obsoletos (`verify`, `doctor`):** Avisa cuando un glob `scope:` activo coincide con **0 archivos** en el repositorio.
- **Validación estricta (`test`, `verify`):** Errores por IDs mal formateados (`DEC-001` con `pad: 4`), IDs duplicados, `specs:` inexistentes o ciclos en `superseded_by`.
- **`ROADMAP.md` y `roadmap summarize`:** `spechatch roadmap sync` renderiza automáticamente la tabla `## Decisiones Arquitectónicas` (+ `<details>` para retiradas) en 5 idiomas; `roadmap summarize` incluye decisiones dentro del periodo consultado.
- **Incubator opcional:** Contadores atómicos entre ramas en `spec_counters` (`counter_name="decision"`), sincronización automática en `decisions`, `sync` y `roadmap sync` (0 nuevas herramientas MCP) y webhooks `decision.created`, `decision.superseded`, `decision.deprecated` solo en transiciones reales de estado.
