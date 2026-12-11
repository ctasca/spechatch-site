#!/usr/bin/env node
/**
 * Sync documentation guides and screenshots from ../spechatch/docs/ into Starlight.
 *
 * - Generates cli-reference.md directly via `spechatch man --markdown` (falls back to
 *   ../spechatch/docs/cli-reference.md if uv/spechatch is unavailable).
 * - Copies narrative guides & images from ../spechatch/docs/.
 * - Prepends Starlight frontmatter, strips duplicate H1 + "Other guides" banners,
 *   and rewrites relative ./<slug>.md and images/ links for Starlight routing.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const SOURCE_REPO = process.env.SPECHATCH_REPO
  ? path.resolve(process.env.SPECHATCH_REPO)
  : path.resolve(SITE_ROOT, '..', 'spechatch');
const SOURCE_DOCS = path.join(SOURCE_REPO, 'docs');
const TARGET_GUIDES = path.join(SITE_ROOT, 'src', 'content', 'docs', 'guides');
const TARGET_IMAGES = path.join(SITE_ROOT, 'public', 'images');

const GUIDES = [
  {
    file: 'methodology-and-philosophy.md',
    title: 'Methodology & Philosophy',
    description:
      'Why Spec-Driven Development (specdriven.ai + TDD + BDD) keeps humans and AI coding agents synchronized.',
  },
  {
    file: 'getting-started.md',
    title: 'Getting Started (Local SDD)',
    description:
      'Install spechatch, scan your repository, author & promote specs, sync ROADMAP.md, bump versions, and generate CHANGELOG.md.',
  },
  {
    file: 'step-by-step-guide.md',
    title: 'Complete Step-by-Step Guide',
    description:
      'Linear 8-stage walkthrough from fresh install, shell autocompletion (macOS/Linux/Windows), blueprints, spechatch config, core skills/rules & MCP setup to a verified, shipped feature.',
  },
  {
    file: 'project-config-reference.md',
    title: 'spechatch.project.yml Reference',
    description:
      'Complete reference for every spechatch.project.yml option: paths, counters, multi-language tests.runners (Python, JS, React, PHP, Rust), statuses, hooks, agents, commands, and security scanners.',
  },
  {
    file: 'ai-agents-and-mcp.md',
    title: 'AI Agents & Native MCP',
    description:
      'Browse and sync the 31-pack catalog across Antigravity, Cursor, Claude Code, Codex & Copilot, build custom packs, and connect the 19-tool MCP server.',
  },
  {
    file: 'universal-agent-compiler.md',
    title: 'Universal Agent Compiler',
    description:
      'USB-C for AI agent rules & skills: Canonical IR, 9-IDE compilation matrix, zero-clutter gitignore_targets, brownfield import, drift guard, and Incubator Org Pack Registry.',
  },
  {
    file: 'incubator-setup.md',
    title: 'Incubator Server Setup',
    description:
      'Deploy the multi-project FastAPI Incubator with PostgreSQL/Neon, MySQL/MariaDB, SQLite, or Docker and bootstrap RBAC.',
  },
  {
    file: 'cloud-deployment-guide.md',
    title: 'Cloud Deployment Guide',
    description:
      'Step-by-step guide for deploying the stateless Incubator container to Google Cloud Run + Neon (with Secret Manager & scale-to-zero), plus Cloudflare Containers and Fly.io recipes.',
  },
  {
    file: 'webhooks-and-notifications.md',
    title: 'Webhooks & Notifications',
    description:
      'Stream HMAC-SHA256 signed lifecycle, regression, and version-bump alerts to Slack, Discord, Microsoft Teams, or custom endpoints.',
  },
  {
    file: 'architectural-decisions.md',
    title: 'Architectural Decision Registry',
    description:
      'Git-first Architectural Decision Memory (DEC-0001): standalone records, interactive wizard, Incubator sync, ROADMAP.md table, and anti-rot verification.',
  },
  {
    file: 'cli-reference.md',
    title: 'Complete CLI Reference',
    description:
      'Exhaustive reference of every spechatch CLI command, nested subcommand, flag, example, file, and exit code (generated from spechatch man --markdown).',
    generatedFromMan: true,
  },
];

function loadCliReferenceMarkdown() {
  try {
    const out = execFileSync(
      'uv',
      ['run', '--all-extras', 'spechatch', 'man', '--markdown'],
      { cwd: SOURCE_REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    if (out.trim().length > 0) {
      console.log('Generated cli-reference.md live via `spechatch man --markdown`.');
      return out;
    }
  } catch (err) {
    console.warn(
      `Warning: could not execute 'spechatch man --markdown' (${err.message}); falling back to ${SOURCE_DOCS}/cli-reference.md.`,
    );
  }
  return fs.readFileSync(path.join(SOURCE_DOCS, 'cli-reference.md'), 'utf8');
}

function transformForStarlight(rawMarkdown, { title, description }) {
  const lines = rawMarkdown.replace(/\r\n/g, '\n').split('\n');
  let startIdx = 0;

  // Strip leading blank lines and top-level `# H1` (Starlight renders frontmatter title)
  while (startIdx < lines.length && lines[startIdx].trim() === '') startIdx++;
  if (startIdx < lines.length && lines[startIdx].startsWith('# ')) {
    startIdx++;
  }

  const filtered = [];
  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i];
    // Drop top "Other guides:" navigation quote bar (handled by Starlight sidebar)
    if (line.trim().startsWith('> **Other guides:**')) {
      continue;
    }
    filtered.push(line);
  }

  let body = filtered.join('\n').replace(/^\n+/, '');

  // Rewrite relative guide links `./slug.md` -> `/guides/slug/`
  body = body.replace(
    /\]\(\.\/([a-z0-9-]+)\.md(#[^)]+)?\)/gi,
    (_m, slug, anchor) => `](/guides/${slug}/${anchor || ''})`,
  );

  // Rewrite relative screenshot links `(images/foo.png)` -> `(/images/foo.png)`
  body = body.replace(/\]\(images\/([^)]+)\)/g, '](/images/$1)');

  // Convert fenced ```mermaid code blocks into <pre class="mermaid"> so Starlight's
  // client-side Mermaid loader renders them as interactive SVGs instead of raw code blocks.
  body = body.replace(/```mermaid\n([\s\S]*?)```/g, (_m, diagram) => {
    const escaped = diagram
      .trimEnd()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<pre class="mermaid">\n${escaped}\n</pre>`;
  });

  const frontmatter = [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    '---',
    '',
  ].join('\n');

  return `${frontmatter}${body.trimEnd()}\n`;
}

if (!fs.existsSync(SOURCE_DOCS)) {
  console.error(`Error: source docs directory not found at ${SOURCE_DOCS}`);
  process.exit(1);
}

fs.mkdirSync(TARGET_GUIDES, { recursive: true });
fs.mkdirSync(TARGET_IMAGES, { recursive: true });

// Sync guides
for (const guide of GUIDES) {
  const raw = guide.generatedFromMan
    ? loadCliReferenceMarkdown()
    : fs.readFileSync(path.join(SOURCE_DOCS, guide.file), 'utf8');
  const transformed = transformForStarlight(raw, guide);
  const dest = path.join(TARGET_GUIDES, guide.file);
  fs.writeFileSync(dest, transformed, 'utf8');
  console.log(`Synced ${path.relative(SITE_ROOT, dest)}`);
}

// Sync images
const sourceImages = path.join(SOURCE_DOCS, 'images');
if (fs.existsSync(sourceImages)) {
  let imgCount = 0;
  for (const name of fs.readdirSync(sourceImages)) {
    const src = path.join(sourceImages, name);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, path.join(TARGET_IMAGES, name));
      imgCount++;
    }
  }
  console.log(`Synced ${imgCount} image(s) to public/images/`);
}
