---
title: "SDD frente a Vibe Coding con IA"
description: "Comparativa técnica entre Spec-Driven Development (SDD) y vibe coding guiado por prompts: cuándo funciona cada enfoque, por qué falla la semana dos y cómo adoptar SDD."
---

La programación guiada solo por prompts —conocida como *vibe coding*— funciona bien para prototipos desechables y scripts rápidos. En un repositorio de producción con varios desarrolladores o APIs duraderas, el flujo se degrada en la semana dos: el chat se reinicia, se pierden decisiones técnicas y los refactors rompen comportamientos previos.

El **Spec-Driven Development (SDD)** conserva la velocidad de los agentes de IA manteniendo especificaciones Markdown versionadas en Git antes de implementar, respaldadas por controles deterministas.

## Comparativa directa

| Dimensión | Vibe Coding (solo prompts) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Fuente de verdad** | Historial efímero del chat | Especificaciones Markdown en Git (`specs/`) |
| **Ambigüedades** | El agente adivina en silencio | Bloqueadas por `[NEEDS CLARIFICATION]` |
| **Criterios de aceptación** | Implícitos o ausentes | Checkboxes BDD (`GIVEN / WHEN / THEN`) o EARS |
| **Memoria arquitectónica** | Se pierde entre sesiones | Decisiones `DEC-*` y lecciones `LL-*` vía MCP |
| **Integridad de tests** | Revisión manual | Linting AST (`--lint-tests`) + atribución JUnit |
| **Comandos del proyecto** | Comandos improvisados | Entrypoints canónicos (`Makefile`, `package.json`) |
| **Roadmap y changelog** | Manuales y desactualizados | Generados desde Git + Live Spec Board |

## Por qué el vibe coding falla en la semana dos

1. **Pérdida de contexto:** en un chat nuevo de Cursor, Claude Code o Antigravity, el agente olvida decisiones previas y propone patrones incompatibles.
2. **Cambios fuera de alcance:** arreglar un bug toca archivos no relacionados.
3. **Tests falsos-verdes:** aserciones débiles o `assert True` ocultan regresiones reales.
4. **PRs difíciles de revisar:** sin contrato previo, nadie puede verificar qué se acordó.

## Flujo práctico con SpecHatch (sin claves API de LLM)

```bash
spechatch init --scan --auto-packs
spechatch new spec "Add Promo Discount Codes" --version 0.2.0
spechatch clarify 000001 && spechatch inspect 000001
spechatch test run --local
spechatch verify --staged --lint-tests
spechatch roadmap sync && spechatch board --local
```

Regla práctica: **si el código se borrará el viernes, haz vibe coding. Si alguien lo mantendrá el próximo mes, escribe una spec de 5 minutos.**

## Próximos pasos

- Consulta [Herramientas SDD comparadas: SpecHatch, Spec Kit, Kiro, OpenSpec](/es/guides/spec-driven-development-tools-compared/).
- Sigue [Primeros pasos (SDD local)](/es/guides/getting-started/) y [Evita la deriva de agentes de IA en Git](/es/guides/prevent-ai-coding-agent-drift/).
