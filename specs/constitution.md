# spechatch-site — Project Constitution

<!-- managed-by: spechatch (starter template; edit freely for your project) -->

> **Phase 0 Guardrails:** This document defines the persistent engineering principles,
> technology constraints, security rules, and quality gates that govern all human and AI
> agent work in this repository.

## 1. Purpose & SDD Principles

- **Specification as Source of Truth:** Define intent (`specification.md`), architecture
  (`plan.md`), and atomic tasks (`tasks.md`) before writing implementation code.
- **Eliminate the Ambiguity Tax:** Resolve edge cases, empty states, and error handling
  during clarification (`spechatch clarify` / `spechatch inspect`) before implementing, and
  transition statuses via `spechatch transition` / `spechatch_spec_lifecycle` (`approved`, `in_progress`, `in_review`, `done`).
- **Human Orchestration:** AI agents draft and execute bounded tasks; humans review and
  approve phase checkpoints.
- **Testable Acceptance Criteria:** Express requirements as numbered `GIVEN / WHEN / THEN`
  Acceptance Criteria verified by automated tests before marking work done.
- **Architectural Decisions (`DEC-*`):** Review active decisions and rejected alternatives
  before proposing changes to governed modules.
- **Living Specifications:** Post-merge behavioral changes start by revising the spec first.

## 2. Technology Stack & Tooling

- **Languages:** JavaScript
- **Frameworks / Libraries:** TBD
- **Package Managers:** npm

## 3. Architecture & Coding Standards

- Keep modules focused, strongly typed, and covered by automated tests.
- Prefer explicit contracts and schemas over ad-hoc dictionaries or untyped payloads.
- Keep changes scoped to the active spec; avoid unrelated refactors in feature PRs.

## 4. Security & Configuration Guardrails

- Never hardcode secrets, tokens, or credentials in source code or spec files.
- Read runtime environment variables through typed configuration settings rather than
  scattered raw environment lookups.
- Validate all external inputs at system boundaries.
- Run `spechatch verify --staged --lint-tests`, `spechatch security audit` (and `spechatch security scan` / `spechatch sandbox compile` when configured), and `spechatch attest --lint-tests` for releases.

## 5. Canonical Commands & Quality Gates

- Configure canonical commands under `commands.entrypoints` in `spechatch.project.yml`.

## 6. Spec & Branching Governance

- **Enforcement Mode:** `strict`
- **Specs Directory:** `specs`
- **Decisions Directory:** `specs/decisions`
- **Lessons Directory:** `specs/lessons`
- **Roadmap File:** `specs/ROADMAP.md`
- **Constitution File:** `specs/constitution.md`
- **Test-Required Kinds:** `epic`, `spec`, `bugfix`, `hotfix`, `code-review`
