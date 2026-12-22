---
title: "Prevent AI Coding Agent Drift in Git"
description: "Stop AI coding agents from inventing requirements, breaking completed specs, or faking passing tests. Enforce Git-native drift checks before commit."
---

AI coding agents are fast at writing code, but without mechanical guardrails they introduce subtle drift:

- **Requirement drift:** Ambiguous prompts lead the agent to guess edge cases instead of asking.
- **Regression drift:** A refactor for feature B quietly alters behavior that was agreed on for feature A.
- **Test drift:** An agent weakens an assertion, skips a test, or reports a passing run without executing linked tests.
- **Architectural drift:** Fresh chat sessions have no memory of why the team chose one library or pattern and rejected another.

SpecHatch prevents these failure modes using local Git checks rather than relying on polite prompt instructions.

## 1. Block coding until ambiguities are resolved

When drafting a spec (`specs/SPEC-0001/specification.md`), unresolved questions are marked explicitly with `[NEEDS CLARIFICATION]`.

Before implementation begins, run:

```bash
spechatch verify
```

If any `[NEEDS CLARIFICATION]` markers remain, `spechatch verify` fails with a non-zero exit code. Connected MCP agents can also call `spechatch_clarify` to surface open questions to a human before writing code.

## 2. Guard completed specs and governed files

Every completed spec records the files and tests that implement it, and every active architectural decision (`specs/decisions/DEC-*.md`) can declare governed path globs.

Before committing, run:

```bash
spechatch verify --staged
```

If staged changes modify files tied to a completed spec or an active architectural decision, SpecHatch flags the change so a human reviews whether the spec or decision needs to be updated or superseded.

## 3. Catch fake-green and skipped tests

Passing CI is meaningless if an agent commented out assertions or wrote empty test stubs. SpecHatch includes polyglot static test linting across Python, JavaScript/TypeScript, Go, Rust, and PHP:

```bash
spechatch verify --lint-tests --staged
```

Combined with JUnit execution checks (`executed_count > 0`), a spec cannot be marked `done` until real linked tests execute and pass.

## 4. Keep architectural memory across sessions

Chat history disappears when you open a new thread. Record durable technical choices in Git-tracked decision files:

```bash
spechatch decisions add -i
```

When an AI agent starts a new session via `spechatch mcp`, `spechatch_context` automatically injects only **`active`** decisions into context—so agents stop re-proposing rejected architectures.

## 5. Restrict agents to canonical project commands

Declare your approved build, lint, and test entrypoints once in `spechatch.project.yml`:

```yaml
commands:
  strict: true
  entrypoints:
    test: "make test"
    lint: "make lint"
```

Agents invoke your canonical targets instead of inventing raw shell commands or bypassing quality gates.

## Next steps

- Explore [Truth-Driven Lifecycle Engineering (TDLE)](/guides/truth-driven-lifecycle-engineering/) for anti-fake-green linting and SHA-256 release attestations.
- Set up the [Architectural Decision Registry](/guides/architectural-decisions/) for `DEC-*` records.
- Follow [Getting Started](/guides/getting-started/) to install the pre-commit hook in your repository.
