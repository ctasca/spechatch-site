import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS_DIR = path.resolve(process.cwd(), 'src', 'content', 'docs');
const DOCS_VERSION_FILE = path.resolve(process.cwd(), 'docs-version.json');
const SITE_ORIGIN = 'https://spechatch.dev';

function readFallbackDate() {
  try {
    const meta = JSON.parse(fs.readFileSync(DOCS_VERSION_FILE, 'utf8'));
    if (typeof meta.synced_at === 'string' && !Number.isNaN(Date.parse(meta.synced_at))) {
      return new Date(meta.synced_at).toISOString();
    }
  } catch {
    // Fall back to current build timestamp
  }
  return new Date().toISOString();
}

function resolveLastmodForUrl(url, fallbackIso) {
  let pathname;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return fallbackIso;
  }

  const trimmed = pathname.replace(/^\/+|\/+$/g, '');
  const candidates = trimmed
    ? [
        path.join(DOCS_DIR, `${trimmed}.md`),
        path.join(DOCS_DIR, `${trimmed}.mdx`),
        path.join(DOCS_DIR, trimmed, 'index.mdx'),
        path.join(DOCS_DIR, trimmed, 'index.md'),
      ]
    : [path.join(DOCS_DIR, 'index.mdx'), path.join(DOCS_DIR, 'index.md')];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return fs.statSync(candidate).mtime.toISOString();
      }
    } catch {
      // Ignore stat errors and continue
    }
  }
  return fallbackIso;
}

export default function sitemapLastmodIntegration() {
  return {
    name: 'spechatch-sitemap-lastmod',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const fallbackIso = readFallbackDate();
        const sitemapFiles = fs
          .readdirSync(outDir)
          .filter((name) => /^sitemap-\d+\.xml$/.test(name));

        let updatedUrls = 0;
        for (const file of sitemapFiles) {
          const fullPath = path.join(outDir, file);
          const xml = fs.readFileSync(fullPath, 'utf8');
          const next = xml.replace(/<url><loc>([^<]+)<\/loc>/g, (match, loc) => {
            if (!loc.startsWith(SITE_ORIGIN)) return match;
            const lastmod = resolveLastmodForUrl(loc, fallbackIso);
            updatedUrls++;
            return `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod>`;
          });
          if (next !== xml) {
            fs.writeFileSync(fullPath, next, 'utf8');
          }
        }

        if (updatedUrls > 0) {
          console.log(`[sitemap-lastmod] Added <lastmod> to ${updatedUrls} sitemap URLs.`);
        }
      },
    },
  };
}
