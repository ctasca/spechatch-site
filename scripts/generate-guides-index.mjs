#!/usr/bin/env node
/**
 * Generate locale-aware static search & LLM discovery artifacts from Starlight guides:
 *   - public/guides/index.json       + public/llms.txt        (English, default)
 *   - public/it/guides/index.json    + public/it/llms.txt     (Italiano)
 *   - public/es/guides/index.json    + public/es/llms.txt     (Español)
 *   - public/fr/guides/index.json    + public/fr/llms.txt     (Français)
 *
 * Usage:
 *   npm run generate-index
 *   node scripts/generate-guides-index.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const SITE_URL = 'https://spechatch.dev';
const DOCS_ROOT = path.join(SITE_ROOT, 'src', 'content', 'docs');
const PUBLIC_DIR = path.join(SITE_ROOT, 'public');
const DOCS_VERSION_FILE = path.join(SITE_ROOT, 'docs-version.json');

function readDocsVersion() {
  if (!fs.existsSync(DOCS_VERSION_FILE)) return 'unknown';
  try {
    const data = JSON.parse(fs.readFileSync(DOCS_VERSION_FILE, 'utf8'));
    return typeof data.spechatch_version === 'string' && data.spechatch_version.trim()
      ? data.spechatch_version.trim()
      : 'unknown';
  } catch {
    return 'unknown';
  }
}

const LOCALES = [
  {
    code: 'en',
    label: 'English',
    prefix: '',
    tagline:
      'Spec-Driven Development (SDD) CLI, Native 11-Tool MCP Server & Multi-Project Incubator Server for human + AI agent teams.',
    guidesHeading: 'Guides',
    indexLabel: 'Structured Guides Index (JSON)',
    localesHeading: 'Localized Documentation',
  },
  {
    code: 'it',
    label: 'Italiano',
    prefix: 'it',
    tagline:
      'CLI Spec-Driven Development (SDD), Server MCP nativo a 11 tool e Server Incubator multi-progetto per team di umani e agenti AI.',
    guidesHeading: 'Guide',
    indexLabel: 'Indice strutturato delle guide (JSON)',
    localesHeading: 'Documentazione in altre lingue',
  },
  {
    code: 'es',
    label: 'Español',
    prefix: 'es',
    tagline:
      'CLI de Desarrollo Guiado por Especificaciones (SDD), Servidor MCP nativo de 11 herramientas y Servidor Incubator multiproyecto para equipos humanos y agentes de IA.',
    guidesHeading: 'Guías',
    indexLabel: 'Índice estructurado de guías (JSON)',
    localesHeading: 'Documentación en otros idiomas',
  },
  {
    code: 'fr',
    label: 'Français',
    prefix: 'fr',
    tagline:
      "CLI de développement piloté par spécifications (SDD), serveur MCP natif à 11 outils et serveur Incubator multi-projets pour équipes d'humains et d'agents IA.",
    guidesHeading: 'Guides',
    indexLabel: 'Index structuré des guides (JSON)',
    localesHeading: 'Documentation dans d’autres langues',
  },
];

const CANONICAL_ORDER = [
  'methodology-and-philosophy',
  'spec-driven-development-vs-vibe-coding',
  'spechatch-vs-github-spec-kit',
  'truth-driven-lifecycle-engineering',
  'harness-engineering',
  'getting-started',
  'step-by-step-guide',
  'sync-cursor-claude-copilot-rules',
  'prevent-ai-coding-agent-drift',
  'harness-engineering-beyond-prompting',
  'external-spec-linking',
  'ai-agents-and-mcp',
  'agent-security-and-prompt-injection',
  'architectural-decisions',
  'universal-agent-compiler',
  'incubator-setup',
  'cloud-deployment-guide',
  'webhooks-and-notifications',
  'project-config-reference',
  'cli-reference',
];

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { title: '', description: '', body: normalized };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { title: '', description: '', body: normalized };
  }
  const fmBlock = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);

  const readField = (key) => {
    const match = fmBlock.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    if (!match) return '';
    const val = match[1].trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      try {
        return JSON.parse(val);
      } catch {
        return val.slice(1, -1);
      }
    }
    return val;
  };

  return {
    title: readField('title'),
    description: readField('description'),
    body,
  };
}

function createSlugger() {
  const counts = new Map();
  return (heading) => {
    const clean = heading
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const base = clean || 'section';
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };
}

function cleanSectionContent(rawText) {
  let text = rawText;

  text = text.replace(/<video[\s\S]*?<\/video>/gi, '');
  text = text.replace(/<pre class="mermaid">[\s\S]*?<\/pre>/gi, '');
  text = text.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  text = text.replace(/^```[^\n]*\n([\s\S]*?)^```/gm, (_m, inner) => inner.trim());
  text = text.replace(/<[^>]+>/g, ' ');
  text = text.replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*$/gm, '');
  text = text.replace(/^\s*>\s?/gm, '');
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1');

  text = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');

  return text.trim();
}

function extractSections(body, guideTitle, guideUrl) {
  const lines = body.split('\n');
  const slugger = createSlugger();
  const sections = [];

  let currentHeading = guideTitle;
  let currentLevel = 1;
  let currentAnchor = '';
  let buffer = [];
  let inFence = false;

  const flush = () => {
    const content = cleanSectionContent(buffer.join('\n'));
    if (!content) return;
    sections.push({
      heading: currentHeading,
      level: currentLevel,
      anchor: currentAnchor,
      url: currentAnchor ? `${guideUrl}${currentAnchor}` : guideUrl,
      content,
    });
  };

  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      inFence = !inFence;
      buffer.push(line);
      continue;
    }

    if (!inFence) {
      const headingMatch = line.match(/^(#{2,3})\s+(.+?)\s*$/);
      if (headingMatch) {
        flush();
        const level = headingMatch[1].length;
        const rawHeading = headingMatch[2]
          .replace(/`([^`]+)`/g, '$1')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .trim();
        const slug = slugger(rawHeading);
        currentHeading = rawHeading;
        currentLevel = level;
        currentAnchor = `#${slug}`;
        buffer = [];
        continue;
      }
    }

    buffer.push(line);
  }

  flush();
  return sections;
}

function indexUrlFor(loc) {
  return loc.prefix
    ? `${SITE_URL}/${loc.prefix}/guides/index.json`
    : `${SITE_URL}/guides/index.json`;
}

function llmsUrlFor(loc) {
  return loc.prefix ? `${SITE_URL}/${loc.prefix}/llms.txt` : `${SITE_URL}/llms.txt`;
}

function main() {
  const generatedAt = new Date().toISOString();
  const spechatchVersion = readDocsVersion();
  const localeIndexMap = Object.fromEntries(LOCALES.map((loc) => [loc.code, indexUrlFor(loc)]));

  for (const loc of LOCALES) {
    const guidesDir = loc.prefix
      ? path.join(DOCS_ROOT, loc.prefix, 'guides')
      : path.join(DOCS_ROOT, 'guides');

    if (!fs.existsSync(guidesDir)) {
      console.warn(`Skipped locale '${loc.code}' (not found: ${guidesDir})`);
      continue;
    }

    const mdFiles = fs
      .readdirSync(guidesDir)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => {
        const slugA = a.replace(/\.md$/, '');
        const slugB = b.replace(/\.md$/, '');
        const idxA = CANONICAL_ORDER.indexOf(slugA);
        const idxB = CANONICAL_ORDER.indexOf(slugB);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return slugA.localeCompare(slugB);
      });

    const guides = [];
    let totalSections = 0;

    for (const file of mdFiles) {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(guidesDir, file), 'utf8');
      const { title, description, body } = parseFrontmatter(raw);
      const guideTitle = title || slug;
      const guideUrl = loc.prefix
        ? `${SITE_URL}/${loc.prefix}/guides/${slug}/`
        : `${SITE_URL}/guides/${slug}/`;
      const sections = extractSections(body, guideTitle, guideUrl);
      totalSections += sections.length;

      guides.push({
        slug,
        title: guideTitle,
        url: guideUrl,
        summary: description,
        sections,
      });
    }

    const outIndex = loc.prefix
      ? path.join(PUBLIC_DIR, loc.prefix, 'guides', 'index.json')
      : path.join(PUBLIC_DIR, 'guides', 'index.json');
    const outLlms = loc.prefix
      ? path.join(PUBLIC_DIR, loc.prefix, 'llms.txt')
      : path.join(PUBLIC_DIR, 'llms.txt');

    let effectiveGeneratedAt = generatedAt;
    if (fs.existsSync(outIndex)) {
      try {
        const prev = JSON.parse(fs.readFileSync(outIndex, 'utf8'));
        const prevComparable = JSON.stringify({ ...prev, generated_at: '' });
        const nextComparable = JSON.stringify({
          schema_version: 1,
          spechatch_version: spechatchVersion,
          locale: loc.code,
          site: SITE_URL,
          generated_at: '',
          locales: localeIndexMap,
          guide_count: guides.length,
          section_count: totalSections,
          guides,
        });
        if (prevComparable === nextComparable && prev.generated_at) {
          effectiveGeneratedAt = prev.generated_at;
        }
      } catch {
        // Rewrite with fresh timestamp if existing file is invalid JSON
      }
    }

    const indexPayload = {
      schema_version: 1,
      spechatch_version: spechatchVersion,
      locale: loc.code,
      site: SITE_URL,
      generated_at: effectiveGeneratedAt,
      locales: localeIndexMap,
      guide_count: guides.length,
      section_count: totalSections,
      guides,
    };

    fs.mkdirSync(path.dirname(outIndex), { recursive: true });
    fs.writeFileSync(outIndex, `${JSON.stringify(indexPayload, null, 2)}\n`, 'utf8');

    const otherLocales = LOCALES.filter((other) => other.code !== loc.code);
    const llmsLines = [
      '# SpecHatch',
      '',
      `> ${loc.tagline}`,
      '',
      `- SpecHatch Version: v${spechatchVersion}`,
      `- ${loc.indexLabel}: ${indexUrlFor(loc)}`,
      `- GitHub Repository: https://github.com/ctasca/spechatch`,
      `- PyPI Package: https://pypi.org/project/spechatch/`,
      '',
      `## ${loc.guidesHeading}`,
      '',
      ...guides.map((g) => `- [${g.title}](${g.url}): ${g.summary}`),
      '',
      `## ${loc.localesHeading}`,
      '',
      ...otherLocales.map(
        (other) =>
          `- [${other.label}](${llmsUrlFor(other)}) (JSON: ${indexUrlFor(other)})`,
      ),
      '',
    ];
    fs.mkdirSync(path.dirname(outLlms), { recursive: true });
    fs.writeFileSync(outLlms, llmsLines.join('\n'), 'utf8');

    const sizeKb = (Buffer.byteLength(JSON.stringify(indexPayload)) / 1024).toFixed(1);
    const relIndex = path.relative(SITE_ROOT, outIndex);
    const relLlms = path.relative(SITE_ROOT, outLlms);
    console.log(
      `[${loc.code}] Generated ${relIndex} (${guides.length} guides, ${totalSections} sections, ~${sizeKb} KB) and ${relLlms}.`,
    );
  }
}

main();
