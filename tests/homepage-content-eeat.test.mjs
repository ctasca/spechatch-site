import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const BANNED_AI_CLICHES = [
  'delve',
  'supercharge',
  'seamlessly',
  'leverage',
  'cutting-edge',
  'game-changer',
  'revolutionize',
];

describe('000006 — Homepage E-E-A-T Trust Strip, Readability, and AI Citation Readiness', () => {
  it('AC-1: all 4 built homepages render .sh-trust-strip with MIT, GitHub, PyPI, and concrete counts', () => {
    const homePages = [
      path.join(DIST_DIR, 'index.html'),
      path.join(DIST_DIR, 'it', 'index.html'),
      path.join(DIST_DIR, 'es', 'index.html'),
      path.join(DIST_DIR, 'fr', 'index.html'),
    ];

    for (const file of homePages) {
      assert.ok(fs.existsSync(file), `missing built homepage ${file}`);
      const html = fs.readFileSync(file, 'utf8');
      const stripMatch = html.match(/<div class="sh-trust-strip[^"]*">([\s\S]*?)<\/div>/);
      assert.ok(stripMatch, `missing .sh-trust-strip on ${file}`);
      const strip = stripMatch[1];

      assert.ok(strip.includes('MIT'), `MIT license missing in trust strip on ${file}`);
      assert.ok(
        strip.includes('https://github.com/ctasca/spechatch'),
        `GitHub link missing in trust strip on ${file}`,
      );
      assert.ok(
        strip.includes('https://pypi.org/project/spechatch/'),
        `PyPI link missing in trust strip on ${file}`,
      );
      for (const token of ['Python 3.11+', '9', '31', '19', '11']) {
        assert.ok(strip.includes(token), `missing fact "${token}" in trust strip on ${file}`);
      }
    }
  });

  it('AC-2: English homepage prose averages <= 20 words per sentence and >= 500 total words', () => {
    const html = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
    const mainMatch = html.match(/<main\b[\s\S]*?<\/main>/);
    assert.ok(mainMatch, 'missing <main> on dist/index.html');

    const totalWords = (mainMatch[0].replace(/<[^>]+>/g, ' ').match(/\b\w+\b/g) || []).length;
    assert.ok(totalWords >= 500, `expected >= 500 words on homepage, got ${totalWords}`);

    const prose = mainMatch[0]
      .replace(/<(script|style|pre|code)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const sentences = prose
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.split(/\s+/).length >= 3);

    const avgWords =
      sentences.reduce((sum, s) => sum + s.split(/\s+/).length, 0) / Math.max(1, sentences.length);
    assert.ok(
      avgWords <= 20,
      `expected English homepage avg sentence length <= 20 words, got ${avgWords.toFixed(1)}`,
    );
  });

  it('AC-3: all 4 source index.mdx files contain 0 invisible Unicode watermarks and 0 banned AI clichés', () => {
    const srcFiles = [
      path.join(ROOT_DIR, 'src', 'content', 'docs', 'index.mdx'),
      path.join(ROOT_DIR, 'src', 'content', 'docs', 'it', 'index.mdx'),
      path.join(ROOT_DIR, 'src', 'content', 'docs', 'es', 'index.mdx'),
      path.join(ROOT_DIR, 'src', 'content', 'docs', 'fr', 'index.mdx'),
    ];

    const invisPattern = /[\u200B\u200C\u200D\uFEFF\u00AD\u200E\u200F\u{E0000}-\u{E007F}]/u;

    for (const file of srcFiles) {
      const raw = fs.readFileSync(file, 'utf8');
      assert.ok(!invisPattern.test(raw), `invisible Unicode character detected in ${file}`);
      const lower = raw.toLowerCase();
      for (const phrase of BANNED_AI_CLICHES) {
        assert.ok(!lower.includes(phrase), `banned AI cliché "${phrase}" found in ${file}`);
      }
    }
  });
});
