#!/usr/bin/env node
/**
 * Sync documentation guides and screenshots from ../spechatch/docs/ into Starlight.
 *
 * Usage:
 *   npm run sync-docs                         # Sync all English guides + images
 *   npm run sync-docs -- --dry-run            # Preview changes without writing files
 *   npm run sync-docs -- --only cli-reference # Sync only specific guide slug(s)
 *   npm run sync-docs -- --skip-images        # Skip syncing public/images/
 *
 * Notes:
 * - Generates cli-reference.md directly via `spechatch man --markdown` (falls back to
 *   ../spechatch/docs/cli-reference.md if uv/spechatch is unavailable).
 * - Copies narrative guides & images from ../spechatch/docs/ into English `guides/`.
 * - Never touches translated locales (`it/`, `es/`, `fr/`); prints a reminder when English changes.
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
const DOCS_VERSION_FILE = path.join(SITE_ROOT, 'docs-version.json');

function readSpechatchVersion() {
  const pyprojectPath = path.join(SOURCE_REPO, 'pyproject.toml');
  if (!fs.existsSync(pyprojectPath)) return null;
  const raw = fs.readFileSync(pyprojectPath, 'utf8');
  const match = raw.match(/^version\s*=\s*"([^"]+)"/m);
  return match ? match[1].trim() : null;
}

function readSiteDocsVersion() {
  if (!fs.existsSync(DOCS_VERSION_FILE)) return null;
  try {
    const data = JSON.parse(fs.readFileSync(DOCS_VERSION_FILE, 'utf8'));
    return typeof data.spechatch_version === 'string' ? data.spechatch_version.trim() : null;
  } catch {
    return null;
  }
}

const GUIDES = [
  {
    file: 'methodology-and-philosophy.md',
    title: 'Methodology & Philosophy',
    description:
      'Why Spec-Driven Development (specdriven.ai + TDD + BDD) keeps humans and AI coding agents synchronized.',
  },
  {
    file: 'truth-driven-lifecycle-engineering.md',
    title: 'Truth-Driven Lifecycle Engineering (TDLE)',
    description:
      'Polyglot anti-fake-green static test linting (Python, JS/TS, Go, Rust, PHP), --staged/--diff scoping, and SHA-256 Release Truth Bundles (spechatch attest).',
  },
  {
    file: 'harness-engineering.md',
    title: 'Harness Engineering (Lessons, Invalidation & Repair Loops)',
    description:
      'Compounding LL-* lessons learned with JUnit error_signature matching, selective upstream invalidation on depends_on:, bounded repair loops, stall detection, and --review-package.',
  },
  {
    file: 'external-spec-linking.md',
    title: 'External Spec Linking',
    description:
      'Link specs to 13 trackers (Jira, GitHub Issues/PRs, Linear, GitLab, Azure DevOps) with offline frontmatter, Incubator lookup, and spec.linked webhooks.',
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
      '8-stage walkthrough from install, shell completion, blueprints, spechatch config, and MCP setup to a verified, shipped feature.',
  },
  {
    file: 'project-config-reference.md',
    title: 'spechatch.project.yml Reference',
    description:
      'Reference for spechatch.project.yml: paths, counters, multi-language test runners (Python, JS, React, PHP, Rust), hooks, agents, commands, and security.',
  },
  {
    file: 'ai-agents-and-mcp.md',
    title: 'AI Agents & Native MCP',
    description:
      'Browse and sync 43 bundled packs (24 skills + 19 rule packs) across Antigravity, Cursor, Claude Code, Codex, and Copilot, build custom packs, configure sandboxes, and connect MCP.',
  },
  {
    file: 'agent-security-and-prompt-injection.md',
    title: 'AI Agent Security & Prompt-Injection Defense',
    description:
      'Defense-in-depth for AI coding agents: prompt-injection scanning, cross-IDE Sandbox Policy Compiler, SARIF 2.1.0 reports, and human-only approvals.',
  },
  {
    file: 'universal-agent-compiler.md',
    title: 'Universal Agent Compiler',
    description:
      'Compile AI agent rules and skills from one canonical IR to 9 IDEs with gitignore_targets, brownfield import, drift guard, and Org Pack Registry.',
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
      'Deploy the stateless Incubator container to Google Cloud Run + Neon (Secret Manager, scale-to-zero), plus Cloudflare Containers and Fly.io recipes.',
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

  // Rewrite relative VHS clip GIF links `![...](../media/clips/<dir>/clip<N>-<slug>.gif)` -> HTML5 <video>
  // (must run BEFORE the generic `../` -> GitHub blob rewrite below!)
  body = body.replace(
    /!\[[^\]]*\]\(\.\.\/media\/clips\/([^/]+)\/clip\d+-[^)]+\.gif\)/g,
    (_m, slug) =>
      `<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">\n  <source src="/clips/${slug}.mp4" type="video/mp4" />\n</video>`,
  );

  // Rewrite relative repo-root links `](../.env.example)` etc. -> GitHub blob URL
  body = body.replace(
    /\]\(\.\.\/([A-Za-z0-9._/-]+)\)/g,
    (_m, relPath) => `](https://github.com/ctasca/spechatch/blob/main/${relPath})`,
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

const rawArgs = process.argv.slice(2);
const dryRun = rawArgs.includes('--dry-run');
const skipImages = rawArgs.includes('--skip-images');
const checkVersionOnly = rawArgs.includes('--check-version');

if (checkVersionOnly) {
  const siteVer = readSiteDocsVersion();
  const repoVer = readSpechatchVersion();
  if (!repoVer) {
    console.error(`Error: could not read version from ${path.join(SOURCE_REPO, 'pyproject.toml')}`);
    process.exit(1);
  }
  if (!siteVer) {
    console.error(`Docs drift: docs-version.json is missing; spechatch repo is at v${repoVer}.`);
    process.exit(1);
  }
  if (siteVer !== repoVer) {
    console.error(
      `Docs drift detected: spechatch-site is at v${siteVer}, spechatch repo is at v${repoVer}. Run \`npm run sync-docs\`.`,
    );
    process.exit(1);
  }
  console.log(`OK: spechatch-site docs are in sync with spechatch v${siteVer}.`);
  process.exit(0);
}
let onlySlugs = null;
for (let i = 0; i < rawArgs.length; i++) {
  if (rawArgs[i] === '--only' && rawArgs[i + 1]) {
    onlySlugs = new Set(
      rawArgs[i + 1]
        .split(',')
        .map((s) => s.trim().replace(/\.md$/, ''))
        .filter(Boolean),
    );
    i++;
  } else if (rawArgs[i].startsWith('--only=')) {
    onlySlugs = new Set(
      rawArgs[i]
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim().replace(/\.md$/, ''))
        .filter(Boolean),
    );
  }
}

if (!fs.existsSync(SOURCE_DOCS)) {
  console.error(`Error: source docs directory not found at ${SOURCE_DOCS}`);
  process.exit(1);
}

const selectedGuides = onlySlugs
  ? GUIDES.filter((g) => onlySlugs.has(g.file.replace(/\.md$/, '')))
  : GUIDES;

if (onlySlugs && selectedGuides.length === 0) {
  const valid = GUIDES.map((g) => g.file.replace(/\.md$/, '')).join(', ');
  console.error(`Error: --only matched no guides. Valid slugs: ${valid}`);
  process.exit(1);
}

if (!dryRun) {
  fs.mkdirSync(TARGET_GUIDES, { recursive: true });
  if (!skipImages && !onlySlugs) {
    fs.mkdirSync(TARGET_IMAGES, { recursive: true });
  }
}

// Sync guides
const changedGuides = [];
let unchangedGuides = 0;
for (const guide of selectedGuides) {
  const srcPath = path.join(SOURCE_DOCS, guide.file);
  if (!guide.generatedFromMan && !fs.existsSync(srcPath)) {
    console.warn(`Skipped ${guide.file} (not found in ${SOURCE_DOCS})`);
    continue;
  }
  const raw = guide.generatedFromMan
    ? loadCliReferenceMarkdown()
    : fs.readFileSync(srcPath, 'utf8');
  const transformed = transformForStarlight(raw, guide);
  const dest = path.join(TARGET_GUIDES, guide.file);
  const relDest = path.relative(SITE_ROOT, dest);
  const existing = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8') : null;
  if (existing === transformed) {
    unchangedGuides++;
    continue;
  }
  const action = existing === null ? 'create' : 'update';
  changedGuides.push(relDest);
  if (dryRun) {
    console.log(`[dry-run] Would ${action} ${relDest}`);
  } else {
    fs.writeFileSync(dest, transformed, 'utf8');
    console.log(`${action === 'create' ? 'Created' : 'Updated'} ${relDest}`);
  }
}

console.log(
  `Guides: ${changedGuides.length} ${dryRun ? 'would change' : 'updated'}, ${unchangedGuides} unchanged.`,
);

if (changedGuides.length > 0) {
  console.log(
    'Note: sync-docs only updates English guides (src/content/docs/guides/). ' +
      'Review it/, es/, and fr/ translations if needed.',
  );
}

// Sync images (skipped when --skip-images or --only is used)
const sourceImages = path.join(SOURCE_DOCS, 'images');
if (!skipImages && !onlySlugs && fs.existsSync(sourceImages)) {
  let updatedImgs = 0;
  let unchangedImgs = 0;
  for (const name of fs.readdirSync(sourceImages)) {
    const src = path.join(sourceImages, name);
    if (!fs.statSync(src).isFile()) continue;
    const dest = path.join(TARGET_IMAGES, name);
    const srcBuf = fs.readFileSync(src);
    if (fs.existsSync(dest) && Buffer.compare(fs.readFileSync(dest), srcBuf) === 0) {
      unchangedImgs++;
      continue;
    }
    updatedImgs++;
    if (dryRun) {
      console.log(`[dry-run] Would sync public/images/${name}`);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
  console.log(
    `Images: ${updatedImgs} ${dryRun ? 'would sync' : 'synced'}, ${unchangedImgs} unchanged.`,
  );
}

// Update docs-version.json when syncing full docs
const repoVersion = readSpechatchVersion();
const currentSiteVersion = readSiteDocsVersion();
if (repoVersion && !onlySlugs && repoVersion !== currentSiteVersion) {
  if (dryRun) {
    console.log(
      `[dry-run] Would update docs-version.json: ${currentSiteVersion ?? 'none'} -> ${repoVersion}`,
    );
  } else {
    const payload = {
      spechatch_version: repoVersion,
      synced_at: new Date().toISOString(),
    };
    fs.writeFileSync(DOCS_VERSION_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(
      `Updated docs-version.json: ${currentSiteVersion ?? 'none'} -> v${repoVersion}`,
    );
  }
}
