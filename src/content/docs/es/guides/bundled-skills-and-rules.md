---
title: "Guía de Skills y Rule Packs incluidos"
description: "Guía completa de las 34 skills de IA y 20 rule packs incluidos en SpecHatch: qué hace cada uno, cómo instalarlos y sincronizarlos entre IDEs y cómo usarlos."
---

SpecHatch incluye **34 skills de IA** y **20 rule packs** listos para usar — localizados en **5 idiomas** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100% offline-first y sincronizados en todos tus IDEs de IA (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, etc.) desde `spechatch.project.yml`.

![Catálogo de skills y rule packs de SpecHatch](/images/agents-catalog.png)

## Cómo instalar, listar y sincronizar

```bash
# Listar todas las skills y rule packs disponibles
spechatch skills list
spechatch rules list

# Instalar skills opcionales de metodología (ej. Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Instalar rule packs de metodología y lenguaje
spechatch rules add conventional-commits tdd-first python-uv

# Sincronizar archivos gestionados en todos los IDEs configurados
spechatch agents sync

# Instalar una skill globalmente en el directorio de usuario del IDE (sin spechatch.project.yml)
spechatch skills add spechatch-setup-wizard --global --ide auto
```

![Sincronización de skills y reglas en múltiples IDEs de IA](/images/agents-sync-9-ides.png)

## Skills Core (22)

- **`spechatch-driven-development`** — Flujo SDD completo (Specify → Clarify → Plan → Tasks → Verify → Sync).
- **`spechatch-context`** y **`spechatch-checkpoint`** — Orientación de inicio de sesión, salud de MCP/Incubator y verificación de rama Git.
- **`spechatch-understand`** — Explica lo implementado para cualquier spec, épica, bugfix o hotfix (enfoque técnico o de negocio).
- **`spechatch-roadmap-summarize`** — Resúmenes de sprint, release o dirección con envío opcional por webhook.
- **`spechatch-decisions`** y **`spechatch-lessons`** — Memoria institucional: Decisiones Arquitectónicas (`DEC-*`) y Lecciones Aprendidas (`LL-*`).
- **`spechatch-retro`** — Retrospectivas basadas en evidencia real (`spechatch retro`).
- **`spechatch-pull-request`** — Títulos y descripciones PR deterministas desde tu plantilla (`spechatch git pr`).
- **`spechatch-ask`** y **`spechatch-search`** — Consultas verificadas en guías oficiales (`spechatch ask`) y búsqueda BM25 local.
- **`spechatch-setup-wizard`** — Asistente interactivo sin CLI para repositorios nuevos o brownfield: escanea tu stack, genera la constitución, sincroniza skills/reglas IDE, crea specs iniciales y CI opcionales y ejecuta `doctor`.
- **`spechatch-workspace`**, **`spechatch-spec-ops`** y **`spechatch-incubator-ops`** — Gestión de workspace/packs sin CLI (`config`, `agents`, `board`, hooks), mantenimiento/recuperación de specs (`promote`, `revise`, `revalidate`, `resolve`, `sync`) y operaciones opt-in del servidor Incubator (`incubator`, `admin`, `webhook`, `secret list`).
- **`spechatch-link-spec`**, **`spechatch-release`**, **`spechatch-review`**, **`spechatch-security`**, **`spechatch-triage`**, **`spechatch-onboard`**, **`spechatch-sync-cursor`** — Enlaces externos, preparación TDLE, revisión de diffs, auditoría/sandbox, triaje, onboarding y espejo Cursor.

![Ejemplo de /spechatch-ask diferenciando Lessons Learned y Decisions](/images/skill-spechatch-ask.png)

![Ejemplo de /spechatch-understand verificando DEC-0001](/images/skill-spechatch-understand.png)

## Skills Opcionales de Metodología (12)

Instala solo las que encajen con tu equipo (`spechatch skills add <nombre>`):

- **`spechatch-planning-poker`** — Planning Poker Ágil Humano-IA con Fibonacci estricto (`1, 2, 3, 5, 8, 13, 21, ?`), revelación ciega y persistencia con `spechatch estimate`.
- **`spechatch-bdd-testing`**, **`spechatch-domain-driven-design`**, **`spechatch-architecture-design`** — BDD/Gherkin, DDD estratégico/táctico y ADRs.
- **`spechatch-hatch`** y **`spechatch-blueprint`** — Adopción brownfield y arquitectura greenfield.
- **`spechatch-code-review`**, **`spechatch-bug-triage`**, **`spechatch-safe-refactor`**, **`spechatch-security-review`**, **`spechatch-semver`**, **`spechatch-accessibility-audit`**.

## Rule Packs incluidos (20)

- **Core (4):** `spechatch-core`, `gitflow`, `quality-gate`, `release`.
- **Metodología (12):** `acceptance-criteria`, `conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`, `typed-config`.
- **Lenguajes y Tooling (4):** `python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`.

Ver también: [Guía de Retrospectivas y Planning Poker IA](/es/guides/retrospectives-and-planning-poker/) · [Compilador Universal de Agentes](/es/guides/universal-agent-compiler/)
