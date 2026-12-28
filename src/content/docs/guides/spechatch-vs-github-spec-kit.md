---
title: "SpecHatch vs GitHub Spec Kit (2026)"
description: "Honest engineering comparison of SpecHatch and GitHub Spec Kit: offline enforcement, MCP servers, test attribution, 9-IDE sync, and migration."
---

> **Disclosure & freshness:** This comparison is published by the SpecHatch team. All GitHub Spec Kit details are verified from public documentation ([github.com/github/spec-kit](https://github.com/github/spec-kit) and [speckit.org](https://speckit.org)) as of **December 2026**. Both projects are free, MIT-licensed open-source tools.

**SpecHatch** and **GitHub Spec Kit** share the same core thesis: stop coding from ephemeral chat prompts and put versioned Markdown specifications in Git before an AI coding agent writes production code.

Where they diverge is **how far the tooling goes after the spec is drafted**. GitHub Spec Kit (`specify`) is a lightweight, prompt-driven starter toolkit backed by GitHub's slash-command workflow and an optional stdio MCP server (`specify mcp`). SpecHatch (`spechatch`) builds a deterministic pre-commit and CI enforcement engine on top of Git specs—adding AST fake-green test linting, JUnit-to-spec attribution, scoped Architectural Decisions (`DEC-*`), error-matched Lessons Learned (`LL-*`), a 9-IDE rule compiler, and an optional self-hosted Incubator server for multi-developer teams.

## Quick Verdict

- **Choose [GitHub Spec Kit](https://github.com/github/spec-kit)** if you want the lightest possible MIT-licensed starter kit with familiar slash commands (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`), official GitHub branding, and opt-in community extensions—and you are comfortable relying on agent discipline and standard PR reviews for enforcement.
- **Choose [SpecHatch](/guides/getting-started/)** if you want **deterministic, zero-LLM-API-key guardrails** that run identically in local pre-commit hooks and CI: blocking unresolved `[NEEDS CLARIFICATION]` markers, catching fake-green tests (`verify --lint-tests`), attributing JUnit results back to every spec, enforcing canonical `Makefile`/`justfile` commands, compiling one rule set to 9 AI IDEs, and scaling to a shared **Live Spec Board** for parallel developers and agents.

---

## Side-by-Side Feature Matrix

| Capability | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) |
| :--- | :---: | :---: |
| **License & Pricing** *(as of Dec 2026)* | MIT — Free & open source (100% local core; optional self-hosted Incubator) | MIT — Free & open source |
| **Runtime & Installation** | Python 3.11+ (`uv tool install spechatch` / `pip`) | Python (`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`) |
| **Spec Storage in Git** | `specs/<id>-<slug>/` (`specification.md`, `plan.md`, `tasks.md`) + strict YAML frontmatter | `.specify/` Markdown templates (`constitution`, `spec`, `plan`, `tasks`) |
| **Zero-LLM-Key CLI Verification** | **Yes** — All gates (`clarify`, `inspect`, `verify`, `test run`, `attest`) are 100% deterministic | Partial — CLI scaffolding is local; phase checks rely primarily on the IDE's LLM |
| **Native MCP Server** | **Yes** — Production 11-tool (`full`) / 5-tool (`core`) stdio MCP (`spechatch mcp`) | **Yes** — Local stdio MCP server (`specify mcp`) exposing project artifacts and commands |
| **Ambiguity Gate (`[NEEDS CLARIFICATION]`)** | **Yes** — Deterministic CLI/MCP blocker (`spechatch clarify` + `verify` exit non-zero) | Partial — `/speckit.clarify` LLM-guided prompt workflow |
| **Anti-Fake-Green Test Linting** | **Yes** — Polyglot AST linter (`verify --lint-tests`) across Python, JS/TS, Go, Rust, PHP | No |
| **JUnit Test-to-Spec Attribution** | **Yes** — Maps real executed test pass/fail counts back to every spec (`spechatch test run`) | No |
| **Live Spec Drift Detection** | **Yes** — `verify --staged` / `--diff <base>` flags unreviewed edits to completed specs | No |
| **Architectural Decisions (`DEC-*`)** | **Yes** — Scoped by file globs; warns on staged diffs; active decisions injected via MCP | Partial — Single project constitution file (`.specify/memory/constitution.md`) |
| **Lessons Learned (`LL-*`) & Retro** | **Yes** — Auto-matched against failing test stack traces + `spechatch retro` | No |
| **Multi-IDE Rule & Skill Compiler** | **Yes** — Compiles one canonical source to 9 AI IDEs with prompt-injection security gate | Partial — Scaffolds per-agent slash-command templates at `specify init` time |
| **Canonical Command Entrypoints** | **Yes** — Enforces `Makefile` / `justfile` targets and forbids raw binaries | No |
| **Team Coordination & Live Board** | **Yes** — `spechatch board --local` + optional FastAPI Incubator (atomic IDs, TTL leases, SSE board, RBAC human-only approvals, webhooks) | Partial — Git branches and pull requests only |
| **Cryptographic Release Attestation** | **Yes** — SHA-256 Release Truth Bundle (`spechatch attest`) | No |
| **Bundled Extensions / Skills** | 30 localized skills + 19 rule packs (Planning Poker, BDD, DDD, Security, Hatch) | Opt-in extensions (Bug Fixing, Idea Assessment, community presets) |

---

## Deep Dive: 5 Architectural Differences That Matter

### 1. Prompt-Guided Workflow vs. Deterministic Enforcement

Both tools start from the same disciplined loop: establish a project constitution, specify *what* and *why* before *how*, break work into a technical plan and ordered tasks, then implement.

With **GitHub Spec Kit**, the heavy lifting happens inside the AI assistant through slash commands (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`). That makes onboarding fast and keeps the tool lightweight. However, because adherence relies on the LLM following Markdown instructions, nothing mechanically stops an agent from leaving a requirement vague, writing an empty `assert True` test, or editing a previously shipped module without updating its spec.

**SpecHatch** treats Markdown specifications as **machine-verifiable engineering contracts**. Every spec has Pydantic-validated YAML frontmatter, numbered `GIVEN / WHEN / THEN` acceptance criteria, and linked test files. Running `spechatch verify --staged --lint-tests` in a pre-commit hook or CI pipeline executes in milliseconds with zero LLM calls and fails deterministically if:
- Any `[NEEDS CLARIFICATION]` marker remains unresolved.
- A completed spec's governed files were modified without a spec revision.
- A linked test file is missing or contains hollow/skipped assertions (`--lint-tests`).
- Compiled IDE rule files drifted from their canonical source.

### 2. Native MCP Servers (`specify mcp` vs. `spechatch mcp`)

Both projects ship local stdio **Model Context Protocol (MCP)** servers so MCP-capable editors (Claude Code, Cursor, Antigravity, VS Code) can read project artifacts directly instead of relying on manual file pasting.

- **GitHub Spec Kit (`specify mcp`)** exposes project artifacts, version specs, and command inspection so agents stay aware of `.specify/` files.
- **SpecHatch (`spechatch mcp`)** exposes a full 11-tool lifecycle surface (`spechatch_context`, `spechatch_new_spec`, `spechatch_clarify`, `spechatch_spec_lifecycle`, `spechatch_verify`, `spechatch_test_run`, `spechatch_roadmap_sync`, `spechatch_epic`, `spechatch_security`, `spechatch_doctor`, `spechatch_version`)—plus a compact 5-tool `core` profile to keep context-window token overhead minimal. Agents can allocate atomic spec IDs, resolve ambiguities interactively, run attributed JUnit suites, and transition statuses while respecting human-only approval gates.

### 3. Multi-IDE Rules & Security Scanning

When a team mixes Cursor, Claude Code, GitHub Copilot, Codex, Windsurf, and Antigravity, keeping `.cursor/rules/`, `CLAUDE.md`, `AGENTS.md`, and `.github/copilot-instructions.md` aligned becomes a maintenance tax.

- **GitHub Spec Kit** scaffolds templates for your chosen assistant during `specify init`, which works cleanly for single-assistant repos or teams that rarely change rules.
- **SpecHatch** includes a **Universal 9-IDE Agent Compiler** (`spechatch agents sync`) that compiles one canonical source in `.spechatch/agents/` across 9 editors deterministically, supports `gitignore_targets: true` to eliminate PR noise, and runs a built-in prompt-injection and secret-leak security gate before writing any rule file to disk.

### 4. Institutional Memory (`DEC-*` & `LL-*`) vs. Single Constitution

A single `constitution.md` works well for global coding principles, but real production repositories accumulate dozens of localized architectural trade-offs and bug post-mortems over months.

SpecHatch separates global principles (`specs/constitution.md`) from:
- **Architectural Decisions (`specs/decisions/DEC-0001-*.md`):** Document *why* choice X was made and *why* Y was rejected, scoped to specific file globs. Whenever an agent opens a fresh session via MCP, only **`active`** decisions are injected—and staged diffs touching governed globs trigger automatic reminders.
- **Lessons Learned (`specs/lessons/LL-0001-*.md`):** File-scoped retrospective notes that automatically match against failing test stack traces (`error_signature`) so agents stop repeating solved mistakes.

### 5. Solo Git Workflow vs. Multi-Developer Team Coordination

Both tools work 100% locally in Git for solo developers with zero external servers.

When multiple engineers and parallel AI agents work on the same repository, pure file-based Git workflows hit friction: colliding monotonic spec IDs across branches, duplicate work on the same task, and no unified view of which specs are currently `healthy` vs. `regressed` in CI.

SpecHatch solves this with an optional, self-hosted **FastAPI Incubator server** (PostgreSQL/Neon, MySQL, or SQLite) and **Live Spec Board** (`spechatch board --local` offline or connected to Incubator over SSE), providing:
- Atomic cross-branch spec ID allocation.
- Advisory TTL work leases (`claim` / `release`) so two agents do not edit the same spec.
- Role-based API keys (`human`, `agent`, `ci`) where non-human keys receive `403 Forbidden` on human-gated approvals.
- Real-time JUnit test health attribution and Slack, Discord, or Microsoft Teams webhook alerts.

---

## Side-by-Side Daily Workflow

### With GitHub Spec Kit
```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init my-project
# Then inside your AI editor:
# /speckit.constitution -> /speckit.specify -> /speckit.plan -> /speckit.tasks -> /speckit.implement
```

### With SpecHatch
```bash
uv tool install "spechatch[incubator,mcp,mysql]"
spechatch init --scan --auto-packs
spechatch constitute --scan
spechatch new spec "JWT Login Flow" --version 0.2.0
spechatch agents sync
spechatch verify --staged --lint-tests
spechatch test run
spechatch roadmap sync
```

---

## Migrating from GitHub Spec Kit (`.specify/`) to SpecHatch

Because both tools store plain Markdown in Git, migrating an existing repository takes only a few minutes and requires zero rewriting of your application code:

1. **Initialize SpecHatch without touching existing files:**
   ```bash
   spechatch init --scan
   spechatch constitute --scan
   ```
2. **Copy your durable principles** from `.specify/memory/constitution.md` into `specs/constitution.md`.
3. **Import existing editor rules** (`.cursor/rules/`, `CLAUDE.md`, `.github/copilot-instructions.md`) into one canonical source:
   ```bash
   spechatch agents import --dry-run
   spechatch agents import
   ```
4. **Bootstrap baseline specs for existing modules** using brownfield discovery:
   ```bash
   spechatch hatch --dry-run
   ```
5. **Enable pre-commit and CI verification** so future changes enforce drift and test gates automatically:
   ```bash
   spechatch install-hooks
   spechatch ci init --provider github
   ```

---

## Honest Verdict: Which Should You Pick?

- **Pick GitHub Spec Kit** if you want a minimal, low-ceremony MIT starter kit backed by GitHub, you primarily work solo or with a single AI assistant, and you prefer prompt-guided workflows without strict pre-commit/CI enforcement.
- **Pick SpecHatch** if you are shipping production software with multiple developers or AI editors and need **mechanical enforcement**: zero-LLM-key drift checks, fake-green test linting, JUnit-to-spec attribution, canonical `Makefile`/`justfile` entrypoints, scoped ADRs (`DEC-*`) and Lessons (`LL-*`), a 9-IDE rule compiler, and an optional Live Spec Board.

### Where SpecHatch is overkill (trade-offs)

SpecHatch is an independent open-source project with a smaller community than GitHub's official toolkit, and its strict YAML frontmatter, verification gates, and lifecycle statuses add real structure. If you are building a weekend prototype, a one-off script, or a small solo repo where you just want lightweight Markdown templates with zero configuration ceremony, **GitHub Spec Kit is simpler and faster to start with**.

### Ready to try SpecHatch locally?

Start 100% offline in any Git repository—no server or LLM API key required:

- [Getting Started (Local SDD)](/guides/getting-started/) — Install SpecHatch, scan your repo, and ship your first verified spec in 5 minutes.
- [SDD Tools Compared: Spec Kit, Kiro & OpenSpec](/guides/spec-driven-development-tools-compared/) — Broader 4-tool comparison including AWS Kiro and OpenSpec.
- [Prevent AI Coding Agent Drift in Git](/guides/prevent-ai-coding-agent-drift/) — See how `verify --staged --lint-tests` catches regressions before merge.
