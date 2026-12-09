---
title: "Compilador universal de agentes"
description: "USB-C para reglas y habilidades de agentes de IA: IR canónico, matriz de compilación para 9 IDEs, gitignore_targets sin desorden, importación brownfield, guardia de deriva y Registro de Paquetes Org en Incubator."
---
> *Piénsalo como USB-C para reglas y habilidades de agentes de IA: escríbelas una vez y compílalas de forma determinista para cada IDE.*

Cada IDE de programación con IA y cada plataforma de agentes inventó su propia estructura de carpetas, extensión de archivo y dialecto de frontmatter (`.agents/rules/*.md`, `.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/*.md`, `AGENTS.md`, `.github/copilot-instructions.md` + `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md`, `.continue/rules/*.md`).

El **Compilador universal de reglas y habilidades de agentes** opcional de `spechatch` (`agents.compiler.enabled: true`) elimina esta fragmentación: redactas las reglas y habilidades del proyecto **una sola vez** en un directorio canónico, las auditas automáticamente con la puerta de seguridad de Capa 1 y las compilas de forma determinista hasta para **9 destinos de IDE**, ya sea confirmadas en Git con detección de deriva en pre-commit, o ignoradas en Git y compiladas localmente por cada desarrollador.

---

## Tabla de contenidos

