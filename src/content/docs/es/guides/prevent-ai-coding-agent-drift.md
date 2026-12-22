---
title: "Evita la deriva de agentes de IA en Git"
description: "Impide que los agentes de IA inventen requisitos, rompan especificaciones completadas o simulen pruebas verdes con controles locales en Git."
---

Los agentes de programación con IA escriben código rápido, pero sin controles mecánicos introducen deriva: requisitos inventados ante prompts ambiguos, regresiones en funciones completadas, pruebas omitidas o falsos positivos y pérdida de memoria arquitectónica entre sesiones.

SpecHatch evita estos fallos con verificaciones locales en Git.

## 1. Bloquea el código hasta resolver ambigüedades

Las preguntas abiertas en `specs/SPEC-0001/specification.md` se marcan con `[NEEDS CLARIFICATION]`. Antes de implementar:

```bash
spechatch verify
```

Si quedan marcadores abiertos, la verificación falla. Los agentes conectados por MCP pueden usar `spechatch_clarify` para consultar a una persona.

## 2. Protege especificaciones completadas y archivos gobernados

```bash
spechatch verify --staged
```

Si los cambios preparados tocan archivos vinculados a una especificación completada o a una decisión arquitectónica activa (`DEC-*`), SpecHatch alerta antes del commit.

## 3. Detecta pruebas falsamente verdes u omitidas

SpecHatch incluye linting estático de pruebas para Python, JavaScript/TypeScript, Go, Rust y PHP, además de exigir ejecución real de pruebas vinculadas (`executed_count > 0`):

```bash
spechatch verify --lint-tests --staged
```

## 4. Mantén memoria arquitectónica entre sesiones

```bash
spechatch decisions add -i
```

A través de `spechatch mcp`, `spechatch_context` inyecta automáticamente solo las decisiones **`active`** en cada nueva sesión de IA.

## 5. Restringe los agentes a comandos canónicos

Declara tus objetivos aprobados (`Makefile` o `justfile`) en `spechatch.project.yml` para que los agentes no inventen comandos arbitrarios.

## Siguientes pasos

- [Ingeniería Guiada por la Verdad (TDLE)](/es/guides/truth-driven-lifecycle-engineering/)
- [Decisiones Arquitectónicas](/es/guides/architectural-decisions/)
- [Primeros pasos](/es/guides/getting-started/)
