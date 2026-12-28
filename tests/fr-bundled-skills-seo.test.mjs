import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PAGE_PATH = path.join(DIST_DIR, 'fr', 'guides', 'bundled-skills-and-rules', 'index.html');

describe('000004 — French Bundled Skills SEO Parity & LCP Media Optimization', () => {
  it('AC-1: first /images/ content image is eager + fetchpriority=high and subsequent images are lazy', () => {
    const html = fs.readFileSync(PAGE_PATH, 'utf8');
    const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
    assert.ok(mainMatch, 'expected <main> element');

    const contentImgs = [...mainMatch[0].matchAll(/<img\b[^>]*src="\/images\/[^"]+"[^>]*>/g)].map(
      (m) => m[0],
    );
    assert.equal(contentImgs.length, 4, `expected 4 content images, got ${contentImgs.length}`);

    assert.match(contentImgs[0], /loading="eager"/, 'first image must be loading="eager"');
    assert.match(contentImgs[0], /fetchpriority="high"/, 'first image must have fetchpriority="high"');
    assert.ok(!/loading="lazy"/.test(contentImgs[0]), 'first image must not be lazy-loaded');

    for (let i = 1; i < contentImgs.length; i++) {
      assert.match(contentImgs[i], /loading="lazy"/, `image #${i + 1} must be loading="lazy"`);
      assert.match(contentImgs[i], /decoding="async"/, `image #${i + 1} must have decoding="async"`);
    }
  });

  it('AC-2: all referenced content images exist in dist/, are < 200 KB, and have width/height/alt', () => {
    const html = fs.readFileSync(PAGE_PATH, 'utf8');
    const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
    const contentImgs = [...mainMatch[0].matchAll(/<img\b[^>]*src="(\/images\/[^"]+)"[^>]*>/g)];
    assert.equal(contentImgs.length, 4);

    for (const [tag, src] of contentImgs) {
      const diskPath = path.join(DIST_DIR, src.replace(/^\/+/, ''));
      assert.ok(fs.existsSync(diskPath), `missing image asset in dist/: ${src}`);
      const sizeKb = fs.statSync(diskPath).size / 1024;
      assert.ok(sizeKb < 200, `${src} is ${sizeKb.toFixed(1)} KB (must be < 200 KB)`);
      assert.match(tag, /\bwidth="\d+"/, `${src} missing integer width`);
      assert.match(tag, /\bheight="\d+"/, `${src} missing integer height`);
      assert.match(tag, /\balt="[^"]+"/, `${src} missing alt text`);
    }
  });

  it('AC-3: French title includes Règles IA (<= 60 chars), desc <= 160 chars, and body has >= 900 words', () => {
    const html = fs.readFileSync(PAGE_PATH, 'utf8');
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';

    assert.ok(title.includes('Règles IA'), `title must include "Règles IA": ${title}`);
    assert.ok(title.length <= 60, `title length ${title.length} > 60: ${title}`);
    assert.ok(desc.length > 0 && desc.length <= 160, `desc length ${desc.length} invalid`);

    const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
    const text = mainMatch[0].replace(/<[^>]+>/g, ' ');
    const words = text.match(/[\p{L}\p{N}]+/gu) || [];
    assert.ok(words.length >= 900, `expected >= 900 words for French parity, got ${words.length}`);
  });

  it('AC-4: localized French og:image:alt, explicit twitter:title/description, and enriched TechArticle JSON-LD', () => {
    const html = fs.readFileSync(PAGE_PATH, 'utf8');
    const ogAlt = (html.match(/<meta property="og:image:alt" content="([^"]*)"/) || [])[1] || '';
    const twTitle = (html.match(/<meta name="twitter:title" content="([^"]*)"/) || [])[1] || '';
    const twDesc = (html.match(/<meta name="twitter:description" content="([^"]*)"/) || [])[1] || '';

    assert.ok(ogAlt.includes('versionné dans Git'), `og:image:alt must be localized in French: ${ogAlt}`);
    assert.ok(twTitle.includes('Règles IA'), `missing or unexpected twitter:title: ${twTitle}`);
    assert.ok(twDesc.length > 40, `missing twitter:description`);

    const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const parsed = scripts.map((m) => JSON.parse(m[1]));
    const graphDoc = parsed.find((obj) => Array.isArray(obj['@graph']));
    assert.ok(graphDoc, 'missing @graph JSON-LD');
    const article = graphDoc['@graph'].find((n) => n['@type'] === 'TechArticle');
    assert.ok(article, 'missing TechArticle node');
    assert.ok(
      typeof article.datePublished === 'string' && !Number.isNaN(Date.parse(article.datePublished)),
      'TechArticle.datePublished must be valid ISO-8601',
    );
    assert.ok(
      typeof article.dateModified === 'string' && !Number.isNaN(Date.parse(article.dateModified)),
      'TechArticle.dateModified must be valid ISO-8601',
    );
    assert.ok(
      Array.isArray(article.about) && article.about.length >= 2,
      'TechArticle.about must contain topic Thing entries',
    );
  });
});
