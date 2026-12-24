---
title: "Harness Engineering: Why Prompting Alone Fails AI Coding Teams"
description: "Move beyond fragile prompts and bloated instruction files. Learn how deterministic harness engineering—compounding memory, selective invalidation, and bounded repair loops—keeps AI coding agents reliable at team scale."
---

Early AI coding workflows revolved around **prompt engineering**: tweaking wording, pasting more context, and stuffing ever-longer checklists into `CLAUDE.md`, `.cursorrules`, or `AGENTS.md`. That works for a single developer prototyping a greenfield script—and breaks down fast once a real team ships with AI agents week after week.

The reason is structural: **prompts are advisory, not enforceable.** When models compact context, start a fresh session, or edit a multi-file codebase, prose instructions degrade quietly. Production teams are shifting from prompt crafting to **harness engineering**—wrapping AI coding agents in deterministic, Git-native feedback loops that enforce memory, dependency hygiene, and retry bounds outside the model.

## 1. Where prompting alone hits a ceiling

Even with frontier models, prompt-only workflows repeatedly fail in three predictable ways:

- **Session amnesia and prompt bloat:** Every time an agent hits a subtle bug (a MySQL migration quirk, a flaky fixture, a rejected library), teams append another paragraph to a global rules file. Within weeks, the rules file is thousands of tokens long, mostly irrelevant to the current file, and routinely ignored.
- **Silent upstream drift:** When a shared API contract or spec changes after merge, downstream features that were built against the old contract keep passing stale unit tests—until production breaks.
- **Unbounded retry loops:** When verification fails, an autonomous agent will happily re-edit the same function 10 times, burning tokens and context while producing the exact same error signature over and over.

## 2. Prompt Engineering vs. Harness Engineering

| Dimension | Prompt Engineering | Deterministic Harness Engineering |
| :--- | :--- | :--- |
| **Memory across sessions** | Global prose files that grow until ignored | File-scoped `LL-*` lessons and `DEC-*` decisions injected only when relevant |
| **Test failure recovery** | Agent guesses from raw stack traces | JUnit `error_signature` automatically matches past `LL-*` fixes |
| **Dependency changes** | Manual re-audit or silent drift | SHA-256 `upstream_hashes` surgically flag only stale `depends_on:` specs |
| **Retry behavior** | Ad-hoc loops until user hits Ctrl+C | Deterministic `max_attempts` + `stall_threshold` raising `needs_human` |
| **Human handoff** | Reviewer digs through chat logs and diffs | One-command `--review-package` bundling intent, ACs, diff, and loop state |

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

## 3. Primitive 1: Compounding, file-scoped memory

A real engineering harness learns from mistakes **without** turning your system prompt into a 10-page wiki.

In SpecHatch, teams separate **architectural choices** (`DEC-*`) from **operational lessons** (`LL-*`). Each lesson is a small Git-tracked Markdown file under `specs/lessons/` scoped to specific path globs and an optional `error_signature` regex:

```bash
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value"
```

Two things happen automatically from that point on:

1. **Scoped injection:** When an agent calls `spechatch_context`, it receives only the active `LL-*` lessons and `DEC-*` decisions relevant to the files it is touching.
2. **Failure-triggered recall:** When `spechatch test run` parses JUnit XML failures, any failing stack trace matching `error_signature` surfaces the exact lesson in `matched_lessons`—so the agent fixes the root cause on the first try.

## 4. Primitive 2: Selective upstream invalidation

In multi-spec repositories, specs build on each other via `depends_on:`. Re-verifying the entire repository after every post-merge revision is too slow, while ignoring downstream specs guarantees drift.

SpecHatch tracks SHA-256 content fingerprints (`upstream_hashes`) on every `depends_on:` edge. When an upstream spec is revised (`spechatch revise`), SpecHatch deterministically computes which downstream specs are now stale (`needs_revalidation`)—either immediate dependents (`invalidation_depth: direct`) or the full chain (`transitive`)—without touching unrelated work:

```bash
# Inspect stale downstream specs across verify, ROADMAP.md, and the Live Board
spechatch verify

# Re-snapshot upstream hashes after confirming downstream compatibility
spechatch revalidate 000136
```

## 5. Primitive 3: Bounded repair loops and human review packages

Autonomous agents should retry *productive* fixes and stop immediately when they are stuck.

SpecHatch maintains a local, gitignored run ledger (`.spechatch/runs/<spec_id>.json`) that evaluates every `spechatch verify --spec <id>` run into four deterministic states:

- **`accepted`**: 0 blocking findings; attempt counter resets.
- **`repair_needed`**: Findings changed and attempts remain below `max_attempts`.
- **`blocked`** (`needs_human: true`): The exact same sorted finding signature repeated `stall_threshold` consecutive times—the agent is spinning in place.
- **`exhausted`** (`needs_human: true`): Attempt count reached `max_attempts`.

When `needs_human: true` triggers—or when a spec reaches a human approval checkpoint—a single command produces a complete, review-ready summary:

```bash
spechatch understand 000136 --review-package
```

The reviewer gets the spec's BDD Acceptance Criteria progress, linked tests, repair-loop state, upstream dependency health, active `DEC-*`/`LL-*` context, and Git diff summary in one place.

## 6. Frequently Asked Questions

### Does harness engineering replace prompt engineering?
No—clear specifications and acceptance criteria still matter. Harness engineering replaces *fragile prose reminders* with deterministic checks (Git hooks, schema validation, content hashes, JUnit attribution, and bounded retry state) so model compliance does not depend on luck.

### Does SpecHatch's harness require extra LLM calls or cloud lock-in?
No. Lessons matching, upstream hash invalidation, repair-loop stall detection, and review package generation are 100% deterministic Python/CLI logic with **zero LLM calls** and work completely offline in Git. The optional Incubator server adds multi-developer sync and a Live Spec Board.

### How does this work across Cursor, Claude Code, Codex, and Copilot?
SpecHatch compiles your rules and skills to 9 IDEs (`spechatch agents compile`) and exposes the same deterministic harness over its native 11-tool MCP server (`spechatch mcp`), so every developer and agent shares the exact same guardrails.

## Next steps

- Read the complete technical guide: **[Harness Engineering in SpecHatch](/guides/harness-engineering/)**.
- Combine with **[Prevent AI Coding Agent Drift in Git](/guides/prevent-ai-coding-agent-drift/)** and **[Truth-Driven Lifecycle Engineering (TDLE)](/guides/truth-driven-lifecycle-engineering/)**.
- Set up **[Architectural Decision Registry (`DEC-*`)](/guides/architectural-decisions/)** alongside `LL-*` lessons.
