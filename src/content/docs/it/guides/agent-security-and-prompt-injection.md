---
title: "Sicurezza degli agenti AI e difesa dal Prompt Injection"
description: "Architettura di difesa in profondità per agenti di coding AI: scansione pre-installazione e statica del prompt injection, Sandbox Policy Compiler multi-IDE, SARIF 2.1.0, approvazioni solo umane e limiti noti."
---
---

## 1. Panoramica del progetto

**SpecHatch** (`spechatch`) è una CLI open-source Git-first per lo Spec-Driven Development (SDD) e un server nativo Model Context Protocol (MCP) a 11 tool pensato per team che sviluppano software con agenti di coding AI (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo e Continue).

**Il problema che affronta:** i moderni agenti di coding AI ingeriscono automaticamente le istruzioni presenti nel repository (`.cursor/rules/`, `.claude/`, `.agents/`, `CLAUDE.md`, `AGENTS.md`, `specs/`), installano skill e rule pack della community, eseguono comandi da terminale e modificano il codice. Questo crea due classi di rischio strettamente correlate:

1. **Prompt Injection indiretto e avvelenamento della supply chain (OWASP LLM01):** istruzioni malevole o nascoste all'interno di pack di terze parti, diff di PR, spec Markdown o file di regole (inclusi caratteri Unicode invisibili bidirezionali/zero-width o payload `curl | sh`) possono dirottare un agente verso l'esfiltrazione di segreti o l'esecuzione di comandi non autorizzati.
2. **Esecuzione incontrollata dei tool e drift silenzioso:** senza sandbox IDE a privilegio minimo, entrypoint canonici per i comandi e gate di approvazione esclusivamente umani, un agente compromesso o fuori rotta può aggirare le verifiche, alterare i controlli del repository o auto-approvare le proprie modifiche.

---

## 2. Approccio alla sfida e punti di intervento delle salvaguardie

Invece di affidarsi esclusivamente a classificatori LLM probabilistici a runtime, SpecHatch applica una **difesa in profondità deterministica e zero-LLM** su quattro livelli distinti del ciclo di vita del coding assistito da AI:

<pre class="mermaid">
flowchart LR
    A["Repo / Pack non fidato&lt;br/&gt;(regole, skill, spec, PR)"] --&gt; B["Livello 1: Scansione statica e pre-install&lt;br/&gt;spechatch security audit&lt;br/&gt;spechatch agents market"]
    B --&gt; C["Livello 2: Sandbox Compiler IDE&lt;br/&gt;spechatch sandbox compile&lt;br/&gt;(percorsi, rete, env, comandi)"]
    C --&gt; D["Livello 3: Gate pre-commit e CI&lt;br/&gt;spechatch verify --staged&lt;br/&gt;spechatch security scan (SARIF)"]
    D --&gt; E["Livello 4: Approvazioni solo umane&lt;br/&gt;actor_type=human + RBAC&lt;br/&gt;auth_audit_events immutabile"]
</pre>

### Livello 1 — Separazione tra istruzioni e contenuto non fidato (Scansione pre-install e statica)
- **Dove agisce:** prima dell'installazione di pack di terze parti (`spechatch agents market`) e in modo continuo sui file locali e in CI (`spechatch security audit --category ai-rules`).
- **Cosa rileva:**
  - Caratteri Unicode nascosti (override bidirezionali, zero-width joiner/space, caratteri tag) celati in `.agents/`, `.cursor/`, `.claude/`, `CLAUDE.md`, `AGENTS.md` e `specs/`.
  - Pattern di esecuzione shell non sicuri (`curl ... | sh`, `wget ... | bash`, pipe distruttive) incorporati in regole o skill per agenti.
  - Credenziali esposte (`shk_*`, chiavi AWS, intestazioni di chiavi private, URL webhook, URI DB non locali con password) in `spechatch.project.yml`, spec e file del workspace (`--category secrets`), oltre a GitHub Actions non fissate a SHA e permessi CI `write-all` (`--category ci`).
  - La soppressione inline dei falsi positivi è esplicita e verificabile (`<!-- spechatch-security-ignore -->`).

