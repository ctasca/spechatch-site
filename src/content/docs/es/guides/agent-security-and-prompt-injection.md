---
title: "Seguridad de agentes de IA y defensa contra Prompt Injection"
description: "Arquitectura de defensa en profundidad para agentes de programación de IA: escaneo preinstalación y estático de prompt injection, Sandbox Policy Compiler multi-IDE, SARIF 2.1.0, aprobaciones solo humanas y limitaciones conocidas."
---
---

## 1. Resumen del proyecto

**SpecHatch** (`spechatch`) es una CLI open-source Git-first para Spec-Driven Development (SDD) y un servidor nativo Model Context Protocol (MCP) de 11 herramientas pensado para equipos que desarrollan software con agentes de programación de IA (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo y Continue).

**El problema que aborda:** los agentes de programación de IA modernos ingieren automáticamente las instrucciones del repositorio (`.cursor/rules/`, `.claude/`, `.agents/`, `CLAUDE.md`, `AGENTS.md`, `specs/`), instalan paquetes comunitarios de habilidades y reglas, ejecutan comandos de terminal y modifican código. Esto crea dos modos de fallo estrechamente ligados:

1. **Prompt Injection indirecto y envenenamiento de la cadena de suministro (OWASP LLM01):** instrucciones maliciosas u ocultas en paquetes de terceros, diffs de PR, especificaciones Markdown o archivos de reglas (incluidos caracteres Unicode invisibles bidireccionales/de ancho cero o cargas `curl | sh`) pueden secuestrar un agente para exfiltrar secretos o ejecutar comandos no autorizados.
2. **Ejecución sin restricciones de herramientas y deriva silenciosa:** sin sandboxes de IDE con mínimo privilegio, puntos de entrada canónicos para comandos y puertas de aprobación exclusivamente humanas, un agente comprometido o desviado puede eludir las verificaciones, alterar controles del repositorio o autoaprobar sus propios cambios.

---

## 2. Enfoque del reto y dónde actúan las salvaguardas

En lugar de depender únicamente de clasificadores LLM probabilísticos en tiempo de ejecución, SpecHatch aplica **defensa en profundidad determinista y sin LLM** en cuatro capas diferenciadas del ciclo de vida del desarrollo asistido por IA:

<pre class="mermaid">
flowchart LR
    A["Repo / Paquete no fiable&lt;br/&gt;(reglas, skills, specs, PR)"] --&gt; B["Capa 1: Escaneo estático y preinstalación&lt;br/&gt;spechatch security audit&lt;br/&gt;spechatch agents market"]
    B --&gt; C["Capa 2: Compilador Sandbox IDE&lt;br/&gt;spechatch sandbox compile&lt;br/&gt;(rutas, red, env, comandos)"]
    C --&gt; D["Capa 3: Puerta pre-commit y CI&lt;br/&gt;spechatch verify --staged&lt;br/&gt;spechatch security scan (SARIF)"]
    D --&gt; E["Capa 4: Aprobación solo humana&lt;br/&gt;actor_type=human + RBAC&lt;br/&gt;auth_audit_events inmutable"]
</pre>

### Capa 1 — Separar instrucciones del contenido no fiable (Escaneo preinstalación y estático)
- **Dónde actúa:** antes de instalar paquetes de terceros (`spechatch agents market`) y de forma continua sobre archivos locales y de CI (`spechatch security audit --category ai-rules`).
- **Qué detecta:**
  - Caracteres Unicode ocultos (anulaciones bidireccionales, espacios/uniones de ancho cero, caracteres de etiqueta) escondidos en `.agents/`, `.cursor/`, `.claude/`, `CLAUDE.md`, `AGENTS.md` y `specs/`.
  - Patrones inseguros de ejecución en shell (`curl ... | sh`, `wget ... | bash`, tuberías destructivas) incrustados en reglas o habilidades para agentes.
  - Credenciales filtradas (`shk_*`, claves AWS, cabeceras de clave privada, URLs de webhook, URIs de BD no locales con contraseña) en `spechatch.project.yml`, especificaciones y archivos del workspace (`--category secrets`), además de GitHub Actions sin fijar por SHA y permisos `write-all` en CI (`--category ci`).
  - La supresión en línea de falsos positivos es explícita y auditable (`<!-- spechatch-security-ignore -->`).

