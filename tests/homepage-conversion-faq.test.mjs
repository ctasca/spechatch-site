import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const HOME_PAGES = [
  { locale: 'en', file: path.join(DIST_DIR, 'index.html'), ctaHref: '/guides/getting-started/' },
  { locale: 'it', file: path.join(DIST_DIR, 'it', 'index.html'), ctaHref: '/it/guides/getting-started/' },
  { locale: 'es', file: path.join(DIST_DIR, 'es', 'index.html'), ctaHref: '/es/guides/getting-started/' },
  { locale: 'fr', file: path.join(DIST_DIR, 'fr', 'index.html'), ctaHref: '/fr/guides/getting-started/' },
];

describe('000008 — Homepage Messaging, Conversion, Trust Signals, and FAQ', () => {
  it('AC-1: all 4 built homepages have outcome-first H1, SDD tagline, and explicit audience/editor line', () => {
    for (const { locale, file } of HOME_PAGES) {
      assert.ok(fs.existsSync(file), `missing built homepage ${file}`);
      const html = fs.readFileSync(file, 'utf8');

      const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      assert.ok(h1Match, `missing <h1> on ${locale}`);
      const h1Text = h1Match[1].replace(/<[^>]+>/g, '').trim();
      assert.ok(
        !/^Spec-Driven Development,/i.test(h1Text),
        `H1 should lead with outcome instead of category label on ${locale}: "${h1Text}"`,
      );

      const taglineMatch = html.match(/<div[^>]*class="[^"]*\btagline\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
      assert.ok(taglineMatch, `missing hero tagline on ${locale}`);
      assert.ok(
        taglineMatch[1].includes('Spec-Driven Development'),
        `tagline should retain "Spec-Driven Development" on ${locale}`,
      );

      const audienceMatch = html.match(/<div class="sh-audience[^"]*">([\s\S]*?)<\/div>/i);
      assert.ok(audienceMatch, `missing .sh-audience on ${locale}`);
      assert.ok(!html.includes('<p class="sh-audience'), `nested <p> bug in .sh-audience on ${locale}`);
      for (const editor of ['Cursor', 'Claude Code', 'Copilot']) {
        assert.ok(
          audienceMatch[1].includes(editor),
          `audience line missing editor "${editor}" on ${locale}`,
        );
      }
    }
  });

  it('AC-2: hero has single primary CTA with minimal secondary links, plus repeated .sh-mid-cta', () => {
    for (const { locale, file, ctaHref } of HOME_PAGES) {
      const html = fs.readFileSync(file, 'utf8');
      const actionsMatch = html.match(/<div[^>]*class="[^"]*\bactions\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
      assert.ok(actionsMatch, `missing hero .actions on ${locale}`);

      const primaryCount = (actionsMatch[1].match(/\bsl-link-button[^"]*\bprimary\b/g) || []).length;
      const secondaryCount = (actionsMatch[1].match(/\bsl-link-button[^"]*\bsecondary\b/g) || []).length;
      const minimalCount = (actionsMatch[1].match(/\bsl-link-button[^"]*\bminimal\b/g) || []).length;

      assert.equal(primaryCount, 1, `expected exactly 1 primary hero CTA on ${locale}, got ${primaryCount}`);
      assert.equal(secondaryCount, 0, `expected 0 secondary hero CTAs on ${locale}, got ${secondaryCount}`);
      assert.ok(minimalCount >= 2, `expected >= 2 minimal hero links on ${locale}, got ${minimalCount}`);

      const midCtaMatch = html.match(/<div class="sh-mid-cta[^"]*">([\s\S]*?)<\/div>/i);
      assert.ok(midCtaMatch, `missing .sh-mid-cta on ${locale}`);
      assert.ok(
        midCtaMatch[1].includes(`href="${ctaHref}"`),
        `expected .sh-mid-cta to link to ${ctaHref} on ${locale}`,
      );
    }
  });

  it('AC-3: Before/After block renders and Incubator pricing is explicitly free and MIT-licensed', () => {
    for (const { locale, file } of HOME_PAGES) {
      const html = fs.readFileSync(file, 'utf8');
      const baMatch = html.match(/<div class="sh-before-after[^"]*">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/i);
      assert.ok(baMatch || html.includes('class="sh-before-after'), `missing .sh-before-after on ${locale}`);

      const baCards = (html.match(/class="sh-ba-card/g) || []).length;
      assert.equal(baCards, 2, `expected 2 Before/After cards on ${locale}, got ${baCards}`);

      const stripMatch = html.match(/<div class="sh-trust-strip[^"]*">([\s\S]*?)<\/div>/i);
      assert.ok(stripMatch, `missing .sh-trust-strip on ${locale}`);
      assert.ok(
        /Incubator/i.test(stripMatch[1]) && /MIT/i.test(stripMatch[1]),
        `trust strip should clarify Incubator is MIT-licensed on ${locale}`,
      );
    }
  });

  it('AC-4: Install section renders dynamic version from docs-version.json and Who builds this links', () => {
    const meta = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'docs-version.json'), 'utf8'));
    const expectedVersion = `v${meta.spechatch_version}`;

    for (const { locale, file } of HOME_PAGES) {
      const html = fs.readFileSync(file, 'utf8');
      const releaseMatch = html.match(/<p class="sh-release-meta[^"]*">([\s\S]*?)<\/p>/i);
      assert.ok(releaseMatch, `missing .sh-release-meta on ${locale}`);
      assert.ok(
        releaseMatch[1].includes(expectedVersion),
        `expected ${expectedVersion} in .sh-release-meta on ${locale}`,
      );

      const stripMatch = html.match(/<div class="sh-trust-strip[^"]*">([\s\S]*?)<\/div>/i);
      assert.ok(stripMatch, `missing .sh-trust-strip on ${locale}`);
      assert.ok(stripMatch[1].includes('Carlo Tasca'), `missing maintainer attribution on ${locale}`);
      assert.ok(
        stripMatch[1].includes('https://github.com/ctasca/spechatch/issues'),
        `missing GitHub Issues contact link on ${locale}`,
      );
      assert.ok(
        !stripMatch[1].includes('/discussions'),
        `broken GitHub Discussions link should not appear on ${locale}`,
      );
      assert.ok(
        stripMatch[1].includes('https://github.com/ctasca/spechatch/blob/main/specs/ROADMAP.md'),
        `missing dogfooded ROADMAP.md proof link on ${locale}`,
      );
      assert.ok(
        stripMatch[1].includes('https://github.com/ctasca/spechatch/releases'),
        `missing GitHub Releases proof link on ${locale}`,
      );
    }
  });

  it('AC-5: 5-question accessible FAQ renders in HTML and FAQPage JSON-LD across all 4 locales', () => {
    for (const { locale, file } of HOME_PAGES) {
      const html = fs.readFileSync(file, 'utf8');
      const faqMatch = html.match(/<div class="sh-faq[^"]*">([\s\S]*?)<\/div>/i);
      assert.ok(faqMatch, `missing .sh-faq on ${locale}`);

      const detailsCount = (faqMatch[1].match(/<details\b/gi) || []).length;
      const summaryCount = (faqMatch[1].match(/<summary\b/gi) || []).length;
      assert.equal(detailsCount, 5, `expected 5 FAQ <details> on ${locale}, got ${detailsCount}`);
      assert.equal(summaryCount, 5, `expected 5 FAQ <summary> on ${locale}, got ${summaryCount}`);

      const ldScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(
        (m) => JSON.parse(m[1]),
      );
      const faqSchema = ldScripts.find((obj) => obj['@type'] === 'FAQPage');
      assert.ok(faqSchema, `missing FAQPage JSON-LD on ${locale}`);
      assert.equal(
        faqSchema.mainEntity?.length,
        5,
        `expected 5 Question entities in FAQPage JSON-LD on ${locale}`,
      );
    }
  });

  it('AC-7: homepages emit AEO dateModified, <time datetime>, Organization JSON-LD with LinkedIn sameAs, question H2s, and $0 price', () => {
    for (const { locale, file } of HOME_PAGES) {
      const html = fs.readFileSync(file, 'utf8');

      assert.ok(
        /<time datetime="[^"]+">/.test(html),
        `missing machine-readable <time datetime> in .sh-release-meta on ${locale}`,
      );

      const questionH2s = [...html.matchAll(/<h2[^>]*>([^<]*\?[^<]*)<\/h2>/gi)];
      assert.ok(
        questionH2s.length >= 3,
        `expected >= 3 question-phrased <h2> headings on ${locale}, got ${questionH2s.length}`,
      );

      assert.ok(html.includes('$0'), `expected explicit $0 price figure on ${locale}`);

      const ldScripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)].map(
        (m) => JSON.parse(m[1]),
      );
      const appSchema = ldScripts.find((obj) => obj['@type'] === 'SoftwareApplication');
      assert.ok(
        typeof appSchema?.dateModified === 'string' && !Number.isNaN(Date.parse(appSchema.dateModified)),
        `missing valid SoftwareApplication.dateModified on ${locale}`,
      );

      const orgSchema = ldScripts.find((obj) => obj['@type'] === 'Organization');
      assert.ok(orgSchema, `missing Organization JSON-LD on ${locale}`);
      assert.ok(
        Array.isArray(orgSchema.sameAs) &&
          orgSchema.sameAs.includes('https://www.linkedin.com/in/carlo-tasca'),
        `Organization.sameAs missing LinkedIn URL on ${locale}`,
      );
    }
  });
});
