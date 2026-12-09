---
title: "Guía completa paso a paso"
description: "Recorrido lineal en 8 etapas desde la instalación inicial, autocompletado de shell (macOS/Linux/Windows), blueprints, spechatch config, habilidades/reglas principales y configuración de MCP hasta una funcionalidad verificada y publicada."
---
> **Para quién es esta guía:** Ingenieros y equipos que adoptan el Desarrollo Guiado por Especificaciones (SDD) con agentes de programación de IA (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo Code, Continue) y desean un recorrido claro y lineal desde una instalación nueva hasta un lanzamiento verificado y versionado.

> **Referencias complementarias:** [Primeros pasos](/es/guides/getting-started/) · [Compilador universal de agentes](/es/guides/universal-agent-compiler/) · [Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/) · [Referencia de `spechatch.project.yml`](/es/guides/project-config-reference/) · [Configuración del servidor Incubator](/es/guides/incubator-setup/) · [Referencia de la CLI](/es/guides/cli-reference/)

---

## El ciclo de 8 etapas de un vistazo

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/step-by-step-walkthrough.mp4" type="video/mp4" />
</video>

A lo largo de esta guía llevaremos una funcionalidad realista — **Add API Rate Limiting** — desde una configuración vacía hasta un lanzamiento verificado y versionado. Cada etapa se construye directamente sobre la anterior y **no se requiere base de datos ni servidor** (las etapas 1–8 funcionan 100% en local en Git; escalar al Incubator de equipo es un complemento opcional al final).

<pre class="mermaid">
flowchart LR
    S1["1. Instalar e inicializar\n(init, constitute, blueprint)"] --&gt; S2["2. Configurar vía CLI\n(spechatch config)"]
    S2 --&gt; S3["3. Instalar habilidades/reglas\ny conectar MCP"]
    S3 --&gt; S4["4. Redactar especificación\n(new spec + AC BDD)"]
    S4 --&gt; S5["5. Clarificar y aprobar\n(clarify, inspect, control humano)"]
    S5 --&gt; S6["6. Implementar con agente\n(contexto MCP + step)"]
    S6 --&gt; S7["7. Verificar y asegurar\n(hooks, verify, security, test)"]
    S7 --&gt; S8["8. Publicar y escalar\n(version, roadmap, changelog)"]
</pre>

---

## Etapa 1 — Instala, configura el autocompletado de shell e inicializa el repositorio

### 1.1. Instala `spechatch`

`spechatch` requiere **Python 3.11+**. Instalarlo con `[mcp]` te ofrece la CLI independiente más el servidor MCP local de 19 herramientas (añade `incubator,mysql` si también planeas ejecutar el servidor FastAPI Incubator opcional más adelante):

```bash
# Recomendado: CLI global aislada mediante uv
uv tool install "spechatch[mcp]"

# O con todos los extras opcionales (servidor Incubator + MCP + MySQL)
uv tool install "spechatch[incubator,mcp,mysql]"

# Verifica la instalación
spechatch --version
```

### 1.2. Configura el autocompletado de shell y páginas `man` (macOS, Linux, Windows)

Configurar el autocompletado nativo con Tab lleva 10 segundos y completa cada subcomando, flag, valor enumerado (`--lang`, `--phase`, `--transport`) y cada **ID de especificación/épica activo** de tu carpeta `specs/`.

#### macOS (`zsh` predeterminado, o `bash` / `fish`)

```bash
# zsh (predeterminado en macOS) — instala ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Asegúrate de que ~/.zsh/completions esté en tu fpath (añade una vez a ~/.zshrc):
#   fpath=(~/.zsh/completions $fpath)
#   autoload -Uz compinit && compinit
# O actívalo dinámicamente sin archivos:
#   eval "$(spechatch completion zsh)"

# Opcional: instala páginas man nativas de Unix (para que funcionen `man spechatch` y `man spechatch-config`)
spechatch man --install
```

#### Linux (`bash` / `zsh` / `fish`)

```bash
# bash — instala ~/.local/share/bash-completion/completions/spechatch
spechatch completion bash --install

# fish — instala ~/.config/fish/completions/spechatch.fish
spechatch completion fish --install

# zsh — instala ~/.zsh/completions/_spechatch
spechatch completion zsh --install

# Opcional: instala páginas man nativas de Unix
spechatch man --install
```

