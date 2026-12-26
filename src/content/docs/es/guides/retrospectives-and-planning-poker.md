---
title: "Guía de Retrospectivas y Planning Poker IA"
description: "Cierra el ciclo SDD con Planning Poker Fibonacci Humano-IA (spechatch estimate), insignias en el Live Board y retrospectivas basadas en evidencia (spechatch retro)."
---

SpecHatch cierra el ciclo completo de ingeniería en Spec-Driven Development con dos herramientas complementarias 100% offline-first:

1. **Antes de programar — Planning Poker Humano-IA (`spechatch estimate` + `/spechatch-planning-poker`):** Destapa restricciones ocultas (`DEC-*`, `LL-*`) y riesgos de alcance con cartas Fibonacci estrictas (`1, 2, 3, 5, 8, 13, 21, ?`).
2. **Después de entregar — Retrospectivas Basadas en Evidencia (`spechatch retro` + `/spechatch-retro`):** Mide velocidad real, calibra estimaciones frente a fricciones (bloqueos, revisiones post-merge, defectos) y convierte fallos en lecciones `LL-*`.

## 1. Planning Poker Humano-IA sin sesgo de anclaje

1. El agente carga referencias históricas con `spechatch estimate calibrate --json`.
2. Analiza en silencio `specification.md`, `plan.md`, `tasks.md`, `AC-*`, `DEC-*` y `LL-*` eligiendo su carta boca abajo.
3. Te pide tu carta Fibonacci primero y luego revela la suya con justificación técnica; con consenso **`>= 13`**, recomienda dividir la spec.

![Selección de carta en la Ronda 1 de Planning Poker Humano-IA](/images/planning-poker-round.png)

![Revelación de cartas Humano frente a Agente con contexto DEC-* y LL-*](/images/planning-poker-reveal.png)

### Por qué dividir specs `>= 13` ahorra tokens reales

En programación con agentes, el consumo de tokens crece de forma **superlineal** con la complejidad: cada archivo leído se reenvía en cada turno y las specs grandes provocan más ciclos de reintento. Dividir una spec de `13` puntos en dos o tres specs atómicas de `3`/`5` puntos (en sesiones limpias) consume casi siempre **muchos menos tokens totales** y genera menos regresiones que una sola sesión gigante. Jugar `?` y ejecutar `spechatch clarify` antes evita gastar tokens en requisitos ambiguos.

## 2. Persistir estimaciones con `spechatch estimate`

```bash
spechatch skills add spechatch-planning-poker
spechatch estimate NTH-0005 5
spechatch estimate 000145 --from-tasks
spechatch estimate calibrate --json
```

Las estimaciones aparecen en la columna `Puntos` de `specs/ROADMAP.md` (con suma automática en Épicas) y como insignia `5 pts` en la **Live Spec Board**.

![Insignia 5 pts en la tarjeta NTH-0005 en la Live Spec Board](/images/live-board-points-pill.png)

## 3. Cerrar el ciclo con `spechatch retro`

```bash
spechatch retro --since 14d
spechatch retro --epic E-0011 --format json
```

`spechatch retro` informa entrega y ratio de defectos, **velocidad y calibración Fibonacci** (intentos de reparación, tasa de bloqueo y revisiones `Change Delta` por nivel de puntos), focos de fricción y `defects_without_lessons` para convertir cada defecto en una lección `LL-*`.

Ver también: [Guía de Skills y Rule Packs incluidos](/es/guides/bundled-skills-and-rules/) · [Decisiones Arquitectónicas](/es/guides/architectural-decisions/)