### Livello 2 — Autorizzazione delle chiamate ai tool e contenimento del raggio d'azione (IDE Sandbox Policy Compiler)
- **Dove agisce:** al confine di esecuzione dell'IDE tramite policy dichiarative definite in `spechatch.project.yml` (`sandbox:`) e compilate con `spechatch sandbox compile` nei formati nativi degli IDE (`claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`).
- **Cosa impone:**
  - `writable_paths`: limita le directory che un agente può modificare.
  - `network.mode: allowlist` + `allowed_domains`: blocca esfiltrazioni arbitrarie in uscita.
  - `deny_env_vars`: impedisce che variabili d'ambiente sensibili (es. `AWS_SECRET_ACCESS_KEY`) raggiungano i sottoprocessi dell'agente.
  - `allowed_executables` e `commands.forbid_raw`: limita l'esecuzione ai soli entrypoint canonici dichiarati (es. `make test`, `uv run pytest`).
  - `fail_if_unavailable: true`: comportamento fail-closed se la sandbox non può essere applicata.
  - **Minimizzazione della superficie MCP:** `spechatch mcp --profile core` riduce i tool MCP esposti ai 5 essenziali (rispetto agli 11 in `full`), con guardrail in sola lettura sui tool di orientamento (`spechatch_context`, `spechatch_doctor`, `spechatch_verify`).

### Livello 3 — Verifiche pre-commit e CI con decisioni di sicurezza visibili
- **Dove agisce:** in locale tramite hook Git pre-commit (`spechatch verify --staged`) e nelle pipeline CI/CD (`spechatch security audit` / `spechatch security scan`).
- **Cosa rende visibile:**
  - Ogni segnalazione include un codice regola deterministico, severità (`critical`, `high`, `medium`, `low`), percorso file esatto, numero di riga e indicazione di rimedio.
  - Supporta output leggibili da macchina in **JSON** e **SARIF 2.1.0** (`--sarif -o security.sarif`) per l'integrazione nativa con GitHub Code Scanning.
  - `spechatch security scan --include-audit` unisce l'audit integrato Livello 1 con scanner esterni Livello 2 (`ruff`, `pip-audit`, `bandit`, `gitleaks`, ecc.) sotto un'unica soglia `--fail-on`.
  - `spechatch verify --staged` blocca drift non approvati tra spec e codice, violazioni di decisioni architetturali (`DEC-*`) e link a test inesistenti.

### Livello 4 — Gate di approvazione solo umani e registro di audit immutabile (Incubator opzionale per team)
- **Dove agisce:** ai checkpoint di promozione del ciclo di vita (`approved`, `done`) sul server Incubator (`SPECHATCH_AUTH_ENABLED=true` di default).
- **Cosa impone:**
  - Le API key hanno un `actor_type` tipizzato (`human`, `agent`, `ci`). Le transizioni che richiedono approvazione umana (`spechatch approve`) sono **rigorosamente rifiutate** per chiavi `agent` e `ci` (`403 Forbidden`) e legate crittograficamente a `content_hash` e `constitution_hash`.
  - Ogni operazione privilegiata (creazione/revoca di utenti e chiavi, cambio ruolo, approvazioni) viene registrata nella tabella immutabile `auth_audit_events` (`spechatch incubator audit`).

---

## 3. Evidenze a supporto

### Verifica locale riproducibile
Installa ed esegui le salvaguardie di sicurezza direttamente su qualsiasi repository (incluso SpecHatch stesso):

```bash
pip install "spechatch[mcp]"

# Livello 1: Audit statico SDD, segreti, prompt injection nelle regole AI e workflow CI
spechatch security audit
spechatch security audit --category ai-rules --fail-on medium --json

# Livello 1 + Livello 2: Esportazione SARIF 2.1.0 unificata per GitHub Code Scanning
spechatch security scan --include-audit --sarif -o security.sarif

# Livello 2: Compila le policy sandbox canoniche per gli IDE AI (anteprima dry-run)
spechatch sandbox compile --dry-run

# Livello 3: Controllo pre-commit di drift spec e decisioni architetturali
spechatch verify --staged
```