### Capa 2 — Autorización de llamadas a herramientas y contención del radio de impacto (IDE Sandbox Policy Compiler)
- **Dónde actúa:** en el límite de ejecución del IDE mediante políticas declarativas definidas en `spechatch.project.yml` (`sandbox:`) y compiladas con `spechatch sandbox compile` a los formatos nativos de cada IDE (`claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`).
- **Qué exige:**
  - `writable_paths`: restringe los directorios que un agente puede modificar.
  - `network.mode: allowlist` + `allowed_domains`: bloquea exfiltraciones salientes arbitrarias.
  - `deny_env_vars`: impide que variables de entorno sensibles (p. ej., `AWS_SECRET_ACCESS_KEY`) lleguen a los subprocesos del agente.
  - `allowed_executables` y `commands.forbid_raw`: limita la ejecución a los puntos de entrada canónicos declarados (p. ej., `make test`, `uv run pytest`).
  - `fail_if_unavailable: true`: falla de forma cerrada si no se puede aplicar el sandbox.
  - **Minimización de la superficie MCP:** `spechatch mcp --profile core` reduce las herramientas MCP expuestas a las 5 esenciales del ciclo de vida (frente a 11 en `full`), con salvaguardas de solo lectura en herramientas de orientación (`spechatch_context`, `spechatch_doctor`, `spechatch_verify`).

### Capa 3 — Verificación pre-commit y CI con decisiones de seguridad visibles
- **Dónde actúa:** localmente mediante hooks pre-commit de Git (`spechatch verify --staged`) y en pipelines CI/CD (`spechatch security audit` / `spechatch security scan`).
- **Qué hace visible:**
  - Cada hallazgo incluye un código de regla determinista, severidad (`critical`, `high`, `medium`, `low`), ruta exacta de archivo, número de línea y guía de corrección.
  - Soporta salidas legibles por máquina en **JSON** y **SARIF 2.1.0** (`--sarif -o security.sarif`) para alertas nativas de GitHub Code Scanning.
  - `spechatch security scan --include-audit` fusiona la auditoría integrada de Capa 1 con escáneres externos de Capa 2 (`ruff`, `pip-audit`, `bandit`, `gitleaks`, etc.) bajo una política unificada `--fail-on`.
  - `spechatch verify --staged` bloquea derivas no aprobadas entre especificación y código, infracciones de decisiones arquitectónicas (`DEC-*`) y enlaces rotos a pruebas.

### Capa 4 — Puertas de aprobación solo humanas y registro de auditoría inmutable (Incubator opcional para equipos)
- **Dónde actúa:** en los puntos de control de promoción del ciclo de vida (`approved`, `done`) en el servidor Incubator (`SPECHATCH_AUTH_ENABLED=true` por defecto).
- **Qué exige:**
  - Las claves API tienen un `actor_type` tipado (`human`, `agent`, `ci`). Las transiciones que requieren aprobación humana (`spechatch approve`) se **rechazan estrictamente** para claves `agent` y `ci` (`403 Forbidden`) y quedan vinculadas criptográficamente a `content_hash` y `constitution_hash`.
  - Cada operación privilegiada (creación/revocación de usuarios y claves, cambio de rol, aprobaciones) queda registrada en una tabla inmutable `auth_audit_events` (`spechatch incubator audit`).

---

## 3. Evidencia de respaldo

### Verificación local reproducible
Instala y ejecuta las salvaguardas de seguridad directamente en cualquier repositorio (incluido el propio SpecHatch):

```bash
pip install "spechatch[mcp]"

# Capa 1: Auditoría estática SDD, secretos, prompt injection en reglas IA y flujos CI
spechatch security audit
spechatch security audit --category ai-rules --fail-on medium --json

# Capa 1 + Capa 2: Exportación SARIF 2.1.0 unificada para GitHub Code Scanning
spechatch security scan --include-audit --sarif -o security.sarif

# Capa 2: Compila políticas sandbox canónicas para IDEs IA (vista previa dry-run)
spechatch sandbox compile --dry-run

# Capa 3: Comprobación pre-commit de deriva de specs y decisiones arquitectónicas
spechatch verify --staged
```