#### Windows (`PowerShell`)

```powershell
# Instala el script de autocompletado e imprime la línea de importación para $PROFILE
spechatch completion powershell --install
```

Reinicia tu terminal (o ejecuta `source ~/.zshrc` / `source ~/.bashrc`) y pulsa `Tab` después de `spechatch ` para verificarlo.

### 1.3. Opcional (proyectos greenfield / iniciativas grandes): Redacta un plano arquitectónico (Blueprint)

Antes de crear especificaciones individuales para un sistema nuevo o un gran cambio de arquitectura, captura la visión de alto nivel, los límites de dominio, los requisitos no funcionales y los compromisos del sistema en un **Blueprint**.

> **Por qué importan los blueprints:** Las especificaciones están acotadas intencionalmente a cortes verticales entregables (de horas a días). Un blueprint se sitúa *por encima* de épicas y especificaciones: ofrece a humanos y agentes de IA un contexto arquitectónico compartido antes de descomponer el trabajo en `E-0001` y `000001`, evitando diseños contradictorios entre especificaciones. `spechatch create blueprint` funciona incluso **antes** de `spechatch init`.

```bash
# Genera ./api-gateway-blueprint.md usando la plantilla integrada
spechatch create blueprint --name "API Gateway"

# Opcional: ruta de salida o idioma personalizados
spechatch create blueprint --name "API Gateway" --output docs/architecture-blueprint.md
spechatch --lang it-IT create blueprint --name "API Gateway"
```

#### Sobrescribir la plantilla del Blueprint

`spechatch create blueprint` resuelve las plantillas en estricto orden de precedencia:

1. **Flag explícito de la CLI:** `--template path/to/custom-blueprint.md`
2. **Sobrescritura local del proyecto:** `.spechatch/templates/blueprint.md` (o `<paths.templates_dir>/blueprint.md`)
3. **Plantilla localizada integrada:** blueprint incluido en `en-US`, `it-IT`, `es-ES`, `fr-FR` o `de-DE`

Cualquier plantilla personalizada puede usar cuatro tokens integrados:

| Token | Valor sustituido |
| :--- | :--- |
| `{{name}}` | El valor de `--name` (p. ej., `API Gateway`) |
| `{{slug}}` | Slug válido para URL/archivo (p. ej., `api-gateway`) |
| `{{project}}` | Slug del proyecto en `spechatch.project.yml` (o nombre del directorio) |
| `{{date}}` | Fecha ISO de hoy (`YYYY-MM-DD`) |

```bash
# Usa una plantilla personalizada puntual (pasa --force para sobrescribir un archivo existente)
spechatch create blueprint --name "API Gateway" \
  --template .spechatch/templates/rfc-blueprint.md \
  --force
```

### 1.4. Inicializa tu repositorio y genera la constitución

Ejecuta `--scan` en la raíz de tu repositorio para que `spechatch` detecte tu pila tecnológica, ejecutores de pruebas y puntos de entrada de `Makefile`/`justfile`:

```bash
# 1. Crea spechatch.project.yml (añade --auto-packs para habilitar automáticamente los paquetes de reglas del lenguaje detectado)
spechatch init --scan --auto-packs

# 2. Crea salvaguardas de ingeniería de Fase 0 basadas en tu código real
spechatch constitute --scan

# 3. Configura tu identificador de autor predeterminado para nuevas especificaciones (guardado en ~/.config/spechatch/.env, chmod 0600)
spechatch secret put AUTHOR your-handle

# 4. Verifica el estado del espacio de trabajo sin conexión
spechatch doctor --skip-remote
```

> **Por qué importa `specs/constitution.md`:** Cada agente de IA lee tu constitución *antes* de escribir código. Coloca aquí una sola vez tus reglas no negociables (p. ej., «usa `uv run`, nunca `python` directamente», «lee siempre las variables de entorno mediante `pydantic-settings`») para no tener que repetirlas nunca en los prompts.

---

## Etapa 2 — Configura de forma segura vía CLI (`spechatch config`)

En lugar de editar a mano `spechatch.project.yml` arriesgándote a erratas o fallos de esquema, usa **`spechatch config`**: cada modificación se valida contra el esquema completo Pydantic `ProjectConfig` (incluida la detección estricta de claves desconocidas) **antes de tocar el disco**.

