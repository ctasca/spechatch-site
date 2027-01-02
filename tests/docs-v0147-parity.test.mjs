import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'src', 'content', 'docs');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const LOCALES = [
  { code: 'en', prefix: '' },
  { code: 'it', prefix: 'it' },
  { code: 'es', prefix: 'es' },
  { code: 'fr', prefix: 'fr' },
];

function docPath(prefix, rel) {
  return prefix ? path.join(DOCS_DIR, prefix, rel) : path.join(DOCS_DIR, rel);
}

describe('000011 — Sync v0.147.1 Docs and 4-Locale Parity (DEC-0001)', () => {
  it('AC-1: docs-version.json is >= 0.147.1 and all 4 built homepages render the synced version', () => {
    const meta = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'docs-version.json'), 'utf8'));
    const [maj, min, patch] = meta.spechatch_version.split('.').map(Number);
    assert.ok(
      maj > 0 || min > 147 || (min === 147 && patch >= 1),
      `expected spechatch_version >= 0.147.1, got ${meta.spechatch_version}`,
    );

    for (const { code, prefix } of LOCALES) {
      const htmlPath = prefix ? path.join(DIST_DIR, prefix, 'index.html') : path.join(DIST_DIR, 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf8');
      assert.ok(html.includes(`v${meta.spechatch_version}`), `missing v${meta.spechatch_version} in ${code} homepage`);
    }
  });

  it('AC-2: all 4 locales of project-config-reference.md document verify.coverage and verify.coverage_ignore', () => {
    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/project-config-reference.md'), 'utf8');
      assert.ok(content.includes('coverage: "off"'), `missing verify.coverage in ${code} project-config-reference.md`);
      assert.ok(
        content.includes('coverage_ignore:'),
        `missing verify.coverage_ignore in ${code} project-config-reference.md`,
      );
    }
  });

  it('AC-3: all 4 locales of cli-reference.md document --coverage and --allow-orphan on ci pr-comment and verify', () => {
    const enCli = fs.readFileSync(docPath('', 'guides/cli-reference.md'), 'utf8');
    const enCommands = [...enCli.matchAll(/^## `(spechatch [^`]+)`$/gm)].map((m) => m[1]).sort();

    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/cli-reference.md'), 'utf8');
      assert.ok(
        content.includes('spechatch ci pr-comment [--base REF] [--lint-tests] [--coverage] [--allow-orphan]'),
        `missing --coverage/--allow-orphan on ci pr-comment in ${code}`,
      );
      assert.ok(
        content.includes('spechatch verify [--staged] [--diff BASE] [--spec SPEC_ID] [--strict-scope] [--lint-tests] [--coverage] [--allow-orphan]'),
        `missing --coverage/--allow-orphan on verify in ${code}`,
      );

      const localeCommands = [...content.matchAll(/^## `(spechatch [^`]+)`$/gm)].map((m) => m[1]).sort();
      const missing = enCommands.filter((cmd) => !localeCommands.includes(cmd));
      assert.deepEqual(missing, [], `${code} cli-reference.md missing commands: ${missing.join(', ')}`);
    }
  });

  it('AC-4: all 4 locales of bundled-skills-and-rules.md reflect 34 skills (22 Core), 20 rule packs, and new entries', () => {
    const requiredEntries = [
      'spechatch-workspace',
      'spechatch-spec-ops',
      'spechatch-incubator-ops',
      'typed-config',
    ];

    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/bundled-skills-and-rules.md'), 'utf8');
      assert.ok(content.includes('34'), `expected 34 bundled skills in ${code}`);
      assert.ok(content.includes('(22)'), `expected (22) Core skills heading in ${code}`);
      assert.ok(content.includes('20'), `expected 20 rule packs in ${code}`);
      for (const token of requiredEntries) {
        assert.ok(content.includes(token), `missing ${token} in ${code} bundled-skills-and-rules.md`);
      }
      assert.ok(!/\b31\b/.test(content), `stale skill count "31" in ${code} bundled-skills-and-rules.md`);
      assert.ok(!/\(19\)/.test(content), `stale count "(19)" in ${code} bundled-skills-and-rules.md`);
    }
  });
});
