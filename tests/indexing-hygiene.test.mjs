import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RELATED_GUIDES } from '../src/data/related-guides.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

describe('000005 — GSC Indexing Hygiene, Inbound Related Links, and Italian Parity', () => {
  it('AC-1: public/_headers and dist/_headers declare X-Robots-Tag: noindex for all locale guides/index.json', () => {
    for (const headersPath of [
      path.join(ROOT_DIR, 'public', '_headers'),
      path.join(DIST_DIR, '_headers'),
    ]) {
      assert.ok(fs.existsSync(headersPath), `missing ${headersPath}`);
      const raw = fs.readFileSync(headersPath, 'utf8');
      for (const route of [
        '/guides/index.json',
        '/it/guides/index.json',
        '/es/guides/index.json',
        '/fr/guides/index.json',
      ]) {
        const pattern = new RegExp(
          `^${route.replace(/\//g, '\\/')}\\r?\\n\\s+X-Robots-Tag:\\s*noindex\\b`,
          'm',
        );
        assert.match(raw, pattern, `missing X-Robots-Tag: noindex for ${route} in ${headersPath}`);
      }
    }
  });

  it('AC-2: the 4 newer guides each receive >= 2 inbound references in RELATED_GUIDES', () => {
    const inbound = new Map();
    for (const targets of Object.values(RELATED_GUIDES)) {
      for (const t of targets) {
        inbound.set(t, (inbound.get(t) || 0) + 1);
      }
    }
    for (const slug of [
      'bundled-skills-and-rules',
      'retrospectives-and-planning-poker',
      'spec-driven-development-tools-compared',
      'harness-engineering-beyond-prompting',
    ]) {
      const count = inbound.get(slug) || 0;
      assert.ok(count >= 2, `expected >= 2 inbound RELATED_GUIDES links for "${slug}", got ${count}`);
    }
  });

  it('AC-3: Italian bundled-skills-and-rules and retrospectives-and-planning-poker meet parity and SEO thresholds', () => {
    const checks = [
      {
        file: path.join(DIST_DIR, 'it', 'guides', 'bundled-skills-and-rules', 'index.html'),
        minWords: 900,
      },
      {
        file: path.join(DIST_DIR, 'it', 'guides', 'retrospectives-and-planning-poker', 'index.html'),
        minWords: 800,
      },
    ];

    for (const { file, minWords } of checks) {
      assert.ok(fs.existsSync(file), `missing built page ${file}`);
      const html = fs.readFileSync(file, 'utf8');
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      assert.ok(title.length > 0 && title.length <= 60, `invalid title length (${title.length}): ${title}`);
      assert.ok(desc.length > 0 && desc.length <= 160, `invalid desc length (${desc.length}) on ${file}`);

      const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
      assert.ok(mainMatch, `missing <main> on ${file}`);
      const words = mainMatch[0].replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || [];
      assert.ok(
        words.length >= minWords,
        `expected >= ${minWords} words on ${file}, got ${words.length}`,
      );

      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      const parsed = scripts.map((m) => JSON.parse(m[1]));
      const graphDoc = parsed.find((obj) => Array.isArray(obj['@graph']));
      assert.ok(
        graphDoc && graphDoc['@graph'].some((n) => n['@type'] === 'TechArticle'),
        `missing TechArticle JSON-LD on ${file}`,
      );
    }
  });

  it('public/_redirects and dist/_redirects 301-redirect /sitemap.xml to /sitemap-index.xml', () => {
    for (const redirectsPath of [
      path.join(ROOT_DIR, 'public', '_redirects'),
      path.join(DIST_DIR, '_redirects'),
    ]) {
      assert.ok(fs.existsSync(redirectsPath), `missing ${redirectsPath}`);
      const raw = fs.readFileSync(redirectsPath, 'utf8');
      assert.match(
        raw,
        /^\/sitemap\.xml\s+\/sitemap-index\.xml\s+301\s*$/m,
        `missing 301 redirect for /sitemap.xml -> /sitemap-index.xml in ${redirectsPath}`,
      );
    }
  });
});
