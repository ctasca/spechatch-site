import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

function walkHtml(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

function getContentPages() {
  assert.ok(fs.existsSync(DIST_DIR), 'dist/ must exist (run `make build` first)');
  return walkHtml(DIST_DIR)
    .filter(
      (f) =>
        !f.endsWith('404.html') &&
        !f.includes(`${path.sep}404${path.sep}`) &&
        !path.basename(f).startsWith('google71d'),
    )
    .sort();
}

describe('000003 — SEO Audit Quick Wins & Schema Enrichment', () => {
  it('AC-1: all content pages have unique titles <= 60 chars and meta descriptions <= 160 chars', () => {
    const pages = getContentPages();
    assert.ok(pages.length >= 60, `expected at least 60 built pages, found ${pages.length}`);

    const seenTitles = new Map();
    for (const file of pages) {
      const rel = '/' + path.relative(DIST_DIR, file).replace(/index\.html$/, '');
      const html = fs.readFileSync(file, 'utf8');

      const titleMatch = html.match(/<title>([^<]*)<\/title>/);
      assert.ok(titleMatch, `missing <title> on ${rel}`);
      const title = titleMatch[1];
      assert.ok(
        title.length <= 60,
        `<title> exceeds 60 chars (${title.length}) on ${rel}: ${title}`,
      );
      assert.ok(
        !seenTitles.has(title),
        `duplicate <title> "${title}" on ${rel} and ${seenTitles.get(title)}`,
      );
      seenTitles.set(title, rel);

      const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
      assert.ok(descMatch, `missing meta description on ${rel}`);
      const desc = descMatch[1];
      assert.ok(
        desc.length <= 160,
        `meta description exceeds 160 chars (${desc.length}) on ${rel}`,
      );
    }
  });

  it('AC-2: every <url> in dist/sitemap-0.xml includes a valid ISO-8601 <lastmod>', () => {
    const sitemapPath = path.join(DIST_DIR, 'sitemap-0.xml');
    assert.ok(fs.existsSync(sitemapPath), 'dist/sitemap-0.xml must exist');
    const xml = fs.readFileSync(sitemapPath, 'utf8');

    const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    assert.ok(urlBlocks.length >= 60, `expected >= 60 sitemap URLs, got ${urlBlocks.length}`);

    for (const [, block] of urlBlocks) {
      const loc = block.match(/<loc>([^<]+)<\/loc>/);
      const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/);
      assert.ok(loc, `missing <loc> in sitemap block: ${block}`);
      assert.ok(lastmod, `missing <lastmod> for ${loc[1]}`);
      assert.ok(
        !Number.isNaN(Date.parse(lastmod[1])),
        `invalid ISO-8601 <lastmod> "${lastmod[1]}" for ${loc[1]}`,
      );
    }
  });

  it('AC-3: localized homepages omit autoplay on <video>, use preload="metadata", and specify an existing poster', () => {
    const homeFiles = [
      path.join(DIST_DIR, 'index.html'),
      path.join(DIST_DIR, 'it', 'index.html'),
      path.join(DIST_DIR, 'es', 'index.html'),
      path.join(DIST_DIR, 'fr', 'index.html'),
    ];

    for (const file of homeFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const videos = html.match(/<video\b[^>]*>/g) || [];
      assert.ok(videos.length >= 1, `expected <video> on ${file}`);

      for (const vid of videos) {
        assert.ok(!/\bautoplay\b/.test(vid), `autoplay must be removed from ${file}: ${vid}`);
        assert.ok(/preload="metadata"/.test(vid), `preload="metadata" required on ${file}`);
        const posterMatch = vid.match(/\bposter="([^"]+)"/);
        assert.ok(posterMatch, `poster attribute required on ${file}`);
        const posterPath = path.join(DIST_DIR, posterMatch[1].replace(/^\/+/, ''));
        assert.ok(fs.existsSync(posterPath), `poster asset missing in dist/: ${posterMatch[1]}`);
      }
    }
  });

  it('AC-4: homepages emit SoftwareApplication with sameAs + softwareVersion and guides emit TechArticle with dateModified', () => {
    const pages = getContentPages();
    for (const file of pages) {
      const rel = '/' + path.relative(DIST_DIR, file).replace(/index\.html$/, '');
      const html = fs.readFileSync(file, 'utf8');
      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      assert.ok(scripts.length >= 1, `missing JSON-LD on ${rel}`);

      const parsed = scripts.map((m) => JSON.parse(m[1]));

      if (rel === '/' || /^\/(it|es|fr)\/$/.test(rel)) {
        const app = parsed.find((obj) => obj['@type'] === 'SoftwareApplication');
        assert.ok(app, `missing SoftwareApplication JSON-LD on ${rel}`);
        assert.ok(
          Array.isArray(app.sameAs) &&
            app.sameAs.includes('https://github.com/ctasca/spechatch') &&
            app.sameAs.includes('https://pypi.org/project/spechatch/'),
          `SoftwareApplication.sameAs must include GitHub and PyPI on ${rel}`,
        );
        assert.ok(
          typeof app.softwareVersion === 'string' && app.softwareVersion.length > 0,
          `SoftwareApplication.softwareVersion missing on ${rel}`,
        );
      } else if (rel.includes('/guides/')) {
        const graphDoc = parsed.find((obj) => Array.isArray(obj['@graph']));
        assert.ok(graphDoc, `missing @graph JSON-LD on ${rel}`);
        const article = graphDoc['@graph'].find((n) => n['@type'] === 'TechArticle');
        assert.ok(article, `missing TechArticle JSON-LD on ${rel}`);
        assert.ok(
          typeof article.dateModified === 'string' && !Number.isNaN(Date.parse(article.dateModified)),
          `missing or invalid TechArticle.dateModified on ${rel}`,
        );
      }
    }
  });
});
