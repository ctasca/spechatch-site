import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RELATED_GUIDES, RELATED_HEADINGS } from '../src/data/related-guides.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GUIDES_DIR = path.resolve(__dirname, '..', 'src', 'content', 'docs', 'guides');

function getGuideSlugs() {
  return fs
    .readdirSync(GUIDES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort();
}

describe('000001 — Related Guides', () => {
  it('AC-1: maps every active guide slug to exactly 3 distinct, existing, non-self slugs', () => {
    const allSlugs = getGuideSlugs();
    const slugSet = new Set(allSlugs);
    assert.ok(allSlugs.length > 0, 'expected at least one guide in src/content/docs/guides/');

    for (const slug of allSlugs) {
      const related = RELATED_GUIDES[slug];
      assert.ok(Array.isArray(related), `missing RELATED_GUIDES entry for "${slug}"`);
      assert.equal(related.length, 3, `expected 3 related guides for "${slug}", got ${related.length}`);
      assert.equal(new Set(related).size, 3, `duplicate related slugs for "${slug}"`);
      assert.ok(!related.includes(slug), `self-link found in RELATED_GUIDES["${slug}"]`);
      for (const target of related) {
        assert.ok(slugSet.has(target), `unknown related slug "${target}" referenced by "${slug}"`);
      }
    }
  });

  it('AC-2: defines non-empty localized headings for en, it, es, and fr with en fallback', () => {
    for (const locale of ['en', 'it', 'es', 'fr']) {
      assert.equal(typeof RELATED_HEADINGS[locale], 'string');
      assert.ok(RELATED_HEADINGS[locale].trim().length > 0, `empty heading for locale "${locale}"`);
    }
    const fallbackHeading = RELATED_HEADINGS['de'] || RELATED_HEADINGS.en;
    assert.equal(fallbackHeading, RELATED_HEADINGS.en);
  });

  it('returns undefined for unknown guide slugs so Footer omits the related block', () => {
    assert.equal(RELATED_GUIDES['non-existent-guide-slug'], undefined);
  });

  it('ensures every active guide slug receives at least 1 inbound reference in RELATED_GUIDES', () => {
    const allSlugs = getGuideSlugs();
    const inboundCounts = new Map(allSlugs.map((s) => [s, 0]));
    for (const targets of Object.values(RELATED_GUIDES)) {
      for (const target of targets) {
        if (inboundCounts.has(target)) {
          inboundCounts.set(target, inboundCounts.get(target) + 1);
        }
      }
    }
    for (const [slug, count] of inboundCounts.entries()) {
      assert.ok(count >= 1, `orphan guide "${slug}" has 0 inbound links in RELATED_GUIDES`);
    }
  });
});