### Suite di test automatizzate e spec rilasciate
Il repository di SpecHatch include **454 test automatizzati** (`make check`: `ruff`, `mypy --strict`, `pytest`), tra cui suite dedicate alla sicurezza e le relative specifiche:

| Area | Suite di test automatizzata | Spec / Documentazione |
| :--- | :--- | :--- |
| **Audit statico e regole AI Livello 1 (Unicode nascosti, segreti, SARIF)** | [`tests/test_security_audit.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_audit.py) | [`specs/000087-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Orchestrazione scanner esterni Livello 2 e merge SARIF** | [`tests/test_security_scan.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_scan.py) | [`Riferimento spechatch.project.yml`](/it/guides/project-config-reference/) |
| **Sandbox Policy Compiler multi-IDE** | [`tests/test_sandbox_compiler.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_sandbox_compiler.py) | [`specs/000096-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Scanner pre-install prompt injection del Marketplace** | [`tests/test_agents_market.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_agents_market.py) | [`Agenti AI e MCP nativo`](/it/guides/ai-agents-and-mcp/) |
| **Auth sicura di default, RBAC e approvazioni solo umane** | [`tests/test_incubator_security_and_settings.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_incubator_security_and_settings.py) | [`Configurazione Server Incubator`](/it/guides/incubator-setup/) |
| **Isolamento segreti e archiviazione `0600`** | [`tests/test_secrets.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_secrets.py) | [`SECURITY.md`](https://github.com/ctasca/spechatch/blob/main/SECURITY.md) |

- **Demo prodotto di 90 secondi (MP4):** [spechatch.dev/clips/spechatch-demo-captioned.mp4](https://spechatch.dev/clips/spechatch-demo-captioned.mp4)
- **Evidenza di dogfooding dal vivo:** tutte le 160+ spec, decisioni architetturali e link ai test che hanno costruito SpecHatch sono consultabili in [`specs/ROADMAP.md`](https://github.com/ctasca/spechatch/blob/main/specs/ROADMAP.md).

---

## 4. Limiti noti e aree di miglioramento

Le difese di sicurezza devono dichiarare chiaramente i propri confini:

1. **Livello di governance e IDE, non firewall LLM a runtime:** SpecHatch non intercetta lo stream di token dell'LLM a tempo di inferenza per classificare pagine web, email o output arbitrari di tool MCP esterni. È progettato per **affiancare** i firewall runtime indurendo il repository, la supply chain delle regole, la sandbox IDE e i confini di approvazione.
2. **Scansione statica euristica / basata su pattern:** l'analisi delle regole AI di Livello 1 usa regole deterministiche (rilevamento Unicode bidi/zero-width, pipe shell, regex per segreti). Pur essendo veloce, spiegabile e immune a sua volta al prompt injection, i pattern statici possono avere **falsi negativi** contro ingegneria sociale in linguaggio naturale inedita o payload semantici fortemente offuscati.
3. **Dipendenza dall'enforcement runtime dell'IDE:** `spechatch sandbox compile` genera file di policy a privilegio minimo accurati per ciascun IDE supportato, ma l'applicazione effettiva a runtime dipende dal fatto che l'IDE/agente rispetti la propria configurazione sandbox e non venga avviato con flag di bypass.
4. **Modello di fiducia in modalità locale:** in modalità Git solo locale (senza il server Incubator opzionale), uno sviluppatore o un processo locale con accesso shell illimitato può aggirare gli hook Git (`--no-verify`). Eseguire `spechatch verify` e `spechatch security audit` su branch protetti in CI e usare il server Incubator autenticato chiude questo divario per i team.
5. **Miglioramenti pianificati:** estendere i controlli di policy runtime sulle chiamate ai tool MCP, aggiungere ispezione semantica/AST sugli script delle skill e ampliare i target del Sandbox Compiler man mano che nuovi IDE standardizzano gli schemi sandbox dichiarativi.