### Suites de pruebas automatizadas y especificaciones publicadas
El repositorio de SpecHatch cuenta con **454 pruebas automatizadas** (`make check`: `ruff`, `mypy --strict`, `pytest`), incluidas suites dedicadas de seguridad y sus especificaciones:

| Área | Suite de pruebas automatizada | Spec / Documentación |
| :--- | :--- | :--- |
| **Auditoría estática y reglas IA Capa 1 (Unicode oculto, secretos, SARIF)** | [`tests/test_security_audit.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_audit.py) | [`specs/000087-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Orquestación de escáneres externos Capa 2 y fusión SARIF** | [`tests/test_security_scan.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_scan.py) | [`Referencia de spechatch.project.yml`](/es/guides/project-config-reference/) |
| **Compilador de políticas Sandbox multi-IDE** | [`tests/test_sandbox_compiler.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_sandbox_compiler.py) | [`specs/000096-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Escáner preinstalación de prompt injection del Marketplace** | [`tests/test_agents_market.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_agents_market.py) | [`Agentes de IA y MCP nativo`](/es/guides/ai-agents-and-mcp/) |
| **Autenticación segura por defecto, RBAC y aprobaciones solo humanas** | [`tests/test_incubator_security_and_settings.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_incubator_security_and_settings.py) | [`Configuración del Servidor Incubator`](/es/guides/incubator-setup/) |
| **Aislamiento de secretos y almacenamiento `0600`** | [`tests/test_secrets.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_secrets.py) | [`SECURITY.md`](https://github.com/ctasca/spechatch/blob/main/SECURITY.md) |

- **Demo de producto de 90 segundos (MP4):** [spechatch.dev/clips/spechatch-demo-captioned.mp4](https://spechatch.dev/clips/spechatch-demo-captioned.mp4)
- **Evidencia real de dogfooding:** las más de 160 especificaciones, decisiones arquitectónicas y enlaces a pruebas con los que se construyó SpecHatch viven en [`specs/ROADMAP.md`](https://github.com/ctasca/spechatch/blob/main/specs/ROADMAP.md).

---

## 4. Limitaciones conocidas y áreas de mejora

Toda defensa de seguridad debe exponer con claridad sus límites:

1. **Capa de gobernanza e IDE, no firewall LLM en tiempo de ejecución:** SpecHatch no se interpone en el flujo de tokens del LLM durante la inferencia para clasificar páginas web, correos o salidas arbitrarias de herramientas MCP de terceros. Está diseñado para **complementar** a los firewalls en tiempo de ejecución endureciendo el repositorio, la cadena de suministro de reglas, el sandbox del IDE y las fronteras de aprobación.
2. **Escaneo estático heurístico / basado en patrones:** el análisis de reglas de IA de Capa 1 utiliza reglas deterministas (detección Unicode bidi/ancho cero, tuberías shell, expresiones regulares de secretos). Aunque es rápido, explicable e inmune al prompt injection, los patrones estáticos pueden tener **falsos negativos** frente a ingeniería social inédita en lenguaje natural o cargas semánticas fuertemente ofuscadas.
3. **Dependencia del cumplimiento en tiempo de ejecución del IDE:** `spechatch sandbox compile` compila archivos de política de mínimo privilegio precisos para cada IDE compatible, pero la aplicación real depende de que el IDE/agente respete su propia configuración de sandbox y no se inicie con opciones de omisión.
4. **Modelo de confianza en modo local:** en modo Git puramente local (sin el servidor Incubator opcional), un desarrollador o proceso local con acceso shell ilimitado puede omitir los hooks de Git (`--no-verify`). Ejecutar `spechatch verify` y `spechatch security audit` en ramas protegidas de CI y usar el servidor Incubator autenticado cierra esta brecha en equipos.
5. **Mejoras previstas:** ampliar las comprobaciones de política en tiempo de ejecución sobre llamadas MCP, añadir inspección semántica/AST de scripts de habilidades y expandir los destinos del compilador Sandbox a medida que más IDEs estandaricen esquemas declarativos.
