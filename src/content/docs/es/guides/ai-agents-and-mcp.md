---
title: "Agentes de IA y MCP nativo"
description: "Sincroniza 47 paquetes de skills y reglas en Antigravity, Cursor, Claude Code, Codex y Copilot, crea paquetes propios y conecta el servidor MCP nativo."
---
`spechatch` trata a los agentes de programación de IA como compañeros de equipo de primera clase combinando **habilidades y paquetes de reglas versionados** (sincronizados en 5 IDEs) con un **servidor nativo de Model Context Protocol (MCP)** que expone 11 herramientas SDD y 3 recursos en vivo.


---

## 1. Explora y habilita el catálogo de agentes de 3 niveles

`spechatch` incluye **47 paquetes integrados** (28 habilidades + 19 paquetes de reglas) localizados en 5 idiomas (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`):

- **Core:** Habilidades del flujo SDD (`spechatch-driven-development`, `spechatch-context`, `spechatch-checkpoint`, `spechatch-sync-cursor`, `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions`, `spechatch-lessons`, `spechatch-retro`, `spechatch-ask`, `spechatch-search`, `spechatch-link-spec`, `spechatch-release`, `spechatch-review`, `spechatch-security`, `spechatch-triage`, `spechatch-onboard`) y salvaguardas (`spechatch-core`, `gitflow`, `quality-gate`, `release`).
- **Nivel 1 — Metodología:** `spechatch-code-review`, `spechatch-bug-triage`, `spechatch-safe-refactor`, `spechatch-security-review`, `spechatch-semver`, `spechatch-architecture-design`, `spechatch-accessibility-audit`, `spechatch-bdd-testing`, `spechatch-domain-driven-design`, `spechatch-hatch`, además de paquetes de reglas (`conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `acceptance-criteria`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`).
- **Nivel 2 — Herramientas:** Paquetes detectados según el stack (`python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`).
- **Nivel 3 — Personalizado / Equipo:** Directorio local `.spechatch/packs/` o directorios compartidos del equipo configurados en `agents.pack_dirs`.

```bash
# Explora el catálogo completo (o filtra con --tier core|methodology|tooling|custom)
spechatch agents catalog

# Habilita paquetes en spechatch.project.yml y sincroniza de inmediato
spechatch agents add spechatch-code-review acceptance-criteria clean-code python-uv --sync

# Previsualiza diffs antes de escribir
spechatch agents sync --diff
```

![Salida de spechatch agents catalog mostrando las 29 habilidades y paquetes de reglas incluidos](/images/agents-catalog.png)

### Destinos de IDE / agentes soportados

Configura `agents.targets` en `spechatch.project.yml` para reflejar archivos gestionados automáticamente en cualquier combinación de:

| Destino | Rutas generadas |
| :--- | :--- |
| `antigravity` | `.agents/skills/*/SKILL.md`, `.agents/rules/*.md` |
| `cursor` | `.cursor/rules/*.mdc` |
| `claude` | `.claude/skills/*/SKILL.md`, bloque gestionado en `CLAUDE.md` |
| `codex` | Bloque gestionado en `AGENTS.md` |
| `copilot` | `.github/skills/*/SKILL.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` |

> **No destructivo por diseño:** `spechatch` solo actualiza archivos que contienen `<!-- managed-by: spechatch -->` y nunca sobrescribe tus reglas escritas a mano salvo que pases `--force`.

---

## 2. Crea paquetes personalizados / de equipo de Nivel 3

Coloca las habilidades y reglas personalizadas de tu organización en `.spechatch/packs/` (o en cualquier directorio listado en `agents.pack_dirs`):

```text
.spechatch/packs/
├── skills/
│   └── api-design/
│       └── SKILL.md
└── rules/
    └── logging-standards.md
```

Los paquetes personalizados soportan los marcadores `{{project}}`, `{{specs_dir}}` y `{{locale}}`, pueden sobrescribir paquetes integrados y se reflejan automáticamente en todos los `agents.targets` configurados cuando ejecutas `spechatch agents sync`.

### Instalación de habilidades desde repositorios públicos de GitHub y marketplaces (`spechatch agents market`)

Descubre e instala paquetes `SKILL.md` mantenidos por la comunidad o por tu organización directamente en `.spechatch/packs/skills/<name>/` con **escaneo automático de seguridad de Capa 1 previo a la instalación** (bloquea caracteres Unicode ocultos tipo "Rules File Backdoor" y secretos filtrados antes de escribir nada en disco) y seguimiento de procedencia en `.spechatch-source.json`:

```bash
# Lista las habilidades en cualquier repositorio público de GitHub (descarga de tarball — evita límites de la API REST)
spechatch agents market list anthropics/skills

# Busca en los agents.marketplaces configurados (o en repos --source ad-hoc / índices JSON)
spechatch agents market search "pdf" --source anthropics/skills

# Escanea por seguridad, instala en .spechatch/packs/skills/, habilita en la config y sincroniza a todos los IDEs
spechatch agents market install anthropics/skills pdf --sync

# Vuelve a descargar y reescanear las habilidades de marketplace instaladas
spechatch agents market update --sync
```

![Salida de spechatch agents market search mostrando habilidades coincidentes con comandos de instalación listos para copiar](/images/agents-market-search.png)

---

## 3. Sobrescritura de plantillas específicas del proyecto (`.spechatch/templates/`)

Tanto los comandos de la CLI (`spechatch new`, `spechatch constitute`, `spechatch create blueprint`) como los agentes de IA que llaman a MCP (`spechatch_new_spec`) utilizan automáticamente **plantillas Markdown específicas del proyecto** siempre que coloques archivos de sobrescritura bajo `paths.templates_dir` (por defecto: `.spechatch/templates/`).

> **Amigable con Git por diseño:** `.spechatch/.gitignore` ignora automáticamente `.spechatch/.env` (secretos locales) mientras mantiene `.spechatch/templates/` y `.spechatch/packs/` listos para confirmar en git para que todo tu equipo y cada agente de IA compartan exactamente las mismas plantillas.

### Estructura de directorios y resolución de sobrescrituras

```text
.spechatch/templates/
├── constitution.md              # Sobrescribe `spechatch constitute`
├── blueprint.md                 # Sobrescribe `spechatch create blueprint`
├── bugfix.md                    # Sobrescribe el tipo de archivo único `bugfix`
├── hotfix.md                    # Sobrescribe el tipo de archivo único `hotfix`
├── brainstorm.md                # Sobrescribe el tipo de archivo único `brainstorm`
├── epic/
│   └── EPIC.md                  # Sobrescribe el tipo multiartefacto `epic`
└── spec/
    ├── specification.md         # Sobrescribe `spec` -> specification.md
    ├── plan.md                  # Sobrescribe `spec` -> plan.md
    └── tasks.md                 # Sobrescribe `spec` -> tasks.md
```

Cualquier archivo que omitas recurre limpiamente a la plantilla localizada integrada de `spechatch`, de modo que puedes sobrescribir solo `.spechatch/templates/spec/specification.md` sin tener que mantener copias de `plan.md` o `tasks.md`.

### Tokens de marcadores seguros

`spechatch` utiliza sustitución segura de cadenas (funcionan tanto `{{token}}` como `{token}`, mientras las llaves de JSON/código quedan intactas):

| Tipo de plantilla | Marcadores soportados |
| :--- | :--- |
| **Especificaciones, épicas y tipos de archivo único** (`spec/`, `epic/`, `<kind>.md`) | `{{id}}`, `{{kind}}`, `{{title}}`, `{{status}}`, `{{created}}`, `{{updated}}`, `{{epic_id}}`, `{{version}}` |
| **Constitución** (`constitution.md`) | `{{project}}`, `{{languages}}`, `{{frameworks}}`, `{{mode}}`, `{{date}}` |
| **Blueprint** (`blueprint.md`) | `{{name}}`, `{{slug}}`, `{{project}}`, `{{date}}` |

Ejemplo personalizado de `.spechatch/templates/bugfix.md`:

```markdown
# {{id}} — {{title}}

## 1. Reproduction Steps
- [ ] Minimal failing test added

## 2. Root Cause Analysis
[NEEDS CLARIFICATION: describe root cause]

## 3. Acceptance Criteria
- [ ] **AC-1:** **GIVEN** ..., **WHEN** ..., **THEN** ...
```

*(El frontmatter YAML se genera y gestiona automáticamente por `spechatch`; escribe solo el cuerpo Markdown en tu plantilla de sobrescritura.)*

---

## 4. Conecta el servidor MCP nativo (extra `[mcp]`)

El servidor MCP nativo permite a los agentes generar especificaciones, verificar derivas, sincronizar roadmaps, ejecutar pruebas, incrementar versiones y coordinarse con el Incubator mediante JSON estructurado, sin análisis frágil de salida de shell.

### Recursos (3) y herramientas (11 en `full` / 5 en `core`)

- **Recursos:** `spechatch://constitution`, `spechatch://roadmap`, `spechatch://config`
- **Perfil `full` (predeterminado, 11 herramientas — todas funcionan localmente):** `spechatch_context` *(contexto + `list_only` y prioridad `touched_files`)*, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify` *(`verify` / `inspect` / `all`)*, `spechatch_roadmap_sync`, `spechatch_spec_lifecycle` *(`step` / `claim` / `release` / `revise` / `promote`)*, `spechatch_epic` *(`status` / `next` — progreso local y disponibilidad `depends_on`; los bloqueos multiagente requieren Incubator)*, `spechatch_doctor` *(diagnóstico workspace + healthcheck `remote_only`)*, `spechatch_security` *(`audit` / `scan` / `all`)*, `spechatch_test_run`, `spechatch_version` *(`show` / `bump`)*
- **Perfil `core` opcional (`--profile core` o `SPECHATCH_MCP_PROFILE=core`, 5 herramientas):** Expone solo las 5 herramientas SDD esenciales (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_verify`, `spechatch_roadmap_sync`) más los 3 recursos para reducir el consumo de tokens de esquema en modelos más pequeños o rápidos. Pasa `"args": ["mcp", "--profile", "core"]` en la configuración MCP de tu IDE para activarlo.
- **Priorización de decisiones por archivo (`touched_files`):** Los agentes pueden pasar `touched_files: ["src/billing/invoice.py"]` a `spechatch_context` (con o sin `spec_id`) para que las decisiones arquitectónicas activas coincidentes se anoten con `matches_spec_scope: true` y aparezcan primero.


### Ejemplos de configuración de clientes

Instala una sola vez la CLI global con el extra MCP mediante `uv tool install "spechatch[mcp]"` (para que el binario `spechatch` esté en tu `PATH`), y configura tu IDE para lanzar `spechatch mcp` directamente:

#### Local al proyecto — Cursor (`.cursor/mcp.json`) y Claude Code (`.mcp.json`)

```json
{
  "mcpServers": {
    "spechatch": {
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### VS Code / GitHub Copilot (`.vscode/mcp.json`)

```json
{
  "servers": {
    "spechatch": {
      "type": "stdio",
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### Plugin de espacio de trabajo de Antigravity (`.agents/plugins/spechatch/`)

Crea `plugin.json` (`{"name": "spechatch"}`) y `mcp_config.json`:

```json
{
  "mcpServers": {
    "spechatch": {
      "command": "spechatch",
      "args": ["mcp"]
    }
  }
}
```

#### Codex CLI (`.codex/config.toml`)

```toml
[mcp_servers.spechatch]
command = "spechatch"
args = ["mcp"]
```

> **Consejo (macOS / IDEs de escritorio):** Las aplicaciones de escritorio a menudo no heredan el `PATH` de tu shell. Usa la ruta absoluta obtenida con `which spechatch` (p. ej. `/Users/<you>/.local/bin/spechatch`) en configuraciones MCP globales. Si estás desarrollando en un virtualenv local sin instalación global, puedes usar alternativamente `"command": "uv"` con `"args": ["run", "--extra", "mcp", "spechatch", "mcp"]`.

---

## 5. Habilita la sincronización automática con el Incubator (`SPECHATCH_INCUBATOR_AUTO_SYNC`)

Cuando utilices un servidor Incubator, habilita la sincronización automática una sola vez para que tanto los comandos de la CLI como las herramientas MCP se mantengan sincronizados con tu registro remoto (con respaldo local transparente si estás sin conexión):

```bash
spechatch secret put INCUBATOR_AUTO_SYNC true
```

En la práctica, tu agente de IA ejecuta ahora todo el ciclo SDD de principio a fin: verifica especificaciones, regenera `CHANGELOG.md`, sincroniza `ROADMAP.md` con Neon, ejecuta pruebas mediante `spechatch_test_run` y se detiene en los puntos de control de aprobación humana:

![Agente de IA ejecutando el flujo completo de verificación SDD, sincronización de roadmap y atribución de pruebas](/images/agent-sdd-workflow.png)

---

## 6. Compilador universal de agentes (`agents.compiler`, opcional)

*Piénsalo como USB-C para reglas y habilidades de agentes de IA: escríbelas una vez y compílalas de forma determinista para cada IDE.*

> **Guía completa en profundidad:** Consulta **[Compilador universal de reglas y habilidades de agentes](/es/guides/universal-agent-compiler/)** para ver el diagrama de arquitectura del pipeline, la referencia del frontmatter canónico, la matriz completa de compilación para 9 IDEs, los modos confirmados frente a cero desorden `gitignore_targets: true`, importación brownfield, RBAC del Registro de Paquetes Org del Incubator y solución de problemas de la puerta de seguridad.

Cuando desees un único directorio canónico de autoría (`.spechatch/agents/{rules,skills}`) compilado hasta para **9 destinos de IDE** (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, `windsurf`, `cline`, `roo`, `continue`), actívalo mediante `agents.compiler` en `spechatch.project.yml`:

```yaml
agents:
  targets: [antigravity, cursor, claude, codex, copilot, windsurf, cline, roo, continue]
  compiler:
    enabled: true                   # activación explícita (por defecto: false)
    source_dir: .spechatch/agents   # carpeta canónica {rules,skills}
    gitignore_targets: false        # true = cero archivos de IDE en Git (cada dev configura SPECHATCH_AGENT_TARGETS)
    security_gate: true             # puerta de Capa 1 contra secretos / Unicode oculto / inyección de prompts
```

### Importación de reglas brownfield existentes (`spechatch agents import`)

Migrar un repositorio que ya tiene archivos escritos a mano en `.cursor/rules/*.mdc`, `.agents/rules/*.md`, `.claude/rules/*.md`, `.github/instructions/*.instructions.md` o `.windsurf/rules/*.md` requiere un solo comando. `spechatch agents import` omite automáticamente archivos con `<!-- managed-by: spechatch -->`, deduplica reglas reflejadas en varios IDEs y ejecuta la puerta de seguridad de Capa 1 antes de escribir:

```bash
# Previsualiza qué se omitirá, deduplicará e importará
spechatch agents import --dry-run

# Importa en .spechatch/agents/{rules,skills}
spechatch agents import

# Compila de forma determinista a cada IDE configurado y verifica cero derivas
spechatch agents sync
spechatch agents check
```

![spechatch agents import --dry-run mostrando omisión de archivos gestionados, deduplicación entre IDEs e importaciones canónicas planificadas](/images/agents-import-dry-run.png)

### Compartir paquetes entre repositorios (`spechatch agents push` / `pull` / `registry`)

Los equipos que ejecutan un servidor Incubator compartido pueden publicar paquetes versionados a nivel de organización una sola vez (`maintainer+`/`superuser`) y descargarlos en cualquier repositorio con verificación de suma de comprobación SHA-256 + seguridad de Capa 1:

```bash
# Publica un paquete canónico desde .spechatch/packs/acme-security/ al Incubator
spechatch agents push acme-security --version 1.0.0 --description "Org security rules"

# Lista los paquetes de la organización publicados en el Incubator
spechatch agents registry

# Descarga en otro repositorio y compila de inmediato para todos los IDEs configurados
spechatch agents pull acme-security --sync
```

### Búsqueda en marketplaces comunitarios (p. ej., `sickn33/agentic-awesome-skills`)

También puedes buscar bajo demanda en cualquier repositorio público de habilidades en GitHub mediante `--source` (sin sobrecargar tu búsqueda predeterminada):

```bash
spechatch agents market search --source sickn33/agentic-awesome-skills fastapi
```

![spechatch agents market search contra sickn33/agentic-awesome-skills](/images/agents-market-sickn33.png)

---

## 6. Sandboxes de SO Sin Tokens y Puente MCP (`E-0007`)

Las reglas en prompts como *"nunca leas `~/.ssh` ni `.env`"* consumen tokens de contexto en cada turno y solo se aplican de forma blanda. SpecHatch permite trasladar esos límites a **archivos de sandbox sin tokens aplicados por el SO y el IDE**, manteniendo `spechatch mcp` como puente en el host para la sincronización con Incubator:

```bash
# 1. Configura la política canónica de sandbox desde la CLI (con autocompletado de shell)
spechatch config set sandbox.enabled true
spechatch config add sandbox.targets claude-code cursor codex jetbrains vscode
spechatch config set sandbox.network.mode allowlist
spechatch config add sandbox.network.allowed_domains pypi.org github.com

# 2. Previsualiza diffs y compila archivos nativos de sandbox/ignore para tus IDEs (cero tokens de prompt)
spechatch sandbox compile --dry-run
spechatch sandbox compile

# 3. Verifica cero derivas, requisitos del SO y seguridad de la configuración sandbox
spechatch sandbox compile --check
spechatch security audit --category workspace
spechatch doctor --skip-remote
```

- **Destinos locales del repositorio:** `.claude/settings.json` (`claude-code`), `.cursor/sandbox.json` (`cursor`), `.codex/config.toml` (`codex`), `.aiignore` (`jetbrains` — más `--global` opcional `~/.junie/allowlist.json`) y `.vscode/settings.json` (`vscode`).
- **Google Antigravity:** Antigravity mantiene intencionalmente su sandbox de terminal fuera del repositorio para que repositorios no confiables no puedan debilitarla. Configúrala globalmente en `~/.gemini/antigravity-cli/settings.json` (`enableTerminalSandbox: true`) o por proyecto en la interfaz de Antigravity en **Settings > Projects**, y sigue usando `spechatch mcp` para que la sincronización con Incubator funcione incluso desde terminales sandbox sin red.

---

## Próximos pasos

- **[Configuración del servidor Incubator](/es/guides/incubator-setup/)** — Despliega el servidor Incubator multiproyecto compartido con RBAC e IDs atómicos.
- **[Webhooks y notificaciones](/es/guides/webhooks-and-notifications/)** — Enruta eventos en tiempo real de agentes y del ciclo de vida de especificaciones a Slack, Discord o Teams.
