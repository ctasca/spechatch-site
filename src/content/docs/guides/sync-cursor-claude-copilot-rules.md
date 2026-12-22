---
title: "Sync Cursor, Claude Code & Copilot Rules"
description: "Stop maintaining CLAUDE.md, .cursor/rules/, and Copilot instructions by hand. Consolidate AI coding rules into one Git source and compile to 9 IDEs."
---

When a team uses more than one AI coding editor, instruction files multiply fast: `.cursor/rules/` for Cursor, `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `AGENTS.md` for Codex, plus separate formats for Windsurf, Antigravity, Cline, Roo Code, and Continue.

Within a few weeks, the files diverge. One developer updates a testing rule in `CLAUDE.md`, another adds a security rule in `.cursor/rules/`, and everyone else's AI assistant keeps following outdated instructions.

This guide shows how to replace scattered editor configs with a single canonical source in Git using SpecHatch.

## Why manual rule syncing breaks down

- **Silent drift:** Nothing warns you when `.cursor/rules/` and `CLAUDE.md` disagree on formatting, test commands, or architectural boundaries.
- **Copy-paste fatigue:** Updating a single convention across 4 or 5 files means people stop updating them altogether.
- **Unvetted instructions:** Shared AI rule files are an overlooked prompt-injection vector if external rules or skills are pasted in without scanning.

## Step 1: Import your existing rules

If your repository already has editor-specific files, you do not need to rewrite them from scratch. Run a dry-run import to inspect what SpecHatch finds:

```bash
spechatch agents import --dry-run
```

Once the preview looks right, import and deduplicate them into `.spechatch/agents/`:

```bash
spechatch agents import
```

SpecHatch normalizes your existing rules into a single Markdown-based canonical format under `.spechatch/agents/rules/` and `.spechatch/agents/skills/`.

## Step 2: Author rules once

Keep your team's coding standards, testing expectations, and architectural boundaries in `.spechatch/agents/rules/`:

```markdown
---
id: testing-standards
description: Require real unit tests for every behavior change
globs:
  - "src/**"
  - "tests/**"
---

- Write or update tests before changing implementation code.
- Never skip assertions or silence failing tests to get a green build.
- Run tests through the canonical `Makefile` or `justfile` target.
```

You can also add vetted packs from the built-in catalog:

```bash
spechatch agents list
spechatch agents add tdd-first acceptance-criteria --sync
```

## Step 3: Compile to all 9 AI IDEs

Configure the editors your team uses in `spechatch.project.yml`, then compile deterministically:

```bash
spechatch agents sync
```

SpecHatch generates native rule and skill files for Antigravity, Cursor, Claude Code, Codex, GitHub Copilot, Windsurf, Cline, Roo Code, and Continue — while scanning every rule for prompt-injection patterns and leaked secrets before writing to disk.

### Keeping Git diffs clean

If you do not want generated IDE files cluttering pull requests, enable `gitignore_targets: true` in `spechatch.project.yml`. Only `.spechatch/agents/` is committed to Git, and each developer runs `spechatch agents sync` (or a post-checkout hook) to regenerate their local editor files.

## Step 4: Catch manual drift in CI and pre-commit

If someone edits a compiled target file directly instead of updating the canonical source, `spechatch verify` catches the mismatch immediately:

```bash
spechatch verify --staged
```

Run `spechatch verify` in CI so every pull request guarantees that all editor instructions stay synchronized with `.spechatch/agents/`.

## Next steps

- Read the full [Universal Agent Compiler](/guides/universal-agent-compiler/) specification for the 9-IDE matrix and Org Pack Registry.
- Configure [AI Agent Security & Prompt-Injection Defense](/guides/agent-security-and-prompt-injection/) to enforce SARIF scans and IDE sandboxes.
- Connect the [AI Agents & Native MCP](/guides/ai-agents-and-mcp/) server so agents can query specs and active decisions directly.