```bash
# Habilita el compilador universal opcional de reglas y habilidades de agentes
spechatch config set agents.compiler.enabled true

# Elige qué IDEs de IA utiliza tu equipo (deduplica automáticamente)
spechatch config add agents.targets cursor claude copilot

# Previsualiza un cambio sin escribir en disco
spechatch config set mode strict --dry-run

# Inspecciona un subárbol específico en YAML o JSON
spechatch config show --section agents.compiler
spechatch config get agents.targets --json

# Valida todo el archivo (detecta errores de esquema Y claves mal escritas)
spechatch config validate
```

> **Consejo:** ¿Necesitas editar una entrada de mapa dinámica como un ejecutor de pruebas? Usa `spechatch config set tests.runners.pytest.command "uv run pytest {targets} --junitxml={report}"`, y elimínala en cualquier momento con `spechatch config unset tests.runners.pytest`.

---

## Etapa 3 — Instala habilidades y reglas principales de SpecHatch, compila a tus IDEs y conecta MCP

Este es el paso que enseña a tus agentes de programación de IA **cómo seguir el Desarrollo Guiado por Especificaciones** en tu repositorio.

### 3.1. Descubre y habilita las habilidades y reglas SDD principales de SpecHatch

`spechatch` incluye habilidades SDD integradas (`spechatch-driven-development`, `spechatch-context`, `spechatch-sync-cursor`) y paquetes de reglas (`spechatch-core`, `acceptance-criteria`, `gitflow`, más paquetes por lenguaje).

```bash
# 1. Lista todas las habilidades, paquetes de reglas y destinos de IDE disponibles
spechatch agents list

# 2. Habilita los paquetes de reglas SDD principales en spechatch.project.yml
spechatch config add agents.rule_packs spechatch-core acceptance-criteria gitflow
```

### 3.2. Opcional: Añade reglas personalizadas del proyecto una sola vez (formato canónico)

Con `agents.compiler.enabled: true`, coloca reglas específicas del repositorio una vez bajo `.spechatch/agents/rules/` (p. ej., `.spechatch/agents/rules/api-conventions.md`):

```markdown
---
name: api-conventions
kind: rule
scope: glob
globs:
  - "src/api/**/*.py"
description: Enforce FastAPI router conventions and typed Pydantic response schemas
priority: 20
---

Every API endpoint must declare an explicit `response_model` and return structured JSON errors.
```

### 3.3. Compila e instala habilidades/reglas en tu(s) IDE(s)

Ejecuta `spechatch agents sync` para pasar la **puerta de seguridad de Capa 1** (bloqueando secretos filtrados, Unicode bidireccional e inyecciones de prompts) y compilar todos los paquetes SDD incluidos más tus reglas canónicas personalizadas en cada destino de IDE configurado (`.cursor/rules/*.mdc`, `CLAUDE.md` + `.claude/rules/`, `AGENTS.md`, `.github/copilot-instructions.md`, `.windsurf/rules/`, `.clinerules/`, `.roo/rules/`, `.continue/rules/`, `.agents/rules/`):

```bash
# Previsualiza qué se escribirá (0 archivos modificados)
spechatch agents sync --dry-run

# Compila e instala en todos los destinos de IDE configurados
spechatch agents sync
```

*(Si prefieres el modo heredado sin compilador, `spechatch skills sync` y `spechatch rules sync` instalan las habilidades y reglas principales directamente.)*

### 3.4. Conecta el servidor MCP nativo de 19 herramientas (`spechatch mcp`)

> **¿Necesito un servidor Incubator antes de configurar MCP?**
> **No — configura `spechatch mcp` ahora mismo.** El servidor MCP funciona **100% de forma independiente por defecto**: se ejecuta localmente sobre `stdio` directamente contra tu repositorio Git sin necesidad de base de datos ni servidor. Todas las herramientas SDD locales (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_inspect`, `spechatch_step`, `spechatch_verify`, `spechatch_roadmap_sync`, `spechatch_promote`, `spechatch_doctor`, `spechatch_version`, `spechatch_security_*`, `spechatch_test_run`) funcionan de inmediato.
> Si añades un Incubator de equipo más adelante (Etapa 8), **nunca tendrás que tocar la configuración MCP de tu IDE**: solo guarda `URL` y `API_KEY` con `spechatch secret put` y el mismo servidor MCP desbloquea automáticamente los IDs atómicos remotos, los arrendamientos y la ingesta de estado de pruebas.

Añade `spechatch` a la configuración MCP de tu IDE (Cursor `.cursor/mcp.json`, Claude Code `.mcp.json`, Antigravity `mcp_config.json`, etc.):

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

Reinicia o recarga el panel MCP de tu IDE: deberías ver las **19 herramientas `spechatch_*`** con pistas explícitas de `ToolAnnotations` (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`).

