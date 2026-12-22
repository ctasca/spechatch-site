---
title: "SDD frente a Vibe Coding con IA"
description: "Comparativa entre Desarrollo Guiado por Especificaciones (SDD) y vibe coding: cuándo conviene cada enfoque, dónde fallan los chats y cómo empezar."
---

El *vibe coding* (programar solo desde prompts en chat) es rápido para prototipos desechables y scripts puntuales. Sin embargo, en un repositorio de producción con varios desarrolladores o APIs estables, los requisitos desaparecen en chats cerrados y los refactorings rompen comportamientos anteriores en silencio.

El **Desarrollo Guiado por Especificaciones (SDD)** conserva la velocidad de los agentes de IA añadiendo una especificación corta y versionada en Git antes de implementar.

## Comparativa directa

| Dimensión | Vibe Coding (Prompts) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Fuente de verdad** | Historial de chat efímero | Especificaciones Markdown en Git (`specs/`) |
| **Ambigüedades** | El agente adivina | Bloqueadas por `[NEEDS CLARIFICATION]` |
| **Criterios de aceptación** | Implícitos o ausentes | Checkboxes `GIVEN / WHEN / THEN` |
| **Memoria arquitectónica** | Se pierde entre sesiones | Decisiones `DEC-*` activas vía MCP |
| **Verificación** | Revisión manual | Controles anti-deriva + ejecución real de pruebas |
| **Roadmap y changelog** | Mantenidos a mano | Generados automáticamente desde Git |

## Cuándo funciona el vibe coding

- Scripts puntuales o pruebas de concepto desechables.
- Prototipos rápidos de interfaz antes de fijar requisitos.

## Cuándo compensa adoptar SDD

- **Repositorios con varios desarrolladores o agentes**, donde hacen falta límites claros.
- **Sistemas brownfield** cuyos contratos existentes no deben romperse.
- **Lanzamientos auditables** con trazabilidad de requisito a prueba y `CHANGELOG.md`.

## Un ciclo SDD ligero en la práctica

```bash
spechatch init --scan
spechatch new spec "Rate Limit Public API" --version 0.4.0
spechatch verify --staged
spechatch roadmap sync
```

## Siguientes pasos

- [Metodología y Filosofía](/es/guides/methodology-and-philosophy/)
- [Primeros pasos](/es/guides/getting-started/)
- [Evita la deriva de agentes de IA en Git](/es/guides/prevent-ai-coding-agent-drift/)
