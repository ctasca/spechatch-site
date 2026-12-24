---
title: "Harness Engineering: por qué el prompting por sí solo falla en equipos con agentes de IA"
description: "Supera prompts frágiles y archivos de instrucciones inflados. Aprende cómo el harness engineering determinista—memoria acumulativa, invalidación selectiva y bucles acotados—mantiene fiables a los agentes de IA a escala de equipo."
---

Los primeros flujos de desarrollo con agentes de IA giraban en torno al **prompt engineering**: ajustar redacciones, pegar más contexto y añadir listas cada vez más largas en `CLAUDE.md`, `.cursorrules` o `AGENTS.md`. Eso funciona para un desarrollador en un prototipo, pero se rompe rápidamente cuando un equipo real entrega código con agentes de IA semana tras semana.

La razón es estructural: **los prompts son sugerencias, no controles ejecutables.** Cuando un modelo compacta contexto, abre una sesión nueva o edita un repositorio multiarchivo, las instrucciones en prosa se degradan en silencio. Los equipos en producción están migrando del prompt crafting al **harness engineering**: envolver a los agentes de IA en bucles de retroalimentación deterministas nativos de Git que garantizan memoria, higiene de dependencias y límites de reintentos fuera del modelo.

## 1. Dónde toca techo el prompting por sí solo

Incluso con modelos de frontera, los flujos basados solo en prompts fallan de tres formas predecibles:

- **Amnesia entre sesiones e inflación de prompts:** Cada vez que un agente tropieza con un fallo sutil (un detalle de MySQL, un fixture frágil, una librería descartada), el equipo añade otro párrafo a las reglas globales. En pocas semanas el archivo ocupa miles de tokens irrelevantes y termina ignorado.
- **Deriva silenciosa upstream:** Cuando un contrato API o una especificación compartida cambia tras el merge, las funcionalidades downstream construidas sobre el contrato anterior siguen pasando pruebas obsoletas hasta que falla producción.
- **Bucles de reparación infinitos:** Cuando una verificación falla, un agente autónomo puede reescribir la misma función 10 veces, quemando tokens y contexto mientras produce exactamente la misma firma de error.

## 2. Prompt Engineering vs. Harness Engineering

| Dimensión | Prompt Engineering | Harness Engineering determinista |
| :--- | :--- | :--- |
| **Memoria entre sesiones** | Archivos globales en prosa que crecen hasta ser ignorados | Lecciones `LL-*` y decisiones `DEC-*` ligadas a archivos, inyectadas solo cuando aplican |
| **Recuperación ante fallos de test** | El agente adivina a partir del stack trace | `error_signature` en JUnit recupera automáticamente lecciones `LL-*` previas |
| **Cambios en dependencias** | Re-auditoría manual o deriva silenciosa | `upstream_hashes` SHA-256 marcan quirúrgicamente solo las specs `depends_on:` obsoletas |
| **Comportamiento de reintentos** | Bucles ad-hoc hasta que el usuario pulsa Ctrl+C | `max_attempts` + `stall_threshold` deterministas con escalado `needs_human` |
| **Entrega a revisión humana** | El revisor bucea entre chats y diffs | `--review-package` en un comando con propósito, ACs, diff y estado del bucle |

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

## 3. Primitiva 1: Memoria acumulativa ligada a archivos

Un buen harness de ingeniería aprende de los errores **sin** convertir tu system prompt en una wiki de 10 páginas.

En SpecHatch los equipos separan las **decisiones arquitectónicas** (`DEC-*`) de las **lecciones operativas** (`LL-*`). Cada lección es un archivo Markdown versionado en Git bajo `specs/lessons/` asociado a patrones de ruta y una regex `error_signature` opcional:

```bash
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value"
```

A partir de ese momento ocurren dos cosas automáticamente:

1. **Inyección acotada:** Cuando un agente llama a `spechatch_context`, recibe únicamente las lecciones `LL-*` y decisiones `DEC-*` activas relevantes para los archivos que está tocando.
2. **Recuperación automática en fallos:** Cuando `spechatch test run` analiza fallos JUnit XML, cualquier stack trace que coincida con `error_signature` devuelve la lección exacta en `matched_lessons`.

## 4. Primitiva 2: Invalidación selectiva upstream

En repositorios con múltiples especificaciones enlazadas por `depends_on:`, re-verificar todo el repositorio tras cada revisión es demasiado lento, mientras que ignorar las especificaciones downstream garantiza deriva.

SpecHatch registra huellas SHA-256 (`upstream_hashes`) en cada relación `depends_on:`. Al revisar una especificación upstream (`spechatch revise`), SpecHatch calcula de forma determinista qué especificaciones downstream quedan obsoletas (`needs_revalidation`)—ya sean dependientes directos (`invalidation_depth: direct`) o toda la cadena (`transitive`):

```bash
# Inspecciona specs downstream stale en verify, ROADMAP.md y Live Board
spechatch verify

# Re-registra los hashes upstream tras confirmar compatibilidad downstream
spechatch revalidate 000136
```

## 5. Primitiva 3: Bucles de reparación acotados y Human Review Package

Los agentes autónomos deben reintentar correcciones *productivas* y detenerse de inmediato cuando se atascan.

SpecHatch mantiene un registro local (en `.gitignore`) en `.spechatch/runs/<spec_id>.json` que clasifica cada ejecución de `spechatch verify --spec <id>` en cuatro estados deterministas:

- **`accepted`**: 0 hallazgos bloqueantes; el contador se reinicia.
- **`repair_needed`**: Los hallazgos cambiaron y los intentos siguen por debajo de `max_attempts`.
- **`blocked`** (`needs_human: true`): La misma firma ordenada de hallazgos se repitió `stall_threshold` veces seguidas.
- **`exhausted`** (`needs_human: true`): Se alcanzó el límite `max_attempts`.

Cuando se activa `needs_human: true`—o al llegar a un punto de aprobación humana—un solo comando genera un paquete completo de revisión:

```bash
spechatch understand 000136 --review-package
```

El revisor obtiene el progreso de los Criterios de Aceptación BDD, pruebas vinculadas, estado del bucle de reparación, salud de dependencias upstream, contexto `DEC-*`/`LL-*` activo y resumen del diff de Git en un solo lugar.

## 6. Preguntas frecuentes

### ¿El harness engineering reemplaza al prompt engineering?
No: las especificaciones claras y los criterios de aceptación siguen siendo esenciales. El harness engineering reemplaza los *recordatorios frágiles en prosa* por controles deterministas (hooks de Git, validación de esquemas, hashes de contenido, atribución JUnit y límites de reintento).

### ¿El harness de SpecHatch requiere llamadas LLM adicionales o dependencia de la nube?
No. La coincidencia de lecciones, la invalidación por hashes upstream, la detección de bloqueos y el paquete de revisión son lógica Python/CLI 100% determinista con **cero llamadas LLM** y funcionan totalmente offline en Git.

### ¿Cómo funciona entre Cursor, Claude Code, Codex y Copilot?
SpecHatch compila tus reglas y skills para 9 IDEs (`spechatch agents compile`) y expone el mismo harness determinista a través de su servidor MCP nativo de 11 herramientas (`spechatch mcp`).

## Próximos pasos

- Lee la guía técnica completa: **[Harness Engineering en SpecHatch](/es/guides/harness-engineering/)**.
- Combínalo con **[Evita la deriva de agentes de IA en Git](/es/guides/prevent-ai-coding-agent-drift/)** e **[Ingeniería de Ciclo de Vida Guiada por la Verdad (TDLE)](/es/guides/truth-driven-lifecycle-engineering/)**.
- Configura el **[Registro de Decisiones Arquitectónicas (`DEC-*`)](/es/guides/architectural-decisions/)** junto con las lecciones `LL-*`.
