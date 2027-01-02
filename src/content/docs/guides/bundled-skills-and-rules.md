---
title: "Bundled AI Skills & Rule Packs Guide"
description: "Reference for all 34 bundled SpecHatch AI skills and 20 rule packs: what each does, how to install and sync across IDEs, and daily usage."
---

SpecHatch ships with **34 bundled AI skills** and **20 bundled rule packs** — all localized across **5 languages** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100% offline-first, and synchronized across your configured AI IDEs (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, and more) from a single `spechatch.project.yml` file.

Instead of copying fragile prompt templates between repositories, you declare which skills and rule packs your team uses and let `spechatch agents sync` keep every IDE aligned.

![SpecHatch bundled skills and rule packs catalog](/images/agents-catalog.png)

## How to Install, List & Sync

### 1. Browse the Built-In Catalog

```bash
# List all bundled skills and rule packs
spechatch skills list
spechatch rules list

# Filter by tier (core, methodology, tooling)
spechatch skills list --tier methodology
spechatch rules list --tier tooling
```

### 2. Add or Remove Skills & Rule Packs

```bash
# Add optional methodology skills (e.g., Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Add optional methodology & language rule packs
spechatch rules add conventional-commits tdd-first python-uv

# Remove a pack you no longer need
spechatch skills remove spechatch-bdd-testing

# Install a skill globally into your user-level IDE directory (no spechatch.project.yml required)
spechatch skills add spechatch-setup-wizard --global --ide auto
```

Every `add` / `remove` updates `spechatch.project.yml` and automatically syncs the generated files into your configured IDE targets.

### 3. Sync Manually Across All Configured IDEs

```bash
# Materialize managed skills and rules across all configured targets
spechatch agents sync
```

![Synchronizing skills and rules across AI IDEs](/images/agents-sync-9-ides.png)

```yaml
# spechatch.project.yml
agents:
  targets:
    - antigravity
    - cursor
    - claude
  skills:
    - spechatch-driven-development
    - spechatch-checkpoint
    - spechatch-pull-request
    - spechatch-planning-poker
  rule_packs:
    - spechatch-core
    - acceptance-criteria
    - python-uv
```

---

## Core Skills (22)

Core skills power day-to-day Spec-Driven Development, verification, institutional memory, and release readiness. Invoke them via slash commands (e.g., `/spechatch-checkpoint`, `/spechatch-review`, `/spechatch-pull-request`) or by asking your AI agent directly.

