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

describe('000009 — Sync v0.142.1 Docs, Multilingual Parity (DEC-0001), and Bundled Skills Update', () => {
  it('AC-1: docs-version.json is at >= 0.142.1 and built homepages render the synced version', () => {
    const meta = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'docs-version.json'), 'utf8'));
    assert.equal(meta.spechatch_version, '0.142.1');

    for (const { code, prefix } of LOCALES) {
      const htmlPath = prefix ? path.join(DIST_DIR, prefix, 'index.html') : path.join(DIST_DIR, 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf8');
      assert.ok(html.includes('v0.142.1'), `missing v0.142.1 in ${code} homepage`);
    }
  });

  it('AC-2: all 4 locales of project-config-reference.md document sliding board session env vars', () => {
    const requiredVars = [
      'SPECHATCH_BOARD_SESSION_TTL_SECONDS',
      'SPECHATCH_BOARD_SESSION_SLIDING',
      'SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS',
    ];

    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/project-config-reference.md'), 'utf8');
      for (const envVar of requiredVars) {
        assert.ok(
          content.includes(envVar),
          `missing ${envVar} in ${code} project-config-reference.md`,
        );
      }
    }
  });

  it('AC-3: all 4 locales of cli-reference.md document ci pr-comment, --global flags, and match EN commands', () => {
    const enCli = fs.readFileSync(docPath('', 'guides/cli-reference.md'), 'utf8');
    const enCommands = [...enCli.matchAll(/^## `(spechatch [^`]+)`$/gm)].map((m) => m[1]).sort();

    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/cli-reference.md'), 'utf8');
      assert.ok(content.includes('### `spechatch ci pr-comment`'), `missing ci pr-comment in ${code}`);
      assert.ok(content.includes('spechatch ci <init|pr-comment|summary>'), `stale ci synopsis in ${code}`);
      assert.ok(
        content.includes('spechatch agents add <NAME...> [--sync] [--global]'),
        `missing --global on agents add in ${code}`,
      );
      assert.ok(
        content.includes('spechatch rules add <NAME...> [--sync] [--global]'),
        `missing --global on rules add in ${code}`,
      );
      assert.ok(
        content.includes('spechatch skills add <NAME...> [--sync] [--global]'),
        `missing --global on skills add in ${code}`,
      );

      const localeCommands = [...content.matchAll(/^## `(spechatch [^`]+)`$/gm)].map((m) => m[1]).sort();
      const missing = enCommands.filter((cmd) => !localeCommands.includes(cmd));
      assert.deepEqual(missing, [], `${code} cli-reference.md missing commands: ${missing.join(', ')}`);
    }
  });

  it('AC-4: all 4 locales of bundled-skills-and-rules.md reflect 31 skills (19 Core), spechatch-setup-wizard, and --global', () => {
    for (const { code, prefix } of LOCALES) {
      const content = fs.readFileSync(docPath(prefix, 'guides/bundled-skills-and-rules.md'), 'utf8');
      assert.ok(content.includes('31'), `expected 31 bundled skills in ${code}`);
      assert.ok(content.includes('(19)'), `expected (19) Core skills heading in ${code}`);
      assert.ok(content.includes('spechatch-setup-wizard'), `missing spechatch-setup-wizard in ${code}`);
      assert.ok(content.includes('--global'), `missing --global example in ${code}`);
      assert.ok(!/\b30\b/.test(content), `stale count "30" found in ${code} bundled-skills-and-rules.md`);
      assert.ok(!/\(18\)/.test(content), `stale Core count "(18)" found in ${code} bundled-skills-and-rules.md`);
    }
  });
});
