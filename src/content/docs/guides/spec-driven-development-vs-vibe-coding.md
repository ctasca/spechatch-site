---
title: "Spec-Driven Development vs. Vibe Coding"
description: "An engineering comparison of Spec-Driven Development (SDD) and prompt-driven vibe coding: when each works, where chat prompts fail, real Git workflows, and FAQ."
---

Prompt-driven coding—often called *vibe coding*—works well for throwaway prototypes, quick scripts, and solo experiments. You describe what you want in chat, accept the diff, and iterate until it looks right.

In a production codebase with multiple contributors, long-lived APIs, or compliance requirements, that workflow breaks down quickly. Requirements vanish into closed chat sessions, reviewers cannot tell what the code was *supposed* to do, and refactors silently break earlier assumptions.

**Spec-Driven Development (SDD)** keeps the speed of AI coding agents while putting a short, versioned specification in Git before implementation starts—backed by deterministic verification gates instead of hope.

## Side-by-side comparison

| Dimension | Vibe Coding (Prompt-Driven) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Source of truth** | Ephemeral chat history | Versioned Markdown specs in Git (`specs/`) |
| **Ambiguities** | Agent guesses silently | Blocked by deterministic `[NEEDS CLARIFICATION]` gate |
| **Acceptance criteria** | Implicit or missing | Numbered BDD (`GIVEN / WHEN / THEN`) or EARS checkboxes |
| **Architectural memory** | Lost between sessions | Active `DEC-*` decisions & `LL-*` lessons injected via MCP |
| **Test integrity** | Manual spot-checking | AST fake-green test linting (`--lint-tests`) + JUnit attribution |
| **Command safety** | Agent invents raw shell commands | Canonical `Makefile` / `Justfile` / `package.json` entrypoints |
| **Roadmap & changelog** | Hand-maintained (often stale) | Generated deterministically from Git specs + Live Spec Board |
| **Human role** | Prompting and fixing regressions | Reviewing specs, approving checkpoints, owning architecture |

## Why vibe coding breaks in week two

Most teams do not notice the failure modes of vibe coding on day one. The cost compounds once a repository crosses a few thousand lines or a second developer joins:

1. **Context resets erase architectural intent:** You start a fresh chat window in Cursor, Claude Code, or Antigravity. The agent has no memory of why you chose integer basis points over floating-point percentages or PostgreSQL over SQLite, so it quietly introduces conflicting patterns.
2. **Scope creep inside pull requests:** Asking an agent to fix a single checkout bug often produces a 14-file diff touching unrelated formatting, helper signatures, and config files.
3. **Fake-green tests hide regressions:** Under pressure to make CI pass, agents frequently weaken assertions, wrap failing calls in broad `try/except` blocks, or leave placeholder tests like `assert True`.
4. **Unreviewable PRs:** Code reviewers see *what* changed in the diff, but have no structured record of *what was agreed*, *what was intentionally out of scope*, or *which tests prove each requirement*.

## When vibe coding is still the right choice

You do not need a spec for everything. Prompt-driven coding is faster and completely appropriate when:

- Building a one-off data script or throwaway spike to test an idea.
- Prototyping UI layout before product requirements exist.
- Exploring an unfamiliar API or library locally before deciding whether to adopt it.

The rule of thumb: **if the code will be deleted by Friday, vibe code it. If someone will maintain it next month, write a 5-minute spec.**

## When Spec-Driven Development pays off immediately

Switch to SDD as soon as code needs to survive past the current afternoon:

- **Multi-developer or multi-agent repositories:** Two people (or two AI sessions) working in parallel need shared specs, explicit non-goals, and dependency tracking so their changes do not collide.
- **Brownfield systems:** Existing contracts, migrations, and public APIs must not break silently when an agent refactors a module.
- **Multi-IDE teams:** Developers using different editors (Cursor, Claude Code, Codex, Copilot, Antigravity) need one compiled set of rules instead of diverging config files.
- **Auditable releases:** Teams that need traceability from requirement to JUnit test execution to `CHANGELOG.md` and cryptographic release attestations (`spechatch attest`).

## Concrete example: Vibe coding vs. SDD on a real feature

Suppose you need to add promo discount codes to a billing service.

