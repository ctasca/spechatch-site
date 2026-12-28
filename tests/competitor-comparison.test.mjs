import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RELATED_GUIDES } from '../src/data/related-guides.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SLUG = 'spechatch-vs-github-spec-kit';

describe('000007 — SpecHatch vs GitHub Spec Kit Competitor Comparison Page', () => {
  it('AC-1: all 4 locales are built, in sitemap with <lastmod>, valid titles/descs, hreflang, and llms.txt', () => {
    const sitemap = fs.readFileSync(path.join(DIST_DIR, 'sitemap-0.xml'), 'utf8');
    const seenTitles = new Set();

    const localeConfigs = [
      { loc: 'en', htmlPath: path.join(DIST_DIR, 'guides', SLUG, 'index.html'), url: `https://spechatch.dev/guides/${SLUG}/`, llms: path.join(ROOT_DIR, 'public', 'llms.txt') },
      { loc: 'it', htmlPath: path.join(DIST_DIR, 'it', 'guides', SLUG, 'index.html'), url: `https://spechatch.dev/it/guides/${SLUG}/`, llms: path.join(ROOT_DIR, 'public', 'it', 'llms.txt') },
      { loc: 'es', htmlPath: path.join(DIST_DIR, 'es', 'guides', SLUG, 'index.html'), url: `https://spechatch.dev/es/guides/${SLUG}/`, llms: path.join(ROOT_DIR, 'public', 'es', 'llms.txt') },
      { loc: 'fr', htmlPath: path.join(DIST_DIR, 'fr', 'guides', SLUG, 'index.html'), url: `https://spechatch.dev/fr/guides/${SLUG}/`, llms: path.join(ROOT_DIR, 'public', 'fr', 'llms.txt') },
    ];

    for (const cfg of localeConfigs) {
      assert.ok(fs.existsSync(cfg.htmlPath), `missing built page for ${cfg.loc}`);
      const html = fs.readFileSync(cfg.htmlPath, 'utf8');

      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
      const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
      assert.ok(title.length > 0 && title.length <= 60, `invalid title len (${title.length}): ${title}`);
      assert.ok(!seenTitles.has(title), `duplicate title across locales: ${title}`);
      seenTitles.add(title);
      assert.ok(desc.length > 0 && desc.length <= 160, `invalid desc len (${desc.length}) on ${cfg.loc}`);

      const hreflangs = new Set([...html.matchAll(/hreflang="([^"]+)"/g)].map((m) => m[1]));
      assert.deepEqual(
        [...hreflangs].sort(),
        ['en', 'es', 'fr', 'it', 'x-default'],
        `missing hreflang set on ${cfg.loc}`,
      );

      assert.match(
        sitemap,
        new RegExp(`<url><loc>${cfg.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc><lastmod>[^<]+</lastmod>`),
        `missing sitemap <lastmod> entry for ${cfg.url}`,
      );

      const llmsTxt = fs.readFileSync(cfg.llms, 'utf8');
      assert.ok(llmsTxt.includes(cfg.url), `missing ${cfg.url} in ${cfg.llms}`);
    }
  });

  it('AC-2: English page has >= 1,500 words, comparison table, affiliation + date disclosure, and GitHub Spec Kit link', () => {
    const html = fs.readFileSync(path.join(DIST_DIR, 'guides', SLUG, 'index.html'), 'utf8');
    const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
    assert.ok(mainMatch, 'missing <main>');
    const mainHtml = mainMatch[0];

    const words = mainHtml.replace(/<[^>]+>/g, ' ').match(/[\p{L}\p{N}]+/gu) || [];
    assert.ok(words.length >= 1500, `expected >= 1500 words on EN comparison page, got ${words.length}`);
    assert.ok(mainHtml.includes('<table'), 'expected HTML comparison <table>');
    assert.ok(mainHtml.includes('https://github.com/github/spec-kit'), 'expected verifiable GitHub Spec Kit citation');
    assert.match(mainHtml, /published by the SpecHatch team/i, 'expected affiliation disclosure');
    assert.match(mainHtml, /as of.*2026/i, 'expected freshness date disclosure');
  });

  it('AC-3: both comparison pages emit ItemList + SoftwareApplication JSON-LD alongside TechArticle and BreadcrumbList', () => {
    const targets = [
      path.join(DIST_DIR, 'guides', SLUG, 'index.html'),
      path.join(DIST_DIR, 'guides', 'spec-driven-development-tools-compared', 'index.html'),
    ];

    for (const file of targets) {
      const html = fs.readFileSync(file, 'utf8');
      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      const parsed = scripts.map((m) => JSON.parse(m[1]));
      const graphDoc = parsed.find((obj) => Array.isArray(obj['@graph']));
      assert.ok(graphDoc, `missing @graph JSON-LD on ${file}`);

      const types = new Set(graphDoc['@graph'].map((n) => n['@type']));
      assert.ok(types.has('TechArticle'), `missing TechArticle on ${file}`);
      assert.ok(types.has('BreadcrumbList'), `missing BreadcrumbList on ${file}`);
      assert.ok(types.has('ItemList'), `missing ItemList on ${file}`);

      const itemList = graphDoc['@graph'].find((n) => n['@type'] === 'ItemList');
      assert.ok(
        Array.isArray(itemList.itemListElement) && itemList.itemListElement.length >= 2,
        `expected >= 2 items in ItemList on ${file}`,
      );
      for (const el of itemList.itemListElement) {
        assert.equal(el.item?.['@type'], 'SoftwareApplication', `expected SoftwareApplication item on ${file}`);
      }
    }
  });

  it('AC-4: spechatch-vs-github-spec-kit has 3 outgoing and >= 2 inbound links in RELATED_GUIDES', () => {
    const outgoing = RELATED_GUIDES[SLUG];
    assert.ok(Array.isArray(outgoing) && outgoing.length === 3, 'expected 3 outgoing related links');

    let inbound = 0;
    for (const targets of Object.values(RELATED_GUIDES)) {
      if (targets.includes(SLUG)) inbound++;
    }
    assert.ok(inbound >= 2, `expected >= 2 inbound RELATED_GUIDES links, got ${inbound}`);
  });
});