1. [Pipeline de arquitectura](#1-pipeline-de-arquitectura)
2. [Configuración opcional (`agents.compiler`)](#2-configuración-opcional-agentscompiler)
3. [Formato canónico de autoría (reglas y habilidades multiarchivo)](#3-formato-canónico-de-autoría-reglas-y-habilidades-multiarchivo)
4. [Matriz de compilación de 9 IDEs y estrategia híbrida](#4-matriz-de-compilación-de-9-ides-y-estrategia-híbrida)
5. [Dos modos de equipo: confirmados frente a compilación local sin desorden](#5-dos-modos-de-equipo-confirmados-frente-a-compilación-local-sin-desorden)
6. [Migración brownfield (`spechatch agents import`)](#6-migración-brownfield-spechatch-agents-import)
7. [Distribución multirrepositorio: Registro de Paquetes Org del Incubator (`push` / `pull` / `registry`)](#7-distribución-multirrepositorio-registro-de-paquetes-org-del-incubator-push--pull--registry)
8. [Puerta de seguridad de Capa 1 y solución de problemas](#8-puerta-de-seguridad-de-capa-1-y-solución-de-problemas)

---

## 1. Pipeline de arquitectura

Cuando `agents.compiler.enabled: true`, `spechatch agents sync` unifica **los tres niveles de entrada de reglas/habilidades** en una única Representación Intermedia fuertemente tipada (`CanonicalRule` y `CanonicalSkill`), ejecuta la puerta de seguridad de Capa 1 antes de tocar el disco y emite archivos nativos deterministas mediante implementaciones acoplables de `TargetAdapter`:

<pre class="mermaid">
flowchart LR
    B["Paquetes SDD incluidos\n(spechatch-core, gitflow, ...)"] --&gt; IR["IR canónico\n(CanonicalRule / CanonicalSkill)"]
    T3["Paquetes nombrados Nivel 3\n(.spechatch/packs/ &amp; pack_dirs)"] --&gt; IR
    SRC["Fuente independiente del repo\n(agents.compiler.source_dir)"] --&gt; IR
    IR --&gt; SEC{"Puerta de seguridad Capa 1\n(secretos, Unicode bidi,\ninyección de prompts)"}
    SEC --&gt;|"high / critical"| FAIL["Abortar (0 archivos escritos)"]
    SEC --&gt;|"pass"| ADP["Registro acoplable TargetAdapter\n(9 IDEs: antigravity, cursor, claude,\ncodex, copilot, windsurf, cline, roo, continue)"]
    ADP --&gt; OUT["Archivos nativos deterministas de IDE\n(saltos LF, marcadores gestionados, cero symlinks)"]
</pre>

**Invariantes clave:**
- **Activación explícita (opt-in):** `agents.compiler.enabled` tiene como valor predeterminado `false`. Los repositorios existentes que omitan `agents.compiler` mantienen 100% intacto el comportamiento heredado de sincronización y nunca requieren `.spechatch/agents/`.
- **Precedencia:** Los archivos canónicos independientes en `agents.compiler.source_dir` sobrescriben los paquetes integrados o de Nivel 3 con el mismo `name`.
- **Salida determinista:** Las reglas se ordenan por `(priority, name)` y se emiten con saltos de línea LF (`\n`) para que macOS, Linux y Windows produzcan archivos idénticos byte a byte.
- **Sin enlaces simbólicos:** Los paquetes de habilidades multiarchivo (`scripts/`, `references/`, `assets/`) se copian de forma determinista en lugar de enlazarse simbólicamente para ofrecer compatibilidad total con Windows y con los observadores de archivos de los IDEs.

---

## 2. Configuración opcional (`agents.compiler`)

Habilita el compilador bajo `agents:` en `spechatch.project.yml`. Todas las claves existentes de `agents:` (`targets`, `skills`, `rule_packs`, `pack_dirs`, `marketplaces`) siguen funcionando perfectamente junto con `compiler:`:

| Clave | Tipo | Valor predeterminado | Descripción |
| :--- | :--- | :--- | :--- |
| `agents.compiler.enabled` | `bool` | `false` | Habilita explícitamente el Compilador universal de agentes al ejecutar `spechatch agents sync`. Cuando es `false`, la sincronización heredada de paquetes funciona sin cambios. |
| `agents.compiler.source_dir` | `str` | `".spechatch/agents"` | Directorio canónico que contiene reglas independientes del proyecto (`<source_dir>/rules/*.md`) y habilidades (`<source_dir>/skills/<name>/SKILL.md`). |
| `agents.compiler.gitignore_targets` | `bool` | `false` | Cuando es `true`, las rutas de destino generadas para IDEs se añaden de forma idempotente a `.gitignore` y cada desarrollador compila solo sus destinos preferidos mediante `SPECHATCH_AGENT_TARGETS`. |
| `agents.compiler.security_gate` | `bool` | `true` | Audita cada regla y habilidad canónica (más scripts auxiliares y referencias) en busca de secretos, Unicode oculto/bidi y patrones de inyección de prompts antes de escribir cualquier archivo de destino. |

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
    - codex
    - copilot
    - windsurf
    - cline
    - roo
    - continue
  skills:
    - spechatch-driven-development
    - spechatch-context
  rule_packs:
    - spechatch-core
    - acceptance-criteria
  pack_dirs:
    - .spechatch/packs
  compiler:
    enabled: true
    source_dir: .spechatch/agents
    gitignore_targets: false
    security_gate: true
```

Previsualiza la compilación en los 9 IDEs a la vez sin escribir ningún archivo:

```bash
spechatch agents sync \
  --targets antigravity,cursor,claude,codex,copilot,windsurf,cline,roo,continue \
  --dry-run
```

![spechatch agents sync --dry-run compilando reglas y habilidades canónicas en los 9 destinos de IDE](/images/agents-sync-9-ides.png)

---

## 3. Formato canónico de autoría (reglas y habilidades multiarchivo)

### 3.1. Reglas canónicas (`<source_dir>/rules/<name>.md`)

Coloca un archivo Markdown por regla bajo `<source_dir>/rules/` (por defecto `.spechatch/agents/rules/`). Los nombres de regla deben cumplir `^[a-z0-9][a-z0-9_-]*$`.

```markdown
---
name: python-strict-typing
kind: rule
scope: glob                   # always | glob | model | manual
globs:
  - "**/*.py"                 # obligatorio cuando scope == glob
description: Enforce strict mypy typing and pydantic-settings across Python modules
targets: [all]                # filtro opcional de destinos, p. ej. [cursor, claude] o [all]
priority: 20                  # orden entero opcional para destinos de archivo único (predeterminado: 50)
---

Always annotate function signatures with explicit Python 3.11+ type hints.
Never read `SPECHATCH_*` environment variables with raw `os.getenv`; use `get_settings()`.
```

| Ámbito (`scope`) | Significado |
| :--- | :--- |
| `always` | Siempre activo en cada turno del agente (insertado dentro de marcadores gestionados en IDEs de archivo raíz como `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`). |
| `glob` | Activado al editar archivos que coincidan con `globs:` (requiere una lista `globs` no vacía; lanza `AgentSyncError` si se omite). |
| `model` | Activado bajo demanda por el agente según `description:`. |
| `manual` | Invocado explícitamente por el desarrollador cuando lo necesita. |

### 3.2. Habilidades canónicas multiarchivo (`<source_dir>/skills/<name>/SKILL.md`)

Una habilidad puede ser un único `SKILL.md` o un directorio completo con scripts auxiliares, referencias y recursos:

```text
.spechatch/agents/skills/db-migrate/
├── SKILL.md
├── scripts/check_migration.py
└── references/postgres-patterns.md
```

```markdown
---
name: db-migrate
description: Safely generate and review Alembic database migrations
targets: [all]
---

Before running `alembic upgrade head`, execute `scripts/check_migration.py`
and verify `render_as_batch=True` for SQLite/MySQL compatibility.
```

- En **IDEs con soporte de carpetas** (`antigravity`, `cursor`, `claude`, `copilot`), `spechatch` copia de forma determinista `SKILL.md` y cada archivo de soporte no oculto (`scripts/`, `references/`, `assets/`) sin enlaces simbólicos.
- En **IDEs de archivo único / solo reglas** (`codex`, `windsurf`, `cline`, `roo`, `continue`), `spechatch` emite una entrada puntero concisa que referencia `<source_dir>/skills/<name>/SKILL.md` (y lista los archivos auxiliares) para que el agente los lea y ejecute directamente desde la fuente canónica.

---

## 4. Matriz de compilación de 9 IDEs y estrategia híbrida

| Destino (`ADAPTER_REGISTRY`) | Salida de `scope: always` | Salida de `scope: glob` / `model` / `manual` | Salida de habilidades |
| :--- | :--- | :--- | :--- |
| **`antigravity`** | `.agents/rules/<name>.md` (`trigger: always_on`) | `.agents/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.agents/skills/<name>/SKILL.md` + auxiliares copiados |
| **`cursor`** | `.cursor/rules/<name>.mdc` (`alwaysApply: true`) | `.cursor/rules/<name>.mdc` (`alwaysApply: false`, `globs`, `description`) | `.cursor/skills/<name>/SKILL.md` + auxiliares copiados |
| **`claude`** | Bloque gestionado en `CLAUDE.md` | `.claude/rules/<name>.md` (`paths:` para `glob`, `description`) | `.claude/skills/<name>/SKILL.md` + auxiliares copiados |
| **`codex`** | Bloque gestionado en `AGENTS.md` | Tabla compacta de 1 línea por regla **Scoped Rules Index** en `AGENTS.md` apuntando al `<source_dir>` canónico | Lista de punteros a habilidades en `AGENTS.md` |
| **`copilot`** | Bloque gestionado en `.github/copilot-instructions.md` | `.github/instructions/<name>.instructions.md` (`applyTo:`) | `.github/skills/<name>/SKILL.md` + auxiliares copiados |
| **`windsurf`** | `.windsurf/rules/<name>.md` (`trigger: always_on`) | `.windsurf/rules/<name>.md` (`trigger: glob \| model_decision \| manual`, `globs`) | `.windsurf/rules/spechatch-skills-index.md` |
| **`cline`** | `.clinerules/<name>.md` | `.clinerules/<name>.md` (`paths:` para `glob`, `description`) | `.clinerules/spechatch-skills-index.md` |
| **`roo`** | `.roo/rules/<name>.md` | `.roo/rules/<name>.md` (con cabecera glob `Applies to:`) | `.roo/rules/spechatch-skills-index.md` |
| **`continue`** | `.continue/rules/<name>.md` (`alwaysApply: true`) | `.continue/rules/<name>.md` (`alwaysApply: false`, `globs`, `description`) | `.continue/rules/spechatch-skills-index.md` |

### Preservación de texto escrito a mano en archivos raíz (`CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`)

En los destinos híbridos de archivo raíz, `spechatch` solo escribe dentro de marcadores gestionados:

```markdown
# Notas personalizadas de mi equipo

Cualquier texto fuera de los marcadores se conserva literalmente en cada sincronización.

<!-- spechatch:start -->
<!-- managed-by: spechatch -->
... reglas `always` compiladas ...
<!-- spechatch:end -->
```

Para evitar inflar la ventana de contexto, solo las reglas `scope: always` se insertan directamente en los archivos raíz; las reglas `glob` y `model` se emiten como archivos nativos acotados (`.claude/rules/`, `.github/instructions/`) o en una tabla índice compacta (`AGENTS.md`).

---

## 5. Dos modos de equipo: confirmados frente a compilación local sin desorden

### Modo A — Destinos confirmados + guardia de deriva (`gitignore_targets: false`, predeterminado)

Los archivos generados de IDE se confirman en Git para que cualquiera que clone el repositorio disponga de reglas de IDE operativas de inmediato.

- `spechatch agents sync` siempre compila la lista completa `agents.targets` de `spechatch.project.yml` (ignorando `SPECHATCH_AGENT_TARGETS` salvo que se pase `--targets` explícitamente) para que un desarrollador nunca elimine los archivos de IDE confirmados de otro compañero.
- **`spechatch agents check`** verifica en modo dry-run que cada archivo de destino compilado coincide con la fuente canónica (sale con `0` si está limpio, `1` listando los archivos con deriva).
- **`spechatch verify`** (y los hooks pre-commit `spechatch verify --staged`) ejecuta automáticamente la misma comprobación de deriva y emite `agent_compiler_drift` (`error` en modo `strict`, `warning` en modo `advisory`) cuando alguien edita a mano un archivo generado de IDE sin actualizar la fuente canónica.

### Modo B — Compilación local sin desorden (`gitignore_targets: true`)

Solo `spechatch.project.yml` y `.spechatch/agents/` se confirman en Git: ¡cero ruido específico de IDEs en los pull requests!

1. Habilita `gitignore_targets: true` en `spechatch.project.yml`.
2. Cada desarrollador configura una sola vez su lista personal de IDEs mediante `SPECHATCH_AGENT_TARGETS` (cargada mediante `SpechatchSettings` con precedencia estándar: flag CLI `--targets` → `.spechatch/.env` → `~/.config/spechatch/.env` → `agents.targets`):

```bash
# Alice usa Cursor + Claude Code en todos los repositorios
spechatch secret put AGENT_TARGETS cursor,claude

# Bob usa Antigravity + Copilot
spechatch secret put AGENT_TARGETS antigravity,copilot
```

3. Cuando cada desarrollador ejecuta `spechatch agents sync`, `spechatch`:
   - Compila **solo** sus destinos de IDE elegidos localmente.
   - Asegura de forma idempotente un bloque gestionado `# spechatch-agent-targets:start ... :end` en `.gitignore` cubriendo esas rutas de destino (preservando todas las entradas existentes en `.gitignore`).

---

## 6. Migración brownfield (`spechatch agents import`)

¿Ya tienes reglas escritas a mano repartidas en `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `CLAUDE.md`, `.claude/rules/*.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, `.windsurf/rules/*.md`, `.clinerules/*.md`, `.roo/rules/*.md` o `.continue/rules/*.md`?

Mígralas a `agents.compiler.source_dir` con un solo comando no destructivo:

```bash
# 1. Previsualiza qué se omitirá, deduplicará e importará (0 archivos escritos)
spechatch agents import --dry-run

# 2. Importa reglas no gestionadas y habilidades multiarchivo en .spechatch/agents/{rules,skills}
spechatch agents import
# (Opcional: restringe a un solo IDE con --from cursor|claude|copilot|antigravity|windsurf|cline|roo|continue)

# 3. Compila de forma determinista en todos los destinos configurados y verifica cero derivas
spechatch agents sync --force
spechatch agents check
```

**Salvaguardas de migración integradas:**
- **Omite archivos `<!-- managed-by: spechatch -->`** para que las reglas SDD incluidas no se reimporten como reglas personalizadas independientes.
- **Deduplica reglas reflejadas** entre IDEs (mismo nombre normalizado o cuerpo idéntico por SHA-256) en un único archivo canónico.
- **Normaliza nombres de archivo arbitrarios a slug** (p. ej., `Python Style.mdc` → `python-style.md`).
- **Nunca sobrescribe archivos canónicos existentes** salvo que se pase `--force` (`skipped_existing`).
- **Ejecuta la puerta de seguridad de Capa 1** antes de escribir un solo archivo.

![spechatch agents import --dry-run mostrando omisión de archivos gestionados, deduplicación entre IDEs e importaciones canónicas planificadas](/images/agents-import-dry-run.png)

---

## 7. Distribución multirrepositorio: Registro de Paquetes Org del Incubator (`push` / `pull` / `registry`)

Los equipos que operan un servidor Incubator compartido de `spechatch` (PostgreSQL/Neon, MySQL/MariaDB o SQLite) pueden publicar paquetes de reglas y habilidades versionados a nivel de organización una sola vez y descargarlos en cada repositorio de la empresa sin infraestructura adicional.

### Publicar un paquete (`maintainer`, `owner` o `superuser`)

```bash
# Empaqueta .spechatch/packs/acme-security/ (o pasa --dir path/to/pack),
# ejecuta las puertas de seguridad de Capa 1 local y en servidor, y guarda con SHA-256 determinista
spechatch agents push acme-security \
  --version 1.0.0 \
  --description "Org security & API guardrails"
```

### Descubrir y descargar paquetes (cualquier miembro autenticado del equipo)

```bash
# Lista los últimos paquetes org publicados (o pasa --all-versions)
spechatch agents registry

# Descarga en .spechatch/packs/acme-security/ de otro repo,
# verifica SHA-256 + puerta de seguridad local, registra .spechatch-source.json
# y compila de inmediato para cada IDE configurado con --sync
spechatch agents pull acme-security --sync
```

> **Resumen RBAC (`SPECHATCH_AUTH_ENABLED=true`):**
> - `viewer` / `developer`: puede listar (`GET /api/spechatch/v1/orgs/packs`) y descargar (`GET /api/spechatch/v1/orgs/packs/{name}`).
> - `maintainer` / `owner` / `superuser`: puede publicar (`POST /api/spechatch/v1/orgs/packs`).
> - `superuser`: puede eliminar una versión publicada del paquete (`DELETE /api/spechatch/v1/orgs/packs/{name}/{version}`).

### Sinergia con marketplaces comunitarios

Además de los paquetes privados de tu organización en el Incubator, puedes buscar e instalar habilidades bajo demanda desde repositorios públicos de GitHub (como `anthropics/skills`, `vercel-labs/agent-skills` o `sickn33/agentic-awesome-skills`) con auditoría de seguridad automática previa a la instalación:

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search contra sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 8. Puerta de seguridad de Capa 1 y solución de problemas

Cuando `agents.compiler.security_gate: true` (el valor predeterminado), **cada** regla canónica, habilidad `SKILL.md` y script/referencia auxiliar UTF-8 se audita **antes de escribir ningún archivo** (en `agents sync`, `agents import`, `agents push` y `agents pull`):

| Comprobación | Severidad | Efecto |
| :--- | :--- | :--- |
| Caracteres de control Unicode ocultos / bidireccionales (`U+202E`, zero-width joiners, etc.) | `critical` | Aborta con `AgentSyncError` (o HTTP `400` en servidor); cero archivos escritos |
| Secretos filtrados (claves API, claves privadas, tokens, credenciales de BD) | `critical` / `high` | Aborta con `AgentSyncError` / HTTP `400`; cero archivos escritos |
| Frases de anulación por inyección de prompts o exfiltración de secretos | `high` | Aborta con `AgentSyncError` / HTTP `400`; cero archivos escritos |
| Patrones inseguros de tuberías shell `curl \| sh` / `wget \| bash` | `medium` | Reportado en auditoría; no bloquea de forma estricta salvo que se eleve |

*(Los ejemplos intencionales de documentación pueden excluirse en una línea específica con `<!-- spechatch-ignore -->`.)*

### Solución de problemas frecuentes

- **`agents sync` no compiló `.spechatch/agents/`:** Confirma que `agents.compiler.enabled: true` está configurado en `spechatch.project.yml` (es explícitamente opcional y su valor predeterminado es `false`).
- **`Canonical rule '...' has scope 'glob' without 'globs'`:** Añade una lista `globs: ["**/*.py"]` no vacía al frontmatter de la regla, o cambia `scope` a `always` / `model` / `manual`.
- **`Checksum mismatch for org pack`:** El SHA-256 recalculado de la carga descargada no coincidió con `content_sha256`; no se escribió ningún archivo. Vuelve a publicar o inspecciona la integridad del proxy/transporte.
- **`agent_compiler_drift` durante `spechatch verify`:** Se editó a mano un archivo de destino de IDE generado en modo confirmado (`gitignore_targets: false`). Edita en su lugar el archivo canónico en `agents.compiler.source_dir` y vuelve a ejecutar `spechatch agents sync`.

---

## Próximos pasos

- **[Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)** — Explora el catálogo de 31 paquetes, busca en marketplaces públicos y conecta el servidor MCP de 19 herramientas.
- **[Referencia de configuración `spechatch.project.yml`](/es/guides/project-config-reference/)** — Referencia completa del esquema para cada ajuste del proyecto.
- **[Referencia completa de la CLI](/es/guides/cli-reference/)** — Referencia exhaustiva de flags para `spechatch agents {sync,check,import,push,pull,registry,market}`.