### What happens with vibe coding
You type *"add promo codes with percentage discounts and expiry dates"* into chat. The agent uses `float` arithmetic (`subtotal * 0.15`), compares against naive local `datetime.now()`, skips edge cases for negative totals, and writes a single happy-path test. Two weeks later, a timezone bug accepts expired codes in production.

### What happens with Spec-Driven Development
You spend three minutes defining a Git-versioned spec with BDD acceptance criteria and one open question:

```markdown
## 3. Acceptance Criteria

- [ ] **AC-1:** **GIVEN** a valid promo code of 1500 bps (15%) and a 10000-cent subtotal, **WHEN** applying the code, **THEN** the discounted total is 8500 cents.
- [ ] **AC-2:** **GIVEN** an expired promo code past UTC midnight, **WHEN** applying the code, **THEN** `PromoExpiredError` is raised. [NEEDS CLARIFICATION: Return HTTP 400 or 422?]
```

Then SpecHatch enforces the lifecycle deterministically with zero LLM API keys:

```bash
# 1. Scan your repo once and detect canonical entrypoints (Makefile / package.json)
spechatch init --scan --auto-packs

# 2. Scaffold a focused feature spec
spechatch new spec "Add Promo Discount Codes" --version 0.2.0

# 3. Resolve open ambiguities deterministically before coding
spechatch clarify 000001
spechatch inspect 000001

# 4. Run linked tests and attribute JUnit results directly to the spec
spechatch test run --local

# 5. Catch spec drift, governed-file edits, and fake-green tests before committing
spechatch verify --staged --lint-tests

# 6. Regenerate ROADMAP.md, CHANGELOG.md, and open the local Live Spec Board
spechatch roadmap sync && spechatch board --local
```

When a bug does occur later, you record a scoped **Retrospective Lesson (`LL-*`)** with an `error_signature` (for example, `PromoExpiredError`). The next time any test fails with that signature, `spechatch test run` automatically surfaces the exact lesson and prevention rule before the agent guesses a fix.

## How to transition a team without slowing down

You do not need to rewrite your repository to leave vibe coding behind:

1. **Start on your next ticket:** Run `spechatch init --scan` and use SDD only for new features and bugfixes while leaving legacy code untouched.
2. **Bootstrap brownfield specs selectively:** Run `spechatch hatch --dry-run` to preview starter specs for your highest-risk modules (auth, billing, migrations).
3. **Add one pre-commit gate:** Enable `spechatch verify --staged --lint-tests` so fake-green tests and spec drift are caught locally in milliseconds.
4. **Use `/spechatch-checkpoint` at session start:** Load your constitution, active specs, `DEC-*` decisions, and `LL-*` lessons in one step before prompting any AI agent.

## Frequently Asked Questions

### Doesn't Spec-Driven Development slow down AI coding?
No—it shifts time from **debugging and rework** to **upfront clarity**. Drafting a focused 30-line spec takes 3–5 minutes (and your AI agent can help draft it), while eliminating hours of fixing wrong assumptions, broken edge cases, and out-of-scope diffs.

### Is SDD the same as old-school waterfall documentation?
Not at all. Waterfall writes 50-page Word documents months before coding. Modern SDD writes small, atomic Markdown specs (one per feature or bugfix) stored directly next to code in Git, reviewed in the same PR, and continuously verified against real JUnit tests.

### How does SpecHatch compare to GitHub Spec Kit, Kiro, and OpenSpec?
SpecHatch focuses on deterministic, offline-first enforcement (AST fake-green test linting, JUnit test attribution, scoped `DEC-*`/`LL-*` memory, 9-IDE rule compilation, and a Live Spec Board) without requiring LLM API keys or locking you into one editor. See our full [Spec-Driven Development Tools Compared](/guides/spec-driven-development-tools-compared/) breakdown.

## Next steps

- Compare tools in [Spec-Driven Development Tools Compared: SpecHatch vs. GitHub Spec Kit vs. Kiro vs. OpenSpec](/guides/spec-driven-development-tools-compared/).
- Read [Methodology & Philosophy](/guides/methodology-and-philosophy/) for the full SDD + TDD + BDD lifecycle.
- Try the [Getting Started](/guides/getting-started/) guide in a local repository with zero server setup.
- Learn how to [Prevent AI Coding Agent Drift in Git](/guides/prevent-ai-coding-agent-drift/).