---

## Etapa 4 — Redacta tu primera especificación (antes de escribir código)

Nunca implementes funcionalidades directamente en `main` o `develop`. Crea primero una rama y luego asigna un ID de especificación monotónico:

```bash
# 1. Crea una rama de funcionalidad
git checkout -b feature/000001-api-rate-limiting

# 2. Asigna la especificación 000001 (crea specification.md, plan.md, tasks.md)
spechatch new spec "Add API Rate Limiting" --version 0.2.0
```

Esto crea:

```text
specs/000001-add-api-rate-limiting/
├── specification.md   # Problema, alcance y criterios de aceptación GIVEN/WHEN/THEN
├── plan.md            # Arquitectura técnica y límites de módulos
└── tasks.md           # Tareas de implementación atómicas y marcables
```

Abre `specs/000001-add-api-rate-limiting/specification.md`, declara los campos exactos `files:` y `tests.files:` en el frontmatter YAML (utilizados más tarde por la detección de derivas y la atribución de pruebas JUnit) y redacta Criterios de Aceptación verificables en formato **GIVEN / WHEN / THEN**:

```markdown
---
id: '000001'
kind: spec
title: Add API Rate Limiting
status: draft
version: 0.2.0
files:
  - src/api/rate_limit.py
  - src/api/app.py
tests:
  required: true
  files:
    - tests/test_rate_limit.py
---

## Acceptance Criteria

- [ ] **AC-1:** **GIVEN** a client sending <= 60 requests/minute, **WHEN** requests hit `/api/*`, **THEN** every request succeeds with `X-RateLimit-Remaining` headers.
- [ ] **AC-2:** **GIVEN** a client exceeding 60 requests/minute, **WHEN** the 61st request arrives, **THEN** the API returns HTTP `429 Too Many Requests` with a `Retry-After` header.
- [ ] **AC-3:** **GIVEN** `/health` requests, **WHEN** polled repeatedly, **THEN** health endpoints are exempt from rate limiting.
```

> **Error habitual:** Dejar requisitos vagos como *«gestionar errores con elegancia»* o *«respuesta rápida»* invita a los agentes de IA a inventar comportamiento. Si algo realmente está sin decidir, escribe `[NEEDS CLARIFICATION: Should limits be per-IP or per-API-key?]` — la Etapa 5 está diseñada para detectarlos y resolverlos antes de empezar a programar.

---

## Etapa 5 — Clarifica y aprueba (el punto de control humano)

Antes de dejar que un agente de IA escriba código de producción, elimina toda ambigüedad y comprueba la conformidad con la plantilla:

```bash
# 1. Escanea en busca de [NEEDS CLARIFICATION], TBD, TODO y cláusulas BDD faltantes
spechatch clarify 000001

# 2. Si existen marcadores, resuélvelos interactivamente (o edita specification.md directamente)
spechatch resolve 000001

# 3. Una vez que queden 0 marcadores, cambia el estado: draft -> clarified
spechatch clarify 000001 --mark-clarified

# 4. Audita la conformidad con la plantilla frente a .spechatch/templates/ (o plantillas integradas)
spechatch inspect 000001
```

Ahora revisa `specification.md`, `plan.md` y `tasks.md` como **responsable humano de la decisión**. Cuando estés conforme, cambia el campo `status:` del frontmatter de `clarified` a `approved` (y luego a `in_progress` al comenzar la codificación).

> **Por qué importa este punto de control:** Detectar un caso borde faltante en una especificación Markdown de 40 líneas lleva 30 segundos. Detectarlo después de que un agente de IA haya modificado 12 archivos fuente lleva 30 minutos.

---

## Etapa 6 — Implementa con tu agente de IA y sigue el progreso

Con tu constitución, tus reglas compiladas en el IDE y tu especificación aprobada en su lugar, indica a tu agente de IA:

> *«Carga el contexto del proyecto con `spechatch_context` para la especificación `000001`, luego implementa las tareas atómicas de `specs/000001-add-api-rate-limiting/tasks.md` y escribe pruebas que cubran `AC-1`–`AC-3`.»*

A medida que se completan y marcan las tareas (`- [x]`) en `tasks.md`, haz seguimiento del progreso en vivo:

```bash
# Inspecciona el progreso de tasks.md (completadas / total)
spechatch step 000001
```

---

## Etapa 7 — Aplica puertas de calidad, deriva y seguridad

Instala una sola vez el hook gestionado `pre-commit` de Git de `spechatch` para detectar derivas automáticamente en cada commit:

```bash
# 1. Instala el hook gestionado pre-commit (idempotente; seguro junto a hooks existentes)
spechatch install-hooks

# 2. Verifica la deriva especificación-código, validez del frontmatter, pruebas vinculadas y deriva de destinos de agente
spechatch verify --staged
spechatch agents check

# 3. Ejecuta la auditoría de seguridad SDD integrada (secretos, Unicode bidi, inyección de prompts, seguridad de hooks)
spechatch security audit

# 4. Ejecuta los ejecutores de pruebas configurados y atribuye los resultados JUnit directamente a la especificación 000001
spechatch test run
```

> **Qué detecta `spechatch verify --staged`:**
> - Archivos de código en stage modificados sin actualizar una especificación vinculada (en modo `strict`).
> - Especificaciones marcadas como `done` con casillas `AC-*` sin marcar.
> - Archivos de prueba faltantes o eliminados declarados en `tests.files`.
> - Archivos de reglas de IDE generados editados a mano (`.cursor/rules/*.mdc`) que se desviaron de `.spechatch/agents/`.

---

## Etapa 8 — Publica con limpieza y escala a un equipo

### 8.1. Finaliza la especificación, incrementa la versión y actualiza Roadmap/Changelog

Una vez que cada Criterio de Aceptación (`AC-1`–`AC-3`) esté verificado por las pruebas:

1. Marca cada `- [x] **AC-*`** en `specification.md` y establece `status: done`.
2. Sincroniza SemVer, `specs/ROADMAP.md` y `CHANGELOG.md`:

```bash
# 1. Incrementa SemVer de forma atómica en pyproject.toml / package.json / Cargo.toml / README.md / lockfile
spechatch version bump minor

# 2. Regenera specs/ROADMAP.md a partir del frontmatter de todas las especificaciones
spechatch roadmap sync

# 3. Genera/actualiza CHANGELOG.md en formato Keep-a-Changelog a partir de las especificaciones completadas
spechatch changelog -o CHANGELOG.md

# 4. Verificación completa final antes de hacer commit
spechatch verify
```

Confirma tus cambios en `feature/000001-api-rate-limiting`, abre un PR (o fusiona en `develop`) ¡y publica!

### 8.2. Próximos pasos opcionales: Puertas de CI e Incubator de equipo

Cuando tu repositorio crezca a varios ingenieros o agentes de IA en paralelo:

- **Puertas listas para usar en GitHub Actions / GitLab CI:**
  ```bash
  spechatch ci init --provider github
  ```
- **Servidor Incubator multiproyecto autoalojado** (IDs atómicos entre ramas, arrendamientos consultivos de especificaciones, aprobaciones de fase solo para humanos, seguimiento de regresiones JUnit y registro de paquetes de reglas de organización):
  ```bash
  # Genera Dockerfile y docker-compose.yml de producción
  spechatch incubator init

  # Arranca en local con autenticación Bearer API-key y RBAC activos
  spechatch serve --auth

  # Apunta tu CLI + servidor MCP al Incubator (¡sin necesidad de reconfigurar MCP!)
  spechatch secret put URL http://127.0.0.1:8787
  spechatch secret put API_KEY shk_your_key_here
  spechatch secret put AUTO_SYNC true
  ```

Consulta [Configuración del servidor Incubator](/es/guides/incubator-setup/) y [Compilador universal de agentes](/es/guides/universal-agent-compiler/) para profundizar.
