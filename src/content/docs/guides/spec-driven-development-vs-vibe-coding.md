---
title: "Spec-Driven Development vs. Vibe Coding"
description: "An engineering comparison of Spec-Driven Development (SDD) and prompt-driven vibe coding: when each works, where chat prompts fail, and how to adopt SDD."
---

Prompt-driven coding—often called *vibe coding*—works well for throwaway prototypes, quick scripts, and solo experiments. You describe what you want in chat, accept the diff, and iterate until it looks right.

In a production codebase with multiple contributors, long-lived APIs, or compliance requirements, that workflow breaks down quickly. Requirements vanish into closed chat sessions, reviewers cannot tell what the code was *supposed* to do, and refactors silently break earlier assumptions.

**Spec-Driven Development (SDD)** keeps the speed of AI coding agents while putting a short, versioned specification in Git before implementation starts.

## Side-by-side comparison

| Dimension | Vibe Coding (Prompt-Driven) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Source of truth** | Ephemeral chat history | Versioned Markdown specs in Git (`specs/`) |
| **Ambiguities** | Agent guesses silently | Blocked by `[NEEDS CLARIFICATION]` gate |
| **Acceptance criteria** | Implicit or missing | Explicit `GIVEN / WHEN / THEN` checkboxes |
| **Architectural memory** | Lost between sessions | Active `DEC-*` records injected via MCP |
| **Verification** | Manual spot-checking | Automated drift checks + test execution gates |
| **Roadmap & changelog** | Hand-maintained (often stale) | Generated deterministically from Git specs |
| **Human role** | Prompting and fixing regressions | Reviewing specs, approving checkpoints, owning architecture |

## When vibe coding is the right choice

You do not need a spec for everything. Prompt-driven coding is faster and completely appropriate when:

- Building a one-off data script or throwaway spike to test an idea.
- Prototyping UI layout before requirements exist.
- Exploring an unfamiliar API or library locally.

## When Spec-Driven Development pays off

Switch to SDD as soon as code needs to survive past the current afternoon:

- **Multi-developer or multi-agent repositories:** Two people (or two AI sessions) working in parallel need shared specs and explicit non-goals so their changes do not collide.
- **Brownfield systems:** Existing contracts, migrations, and APIs must not break silently when an agent refactors a module.
- **Auditable releases:** Teams that need traceability from requirement to test to `CHANGELOG.md` without maintaining heavy external ticket workflows.

## What lightweight SDD looks like in practice

SDD is not waterfall documentation. A typical spec takes five minutes to draft—and an AI agent can help draft it—before a human approves it and implementation begins:

```bash
# 1. Scan your repo once
spechatch init --scan

# 2. Scaffold a focused feature spec
spechatch new spec "Rate Limit Public API" --version 0.4.0

# 3. Verify no open ambiguities or drift before committing
spechatch verify --staged

# 4. Regenerate ROADMAP.md and CHANGELOG.md from verified specs
spechatch roadmap sync
```

The goal is simple: spend a few minutes agreeing on *what* to build and *how to verify it* so AI agents can move at full speed without creating unreviewable tech debt.

## Next steps

- Read [Methodology & Philosophy](/guides/methodology-and-philosophy/) for the full SDD + TDD + BDD lifecycle.
- Try the [Getting Started](/guides/getting-started/) guide in a local repository with zero server setup.
- Learn how to [Prevent AI Coding Agent Drift in Git](/guides/prevent-ai-coding-agent-drift/).
