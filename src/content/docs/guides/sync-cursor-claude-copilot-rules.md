---
title: "Sync Cursor, Claude Code & Copilot Rules"
description: "Stop maintaining CLAUDE.md, .cursor/rules/, AGENTS.md, and Copilot instructions by hand. Consolidate AI coding rules into one Git source and compile deterministically to 9 IDEs."
---

When an engineering team uses more than one AI coding editor, instruction files multiply fast: `.cursor/rules/*.mdc` for Cursor, `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `AGENTS.md` for OpenAI Codex, plus separate formats for Windsurf, Antigravity, Cline, Roo Code, and Continue.

Within a few weeks, those files diverge. One developer updates a testing rule in `CLAUDE.md`, another adds a security guardrail in `.cursor/rules/`, and everyone else's AI assistant keeps following outdated instructions.

This guide shows how to replace scattered editor configs with a **single canonical source in Git** using SpecHatch's Universal Agent Compiler—including automatic drift detection and prompt-injection scanning.

## Supported 9-IDE compilation matrix

Author your rules and skills once in `.spechatch/agents/` (or `.agents/`), and SpecHatch compiles native, idiomatic files for every editor your team uses:

| AI Editor / Agent | Compiled Output Target | Format |
| --- | --- | --- |
| **Cursor** | `.cursor/rules/*.mdc` | Frontmatter MDC rules |
| **Claude Code** | `CLAUDE.md` + `.claude/skills/` | Markdown + skills |
| **OpenAI Codex** | `AGENTS.md` + `.agents/skills/` | AGENTS standard |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Repository instructions |
| **Antigravity** | `.agents/rules/` + `.agents/skills/` | Native rules & skills |
| **Windsurf** | `.windsurfrules` / `.windsurf/rules/` | Windsurf rules |
| **Cline** | `.clinerules` | Cline instructions |
| **Roo Code** | `.roorules` | Roo instructions |
| **Continue** | `.continue/rules/` | Continue Markdown rules |

## Why manual rule syncing breaks down

- **Silent rule drift:** Nothing warns you when `.cursor/rules/` and `CLAUDE.md` disagree on formatting, test commands, or forbidden patterns.
- **Copy-paste fatigue:** Updating one convention across 4 or 5 files means developers stop updating them altogether.
- **Unvetted prompt-injection risk:** Pasting community rules or skills directly into `.cursor/rules/` or `CLAUDE.md` without scanning can smuggle hidden exfiltration instructions or secrets into every developer's IDE session.
- **Noisy pull requests:** Generated editor files create merge conflicts if teams lack a clean strategy for committing vs. gitignoring targets.

## Step 1: Import and deduplicate your existing rules

If your repository already has editor-specific files (`CLAUDE.md`, `.cursor/rules/`, `.github/copilot-instructions.md`, etc.), you do not need to rewrite them from scratch. Preview what SpecHatch discovers first:

```bash
spechatch agents import --dry-run
```

Once the dry-run looks right, import and normalize them into your canonical source:

```bash
spechatch agents import
```

SpecHatch extracts and deduplicates your existing rules into clean, portable Markdown files with YAML frontmatter so you immediately have one source of truth.

## Step 2: Author rules and skills once

Keep your team's coding standards, canonical command entrypoints, and architectural boundaries in one place:

```markdown
---
id: testing-standards
description: Require real unit tests for every behavior change
globs:
  - "src/**"
  - "tests/**"
---

- Write or update tests before changing implementation code.
- Never skip assertions, use `assert True`, or silence failing tests to get a green build.
- Always run tests through the canonical `Makefile` or `package.json` target (`make test`).
```

You can also install vetted, locale-aware skills and rules from SpecHatch's built-in catalog—including `/spechatch-checkpoint`, `spechatch-lessons`, `spechatch-retro`, and `tdd-first`:

```bash
spechatch agents list
spechatch agents add spechatch-checkpoint spechatch-lessons tdd-first --sync
```

## Step 3: Compile deterministically to all configured IDEs

Declare your team's target editors in `spechatch.project.yml`:

```yaml
agents:
  targets:
    - cursor
    - claude-code
    - codex
    - copilot
    - antigravity
  gitignore_targets: false
```

Then compile all targets in a single deterministic command:

```bash
spechatch agents sync
```

Before writing a single file to disk, SpecHatch runs built-in security checks over every rule and skill—flagging prompt-injection patterns, hidden Unicode control characters, and accidentally pasted secrets.

### Clean Git diffs: commit targets or gitignore them?

Both team styles are first-class:
- **Commit compiled targets (`gitignore_targets: false`):** Zero setup for new contributors—cloning the repo immediately gives Cursor, Claude Code, and Copilot up-to-date rules.
- **Gitignore compiled targets (`gitignore_targets: true`):** Keeps PR diffs strictly focused on `.spechatch/agents/`. Each developer regenerates their local IDE files with `spechatch agents sync` (or automatically via a Git hook).

## Step 4: Enforce sync and security in pre-commit and CI

If a developer edits `CLAUDE.md` or `.cursor/rules/*.mdc` directly instead of editing the canonical source, `spechatch verify` catches the desynchronization immediately:

```bash
spechatch verify --staged
spechatch security audit
```

Adding those two commands to your CI pipeline guarantees that:
1. Every AI IDE's rules stay 100% synchronized with the canonical source.
2. No unvetted prompt-injection payloads or hardcoded credentials enter your agent instructions.
3. Canonical command entrypoints (`make test`, `make lint`) stay aligned with `spechatch.project.yml`.

## Frequently Asked Questions

### Can I keep custom, repo-specific rules alongside SpecHatch's managed rules?
Yes. Managed rules carry a `<!-- managed-by: spechatch -->` marker so `spechatch agents sync` updates managed guardrails cleanly without clobbering your custom domain rules.

### What if my team uses an organization-wide set of rules across 20 repositories?
SpecHatch supports an **Org Pack Registry** (`spechatch agents market` / custom registry URLs) so platform teams can publish versioned rule and skill packs once and sync them across every microservice repo.

### Does rule compilation require an LLM or network connection?
No. Compilation is 100% deterministic and offline—identical inputs always produce byte-for-byte identical IDE files across macOS, Linux, and Windows.

## Next steps

- Compare multi-IDE workflows in [Spec-Driven Development Tools Compared](/guides/spec-driven-development-tools-compared/).
- Read the full [Universal Agent Compiler](/guides/universal-agent-compiler/) specification for the 9-IDE matrix and Org Pack Registry.
- Configure [AI Agent Security & Prompt-Injection Defense](/guides/agent-security-and-prompt-injection/) to enforce SARIF scans and IDE sandboxes.
- Connect the [AI Agents & Native MCP](/guides/ai-agents-and-mcp/) server so agents can query specs, `DEC-*` decisions, and `LL-*` lessons directly.