| Skill | What It Does | Grounded In |
| :--- | :--- | :--- |
| `spechatch-driven-development` | Full end-to-end SDD workflow: constitution, decisions, specify, clarify, inspect, plan, tasks, verify, and sync. | `spechatch new`, `clarify`, `verify`, `roadmap sync` |
| `spechatch-context` | Start-of-session SDD orientation: loads constitution, active specs, `DEC-*`, `LL-*`, and Git branch state. | `spechatch_context` / `spechatch status` |
| `spechatch-checkpoint` | All-in-one readiness check: SDD context, workflow alignment, MCP + Incubator health, and Git branch check. | `spechatch_context`, `spechatch_doctor` |
| `spechatch-understand` | Explains what was actually implemented for any spec, epic, bugfix, or hotfix (technical or non-technical). | `spechatch understand <ID>` |
| `spechatch-roadmap-summarize` | Generates audience-tailored sprint, release, or executive summaries (with optional webhook delivery). | `spechatch roadmap summarize` |
| `spechatch-decisions` | Queries, records, supersedes, or deprecates Architectural Decisions (`DEC-*`) and rejected alternatives. | `spechatch decisions` |
| `spechatch-lessons` | Captures, queries, retires, and promotes file-scoped retrospective Lessons Learned (`LL-*`). | `spechatch lessons` |
| `spechatch-retro` | Runs evidence-based sprint, release, or epic retrospectives and converts findings into `LL-*` / `DEC-*`. | `spechatch retro` |
| `spechatch-pull-request` | Generates deterministic, template-backed PR titles and ready-to-paste Markdown descriptions. | `spechatch git pr` |
| `spechatch-ask` | Answers SpecHatch CLI, config, and workflow questions grounded in official `spechatch.dev/guides`. | `spechatch ask` |
| `spechatch-search` | Deterministic BM25 search across local specs, epics, bugfixes, decisions, and lessons. | `spechatch search` |
| `spechatch-link-spec` | Links specs to Jira, GitHub, GitLab, Linear, Notion, and 13+ providers with reverse lookups. | `spechatch link` |
| `spechatch-release` | Runs the full TDLE release gate: `verify --lint-tests`, test attribution, security audit, SemVer, and `attest`. | `spechatch attest`, `verify`, `version` |
| `spechatch-review` | Performs spec-grounded PR/diff review against BDD `AC-*`, active `DEC-*`, and anti-fake-green checks. | `spechatch verify --diff --lint-tests` |
| `spechatch-security` | Runs defense-in-depth security audit, SARIF scans, IDE sandbox preview, and token hygiene checks. | `spechatch security audit/scan`, `sandbox` |
| `spechatch-triage` | Disciplined bugfix/hotfix workflow: search prior context, failing regression test first, fix, and attribute. | `spechatch new bugfix/hotfix`, `test run` |
| `spechatch-onboard` | Gives a new teammate or brownfield repo a 5-minute read-only SDD tour. | `spechatch setup summarize`, `hatch --dry-run` |
| `spechatch-setup-wizard` | Interactive zero-CLI setup wizard for new or brownfield repos: scans stack, generates constitution, syncs IDE skills/rules, optionally hatches starter specs & CI, and runs doctor. | `spechatch init --scan`, `constitute`, `agents sync`, `doctor` |
| `spechatch-workspace` | Zero-CLI workspace & pack manager: edit `spechatch.project.yml`, manage/import/market skills & rules, launch `spechatch board`, install hooks, scaffold `Makefile`/`justfile`, and self-update. | `spechatch config`, `agents`, `board`, `install-hooks` |
| `spechatch-spec-ops` | Zero-CLI spec maintenance & recovery: promote `BS-*`/`NTH-*` specs, open living revisions, clear `needs_revalidation`, resolve duplicate ID/ROADMAP conflicts, and sync offline `DRAFT-*` specs. | `spechatch promote`, `revise`, `revalidate`, `resolve`, `sync` |
| `spechatch-incubator-ops` | Opt-in Team Incubator ops: self-host setup, RBAC & admin management, actionable webhooks, and safe masked secret inspection. | `spechatch incubator`, `admin`, `webhook`, `secret list` |
| `spechatch-sync-cursor` | Keeps `.agents/rules/*.md` synchronized with `.cursor/rules/*.mdc` mirrors. | `spechatch rules sync` |

![Using /spechatch-ask to distinguish Lessons Learned from Architectural Decisions](/images/skill-spechatch-ask.png)

![Using /spechatch-understand to verify DEC-0001 governance before implementation](/images/skill-spechatch-understand.png)

---

## Optional Methodology Skills (12)

Install only the methodology skills that match how your team works (`spechatch skills add <name>`):

| Skill | What It Does |
| :--- | :--- |
| `spechatch-planning-poker` | Interactive Human-AI Agile Planning Poker using strict Fibonacci cards (`1, 2, 3, 5, 8, 13, 21, ?`) with blind reveal, divergence debate, and persistence via `spechatch estimate`. |
| `spechatch-bdd-testing` | Framework-agnostic BDD/Gherkin workflow translating spec `AC-*` into reusable `.feature` files and composable step definitions. |
| `spechatch-domain-driven-design` | Strategic & Tactical DDD: Event Storming, Ubiquitous Language, Bounded Contexts, Aggregates, Value Objects, and Domain Events. |
| `spechatch-architecture-design` | Evaluates architectural trade-offs (ADR-style), module boundaries, and pragmatic design patterns in `plan.md`. |
| `spechatch-hatch` | Brownfield SDD onboarding: discover code surfaces with `spechatch hatch --dry-run`, scaffold draft specs, and clarify. |
| `spechatch-blueprint` | Greenfield & major-initiative architecture blueprinting via `spechatch create blueprint` and Epic/Spec decomposition. |
| `spechatch-code-review` | Structured spec-to-diff code review checklist (correctness, edge cases, contracts, coverage). |
| `spechatch-bug-triage` | Root-cause defect workflow (reproduce, isolate invariant, failing regression test, minimal fix). |
| `spechatch-safe-refactor` | Behavior-preserving refactoring with characterization tests and small verified steps. |
| `spechatch-security-review` | Security review checklist covering secrets, authn/authz, input validation, and dependency exposure. |
| `spechatch-semver` | Semantic Versioning (`PATCH` / `MINOR` / `MAJOR`) bump workflow and synchronized manifest updates. |
| `spechatch-accessibility-audit` | WCAG 2.1 AA audit checklist (semantics, keyboard focus, ARIA, contrast, reduced motion). |

