---
title: "Prevent AI Coding Agent Drift in Git"
description: "Stop AI coding agents from inventing requirements, breaking completed specs, bypassing your Makefile, or faking passing tests. Enforce Git-native drift checks locally and in CI."
---

AI coding agents are remarkably fast at generating code, but without mechanical guardrails they introduce four predictable types of drift as a codebase grows:

- **Requirement drift:** Ambiguous prompts lead the agent to silently invent edge-case behavior instead of asking a human.
- **Regression & scope drift:** A refactor for feature B quietly alters files or behavior agreed on for completed feature A.
- **Test drift ("fake-green" tests):** An agent weakens an assertion, writes an empty stub, skips a test, or reports a passing run without executing linked tests.
- **Architectural & command drift:** Fresh chat sessions forget why the team rejected a library or pattern, and invoke raw binaries (`pytest`, `mypy`) instead of your canonical `Makefile` or `package.json` targets.

Polite prompt instructions like *"please don't break existing features"* fail as soon as the context window compacts. **SpecHatch prevents all four failure modes deterministically using local Git checks and CI gates**—with zero LLM API keys required.

## How Git-native drift defense works

```text
Draft Spec (specs/000001/)
   │
   ├── 1. spechatch clarify / inspect     ──▶ Blocks [NEEDS CLARIFICATION] before coding
   ├── 2. spechatch_context (MCP)         ──▶ Injects active DEC-* decisions & LL-* lessons
   ├── 3. spechatch test run              ──▶ Links JUnit pass/fail & auto-matches LL-* errors
   └── 4. spechatch verify --staged       ──▶ Catches live spec drift, governed files & fake tests
                --lint-tests
```

Every check runs offline in milliseconds and produces the exact same exit code locally (in pre-commit) and in GitHub Actions / GitLab CI.

## 1. Block coding until ambiguities are resolved

When drafting a specification (`specs/000001-add-promo-codes/specification.md`), unresolved product or edge-case questions are marked explicitly with `[NEEDS CLARIFICATION]`.

Before any implementation begins, run:

```bash
spechatch clarify 000001
spechatch inspect 000001
```

If any `[NEEDS CLARIFICATION]` markers remain—or if required sections like Edge Cases or numbered `GIVEN / WHEN / THEN` acceptance criteria are missing—SpecHatch blocks progression with a non-zero exit code. Connected MCP agents can call `spechatch_clarify` directly to present open questions to a human and record the answers cleanly in Git.

## 2. Guard completed specs and governed file scopes

Every completed spec records the files and tests that implement it, and every active architectural decision (`specs/decisions/DEC-*.md`) or retrospective lesson (`specs/lessons/LL-*.md`) can declare governed file globs:

```yaml
scope:
  - "src/billing/**"
  - "tests/test_billing.py"
```

Before committing, run:

```bash
spechatch verify --staged
```

If staged changes touch files tied to a completed spec, an active `DEC-*` decision, or an active `LL-*` lesson, SpecHatch surfaces a clear finding immediately:

```text
[WARN] [active_decision_scope] Staged file 'src/billing.py' is governed by active decision
       DEC-0001: Store discounts in integer basis points. Rejected: Floating-point percentages.
[WARN] [active_lesson_scope] Active lesson LL-0001 [high] applies to touched files:
       Reject expired promo codes at UTC midnight.
```

In pull requests, run the same check against your base branch:

```bash
spechatch verify --diff origin/main --lint-tests
```

## 3. Catch fake-green, hollow, and skipped tests

A green CI badge is meaningless if an AI agent commented out assertions, replaced a failing test with `pass`, or wrote `assert True`. SpecHatch includes polyglot AST-based static test linting across **Python, JavaScript/TypeScript, Go, Rust, and PHP**:

```bash
spechatch verify --lint-tests --staged
```

It flags:
- Empty or stub test bodies (`pass`, `...`, no-op arrow functions).
- Tautological assertions (`assert True`, `expect(true).toBe(true)`).
- Unexplained skipped/xfail markers introduced to hide failures.

Combined with JUnit XML test attribution (`spechatch test run`), a spec cannot be marked `done` until real linked tests execute (`executed_count > 0`) and pass. If a previously passing spec regresses, its status flips to `REGRESSED` in both the CLI cockpit and the **Live Spec Board**.

## 4. Preserve institutional memory across sessions (`DEC-*` & `LL-*`)

Chat history disappears every time you open a new thread or switch editors. Record durable architectural choices and post-incident lessons directly in Git:

```bash
# Record an architectural decision with rejected alternatives
spechatch decisions add \
  --choice "Store discounts in integer basis points" \
  --rejected "Floating-point percentages" \
  --reason "Avoid IEEE-754 rounding drift in invoice totals" \
  --scope "src/billing/**"

# Record a retrospective lesson with automatic error-signature matching
spechatch lessons add \
  --title "Reject expired promo codes at UTC midnight" \
  --severity high \
  --scope "src/billing/**" \
  --error-signature "PromoExpiredError"
```

When an AI agent starts a session via `spechatch mcp` (or `/spechatch-checkpoint`), `spechatch_context` automatically injects active decisions and lessons—and if a test fails with `PromoExpiredError`, `spechatch test run` prints the matching `LL-0001` lesson right inside the failure output.

## 5. Lock agents to canonical project commands

AI agents frequently bypass your `Makefile` or `package.json` scripts and run raw commands with missing flags or wrong virtual environments. Declare your canonical entrypoints once in `spechatch.project.yml`:

```yaml
commands:
  strict: true
  entrypoints:
    - tool: make
      file: Makefile
      forbid_raw: [pytest, ruff, mypy]
      targets:
        test: "make test"
        lint: "make lint"
        check:
          cmd: "make check"
          require_confirmation: true
```

SpecHatch compiles these entrypoints into every IDE's rules (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`, etc.), ensuring agents use your approved targets and ask for human confirmation before running expensive or destructive targets.

## 6. Automate drift checks in pre-commit and CI

Install the managed Git pre-commit hook in one command:

```bash
spechatch install-hooks
```

Or add a zero-secret CI job that verifies specs, test integrity, and security posture on every pull request:

```yaml
- name: SpecHatch anti-drift & test-lint gate
  run: |
    spechatch verify --diff origin/${{ github.base_ref }} --lint-tests
    spechatch security audit
```

## Frequently Asked Questions

### Does `spechatch verify` call an LLM or require an API key?
No. Every drift, scope, roadmap, and `--lint-tests` check is 100% deterministic Python/AST analysis running locally in milliseconds.

### What if I legitimately need to modify a file governed by a completed spec?
You simply update the spec (or create a new spec/bugfix referencing the change) and run `spechatch roadmap sync`. The gate does not block legitimate evolution—it prevents *silent, unreviewed* drift.

### Can I track drift trends across sprints?
Yes. Run `spechatch retro --since 14d` to generate an offline evidence-based retrospective summarizing shipped specs, regressions, bugfixes, and recurring friction points that should be promoted into `LL-*` lessons or `DEC-*` decisions.

## Next steps

- Compare SDD guardrails in [Spec-Driven Development Tools Compared](/guides/spec-driven-development-tools-compared/).
- Explore [Truth-Driven Lifecycle Engineering (TDLE)](/guides/truth-driven-lifecycle-engineering/) for anti-fake-green linting and SHA-256 release attestations.
- Set up the [Architectural Decision Registry](/guides/architectural-decisions/) for `DEC-*` records.
- Follow [Getting Started](/guides/getting-started/) to install the pre-commit hook in your repository.
