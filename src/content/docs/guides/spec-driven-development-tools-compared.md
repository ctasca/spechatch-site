---
title: "Spec-Driven Development Tools Compared: SpecHatch vs. GitHub Spec Kit vs. Kiro vs. OpenSpec"
description: "An honest engineering comparison of SpecHatch, GitHub Spec Kit, AWS Kiro, and OpenSpec: offline enforcement, MCP servers, test attribution, multi-IDE sync, and live boards."
---

**Spec-Driven Development (SDD)** has quickly become the standard antidote to fragile, chat-only "vibe coding." Instead of letting an AI coding agent improvise from ephemeral prompts, SDD puts versioned Markdown specifications in Git before implementation begins.

In 2026, four tools dominate the SDD conversation: **SpecHatch**, **GitHub Spec Kit**, **Kiro (by AWS)**, and **OpenSpec (by Fission AI)**. They share a core belief—*intent belongs in version-controlled files, not chat history*—but they make very different architectural trade-offs around enforcement, IDE lock-in, testing, and team visibility.

This guide compares all four honestly so you can pick the right fit for your codebase.

## Quick Decision Guide (TL;DR)

- **Choose [GitHub Spec Kit](https://github.com/github/spec-kit)** if you want a lightweight, agent-agnostic slash-command starter workflow (`/specify`, `/plan`, `/tasks`) backed by GitHub's ecosystem with minimal setup.
- **Choose [Kiro](https://kiro.dev)** if you want a full, AWS-backed AI IDE (Code OSS / VS Code fork) with native EARS-syntax specs, steering files, and event-driven IDE hooks built directly into the editor UI.
- **Choose [OpenSpec](https://openspec.dev)** if you want a low-friction, brownfield-friendly Node/npm CLI using fluid *delta specs* (`openspec/changes/`) across 30+ AI assistants without rigid phase gates.
- **Choose SpecHatch** if you want **deterministic, zero-LLM-API-key enforcement** that scales from **solo offline Git workflows** to **real-time multi-developer & multi-agent team collaboration** via the self-hosted **Incubator server**—combining strict drift verification, fake-green test linting (`--lint-tests`), JUnit test-to-spec attribution, institutional memory (`DEC-*` & `LL-*`), a 9-IDE rule compiler, an 11-tool MCP server, and a **Live Spec Board & Dependency Graph**.

---

## Side-by-Side Feature Matrix

| Capability | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) | Kiro (AWS) | OpenSpec (`openspec`) |
| --- | --- | --- | --- | --- |
| **Form factor** | Python CLI + 11-tool MCP + optional Incubator | Python CLI + slash commands | Full AI IDE (VS Code / Code OSS) | Node/npm CLI + `/opsx:*` skills |
| **Open source & license** | Open source (MIT), 100% local core | Open source (MIT) | Proprietary IDE (AWS) | Open source (MIT) |
| **Zero LLM API keys required** | **Yes** — all CLI gates are 100% deterministic | CLI scaffolding is local; workflow relies on IDE LLM | Requires Kiro / AWS AI backend | CLI is local; workflow relies on IDE LLM |
| **Editor / Agent support** | **Editor-agnostic** (compiles rules/skills for 9 AI IDEs) | **Agent-agnostic** (10+ AI assistants) | **Kiro IDE only** | **Agent-agnostic** (30+ AI assistants) |
| **Spec format in Git** | Markdown + strict YAML frontmatter (`specs/`) | Markdown (`.specify/`) | Markdown + EARS (`.kiro/specs/`) | Markdown delta specs (`openspec/changes/`) |
| **Clarification & ambiguity gate** | Deterministic `clarify` + `inspect` (blocks `[NEEDS CLARIFICATION]`) | `/clarify` slash command (LLM-driven) | Interactive EARS refinement in IDE | `/opsx:explore` (LLM-driven) |
| **Fake-green test detection** | **Yes** (`verify --lint-tests` AST check for empty/trivial tests) | No | No (hooks can run tests) | No |
| **JUnit test-to-spec attribution** | **Yes** (`test run` maps pass/fail/regression per spec) | No | No | No |
| **Architectural Decisions (`DEC-*`)** | **Yes** — scoped to file globs, warned on staged diffs | Constitution file only | Steering files (`.kiro/steering/`) | `design.md` per change |
| **Lessons Learned (`LL-*`) & Retro** | **Yes** — auto-matched on `error_signature` + `spechatch retro` | No | No | No |
| **Canonical command entrypoints** | **Yes** — enforces `Makefile`/`Justfile`/`package.json` & forbids raw binaries | No | IDE Hooks (`.kiro/hooks/`) | Custom schemas (`config.yaml`) |
| **Native MCP server** | **Yes** — production 11-tool (`full`) / 5-tool (`core`) stdio MCP | Experimental local stdio MCP | Consumes MCP servers as a client | Skill-based (no dedicated MCP server) |
| **Solo vs. Team Collaboration** | **Both:** 100% offline solo mode **+** self-hosted **Incubator** server (real-time leases, shared SSE board, multi-dev test ledger, webhooks) | Solo / Git PRs only | Solo IDE / Git PRs only | Solo / Git PRs (beta cross-repo planning store) |
| **Live Spec Board & Dependency Graph** | **Yes** (`spechatch board --local` or multi-dev Incubator SSE with per-user test spinners) | No | Built-in IDE spec panel | No |
| **Cryptographic release attestation** | **Yes** (`spechatch attest` SHA-256 truth bundle) | No | No | No |

---

## Deep Dive: Where Each Tool Shines (and Its Trade-Offs)

### 1. GitHub Spec Kit (`specify`)

**What it is:** An open-source toolkit from GitHub that pairs a Python CLI (`specify init`, `specify check`) with structured slash commands (`/constitution`, `/specify`, `/clarify`, `/plan`, `/tasks`, `/analyze`, `/implement`) stored under `.specify/`.

**Where it shines:**
- **Fastest mental model for GitHub teams:** Familiar phase progression from constitution → spec → plan → tasks → implementation.
- **Broad agent templates:** Supports Claude Code, GitHub Copilot, Cursor, Windsurf, Gemini CLI, and more out of the box, plus modular community extensions.
- **Zero lock-in:** Everything lives as readable Markdown in `.specify/`.

**Trade-offs:**
- **Prompt-enforced rather than deterministically enforced:** Spec Kit guides the LLM well during generation, but it does not run a strict pre-commit/CI engine that catches live spec drift, fake-green tests (`assert True`), or bypassed `Makefile` commands after the fact.
- **No built-in test attribution or live board:** Once tasks are checked off, there is no JUnit-to-spec health ledger, cryptographic attestation, or interactive dependency graph across epics.

---

### 2. Kiro (AWS)

**What it is:** A full agentic AI IDE built by AWS on Code OSS. Kiro centers the entire editor experience around three native primitives: **Specs** (`.kiro/specs/` using EARS syntax: `requirements.md`, `design.md`, `tasks.md`), **Steering** (`.kiro/steering/` for persistent project rules), and **Hooks** (`.kiro/hooks/` for event-driven automation on file save or commit).

**Where it shines:**
- **Polished all-in-one UX:** If you don't want to wire up a CLI, MCP server, and external rules yourself, Kiro integrates spec authoring, task execution, and hooks seamlessly inside one editor.
- **EARS notation by default:** Forcing requirements into `WHEN <event> THE SYSTEM SHALL <response>` catches edge cases early.
- **Automated IDE hooks:** Triggering test updates or doc syncs on file save reduces manual reminders.

**Trade-offs:**
- **IDE lock-in:** Teams standardized on Cursor, Claude Code, Codex, Windsurf, or Antigravity cannot adopt Kiro's workflow without switching editors.
- **Cloud/vendor coupling:** Unlike offline-first local CLIs, Kiro's workflow is tied to its proprietary IDE runtime rather than running deterministically in any headless CI pipeline.

---

### 3. OpenSpec (Fission AI)

**What it is:** A lightweight, open-source Node/npm CLI (`@fission-ai/openspec`) designed around *delta specs* for existing (brownfield) repositories. Instead of heavy upfront specs, you propose scoped changes in `openspec/changes/` (`proposal.md`, delta specs, `design.md`, `tasks.md`) via `/opsx:propose`, implement with `/opsx:apply`, and fold them back with `/opsx:archive`.

**Where it shines:**
- **Ultra-low friction on brownfield repos:** Delta specs feel natural when modifying existing behavior without rewriting historical documentation.
- **Massive tool compatibility:** Ships skill integrations for 30+ AI coding assistants out of the box.
- **Flexible schemas:** Teams can customize workflows in `config.yaml` without rigid lifecycle gates.

**Trade-offs:**
- **Light on verification & governance:** OpenSpec intentionally avoids strict enforcement—it does not lint tests for hollow assertions, attribute JUnit results to specs, track scoped Architectural Decisions (`DEC-*`) or auto-matched Lessons (`LL-*`), or provide a multi-developer spec board.

---

### 4. SpecHatch (`spechatch`)

**What it is:** An open-source, offline-first Python CLI, 11-tool MCP server, and optional team **Incubator** server built for **Spec-Driven Development (SDD)** and **Truth-Driven Lifecycle Engineering (TDLE)**.

**Where it shines:**
- **Deterministic enforcement without LLM API keys:** `spechatch clarify`, `inspect`, `verify --staged --lint-tests`, `security audit`, `test run`, `attest`, and `retro` all run locally in milliseconds with zero LLM calls and identical behavior in local pre-commit hooks and CI.
- **Real anti-drift & fake-green test defense:** Detects unverified edits to completed specs, flags hollow/assertion-free tests via AST linting, and attributes JUnit XML pass/fail results directly to every spec.
- **Institutional memory that actively intervenes:** Scoped Architectural Decisions (`DEC-*`) warn whenever an agent touches a governed file glob, and Retrospective Lessons (`LL-*`) automatically match against failing test stack traces (`error_signature`) so agents stop repeating the same production bug.
- **9-IDE Universal Agent Compiler:** Author rules and skills once in `.agents/` and compile them cleanly to Cursor, Claude Code, Codex, Copilot, Windsurf, Cline, Antigravity, Roo Code, and Gemini CLI—including **Canonical Command Entrypoints** that forbid raw binaries (`pytest`, `mypy`) in favor of `make test` or `npm run`.
- **Live Spec Board & Dependency Graph:** Run `spechatch board --local` (zero server) or connect to a shared Incubator for real-time Kanban columns, DAG lineage graphs, Decisions, Lessons, and per-user test-running spinners.

**Trade-offs:**
- **More structured than a pure prompt kit:** Because SpecHatch enforces strict frontmatter, BDD/EARS acceptance criteria, and human checkpoints (`approved`, `done`), it is overkill for throwaway weekend prototypes (where plain chat or a lighter starter kit is faster).
- **Optional team server:** While 100% of core SDD works offline in Git, multi-developer real-time leases and shared SSE boards require running the self-hosted Incubator (`spechatch serve`).

---

## Solo Development vs. Team Collaboration (The Incubator Advantage)

Most SDD tools—including GitHub Spec Kit, Kiro, and OpenSpec—are designed primarily for a **single developer working in a single local checkout**. When a team of 5–50 engineers (plus parallel AI agents) works on the same repository, Git pull requests alone do not tell you *who is actively implementing spec `000042` right now*, *whose regression test suite is currently running*, or *which completed spec just regressed on another branch*.

SpecHatch is designed to cover **both worlds without lock-in**:

- **Solo & Offline Mode (zero server):** Run every SDD and TDLE command (`init`, `new`, `clarify`, `inspect`, `verify --staged --lint-tests`, `test run --local`, `board --local`, `attest`, `retro`) directly against Git with zero infrastructure.
- **Team Mode (self-hosted Incubator server via `spechatch serve`):** Deploy a lightweight FastAPI server backed by **SQLite, PostgreSQL, MySQL, or MariaDB** (locally, in Docker, or on Cloud Run) to unlock real-time team collaboration:
  - **Active Spec Leases:** Developers and AI agents see who currently holds a lease on each spec before starting parallel work, preventing duplicate effort and merge collisions.
  - **Real-Time Live Spec Board (SSE):** Every status transition, test run, per-user test/regression spinner, `DEC-*` decision, and `LL-*` lesson streams live to the entire team's browser—with zero polling overhead.
  - **Shared Test Health & Institutional Memory:** Centralized JUnit pass/fail/regression history per spec, org-wide `LL-*` lessons, project-scoped API keys, and Slack / Microsoft Teams / generic webhooks.

---

## Prompt-Driven SDD vs. Deterministic Enforcement

The biggest architectural split between these four tools is **what happens after the spec is written**:

```text
Prompt-Driven SDD (Spec Kit, OpenSpec)
  Spec in Git ──▶ LLM reads prompt ──▶ Writes code ──▶ Manual review

Integrated AI IDE (Kiro)
  Spec in IDE ──▶ Kiro agent + IDE hooks ──▶ Writes code (tied to Kiro)

Truth-Driven SDD (SpecHatch)
  Spec + DEC-* + LL-* in Git
       │
       ├──▶ Compiled to 9 IDEs + 11-tool MCP Server
       ├──▶ Deterministic pre-commit & CI gates (verify --staged --lint-tests)
       ├──▶ JUnit test attribution + error_signature lesson matching
       └──▶ Live Spec Board + SHA-256 release attestation (spechatch attest)
```

If your main pain point is *"I want the AI to plan before coding,"* all four tools solve that. If your pain point is *"the AI drifts in week two, skips our Makefile, writes empty tests, forgets our architecture, and breaks completed features across a multi-IDE team,"* deterministic enforcement is what closes the gap.

---

## Adopting SpecHatch on an Existing Repo (or Migrating)

Because GitHub Spec Kit, Kiro, OpenSpec, and SpecHatch all store plain Markdown in Git, switching—or adopting SpecHatch on a brownfield codebase—takes under a minute:

```bash
# 1. Install SpecHatch (CLI + MCP server)
uv tool install "spechatch[mcp]"

# 2. Scan your existing repository and detect canonical entrypoints
spechatch init --scan --auto-packs

# 3. Bootstrap draft specs from existing modules (dry-run first)
spechatch hatch --dry-run

# 4. Open your local Live Spec Board & Dependency Graph
spechatch board --local
```

---

## Frequently Asked Questions

### Can my team use SpecHatch if developers use different AI IDEs?
Yes. That is one of SpecHatch's primary design goals. One developer can use **Cursor**, another **Claude Code**, and another **Antigravity** or **Codex**—all sharing the exact same `specs/`, `DEC-*` decisions, `LL-*` lessons, compiled rules, and MCP server.

### Does SpecHatch require an OpenAI, Anthropic, or Gemini API key?
No. Every core SpecHatch command—including `clarify`, `inspect`, `verify`, `test run`, `security audit`, `board --local`, `attest`, and `retro`—is 100% deterministic and offline-first. Your existing IDE or coding agent provides the LLM; SpecHatch provides the guardrails and verification engine.

### Can I use EARS syntax like Kiro inside SpecHatch?
Yes. SpecHatch supports both **BDD (`GIVEN / WHEN / THEN`)** and **EARS (`WHEN ... THE SYSTEM SHALL ...`)** acceptance criteria templates, configurable in `spechatch.project.yml`.

### Is SpecHatch only for Python repositories?
No. Although the CLI is distributed as a Python package (`uv tool install`, `pipx`, or `pip`), SpecHatch is completely language-agnostic. It works with TypeScript/Node, Go, Rust, PHP, Java, Ruby, and monorepos—scanning `package.json`, `Makefile`, `Justfile`, `Cargo.toml`, and `composer.json` automatically.

## Next steps

- Try the [Getting Started (Local SDD)](/guides/getting-started/) guide in 30 seconds.
- Read [Spec-Driven Development vs. Vibe Coding](/guides/spec-driven-development-vs-vibe-coding/) for when to use specs vs. quick prototypes.
- Learn how to [Prevent AI Coding Agent Drift in Git](/guides/prevent-ai-coding-agent-drift/) and [Sync Cursor, Claude Code & Copilot Rules](/guides/sync-cursor-claude-copilot-rules/).
- Explore [Truth-Driven Lifecycle Engineering (TDLE)](/guides/truth-driven-lifecycle-engineering/) for test attribution and cryptographic attestation.