---

## Bundled Rule Packs (20)

Rule packs are persistent, always-on guardrails injected into `.agents/rules/` (and compiled to Cursor, Claude Code, Copilot, Windsurf, etc.).

### Core Rule Packs (4)
- **`spechatch-core`** — Spec-first workflow, roadmap registration, and Incubator lifecycle enforcement.
- **`gitflow`** — Never implement directly on protected default branches; branch via GitFlow and Conventional Commits.
- **`quality-gate`** — Enforce canonical lint, typecheck, and test entrypoints before committing.
- **`release`** — Synchronize SemVer version bumps across project manifests before release commits.

### Methodology Rule Packs (12)
- **`acceptance-criteria`** — Require numbered BDD `GIVEN / WHEN / THEN` `AC-*` checkboxes across specs, epics, bugfixes, and hotfixes.
- **`conventional-commits`** — Atomic commits formatted with Conventional Commits and explicit breaking-change markers.
- **`tdd-first`** — Write failing automated tests before production code; never delete or weaken assertions.
- **`security-hygiene`** — Zero hardcoded secrets, parameterized queries, input validation, and secret redaction.
- **`sql-migrations`** — Forward-only/reversible database migrations; never mutate already-applied migrations.
- **`docs-sync`** — Keep `README.md`, `.env.example`, and CLI/API docs synchronized in the same PR.
- **`always-bump-semver`** — Trigger `spechatch-semver` before every commit so manifests stay synchronized.
- **`clean-code`** — Small single-responsibility functions, guard clauses, clear naming, zero dead code.
- **`design-patterns`** — SOLID principles, composition over inheritance, and pragmatic KISS/YAGNI patterns.
- **`accessibility`** — WCAG 2.1 AA UI guardrails (semantic HTML, keyboard focus, labels, contrast, valid ARIA).
- **`domain-driven-design`** — Ubiquitous Language, Bounded Contexts/ACLs, small Aggregates by ID, immutable Value Objects.
- **`typed-config`** — Centralize runtime env vars in typed settings (no scattered `os.getenv`/`process.env`); keep `.env.example` and config docs in sync.

### Language & Tooling Rule Packs (4)
- **`python-uv`** — Modern Python + `uv` discipline (`uv run` / `uv add`, strict typing, `ruff` / `mypy`).
- **`typescript-strict`** — Strict TypeScript (`noImplicitAny`, `strictNullChecks`, explicit domain types, lockfile hygiene).
- **`go-standard`** — Idiomatic Go (`gofmt`, `go vet`, explicit `%w` error wrapping, table-driven tests).
- **`rust-cargo`** — Idiomatic Rust (`cargo fmt`, `clippy -D warnings`, `?` propagation over `.unwrap()`).

---

## Daily Usage Pattern

A typical SpecHatch session uses just 4 slash commands:

1. **Start of session:** `/spechatch-checkpoint` — loads constitution, active specs, `DEC-*`, `LL-*`, MCP health, and Git branch.
2. **Before coding:** `/spechatch-planning-poker` — plays a quick blind-reveal Fibonacci round to surface hidden constraints before writing code.
3. **Implementation:** `/spechatch-driven-development` — executes Specify → Clarify → Plan → Tasks → Implement → Verify with human checkpoints.
4. **Before PR & after sprint:** `/spechatch-pull-request` generates a ready-to-paste PR description from your template, and `/spechatch-retro` turns delivery friction into durable `LL-*` lessons.

See also: [Retrospectives & AI Planning Poker Guide](/guides/retrospectives-and-planning-poker/) · [Universal Agent Compiler](/guides/universal-agent-compiler/)
