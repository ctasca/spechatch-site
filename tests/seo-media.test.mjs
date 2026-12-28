import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import seoMediaIntegration from '../src/integrations/seo-media.mjs';

function readExpectedPngDims(filePath) {
  const buf = fs.readFileSync(filePath);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

describe('000002 — Seo Media Integration', () => {
  it('AC-1: marks first /images/ image eager+fetchpriority=high, subsequent lazy, with exact dims idempotently', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spechatch-seo-media-'));
    try {
      const sampleImg = path.resolve(process.cwd(), 'public', 'images', 'spec-example.png');
      const expected = readExpectedPngDims(sampleImg);

      const htmlPath = path.join(tmpDir, 'index.html');
      const initialHtml = [
        '<html><body>',
        '<img src="/images/spec-example.png" alt="First LCP spec">',
        '<img src="/images/spec-example.png" alt="Second lazy spec">',
        '<img src="/images/spec-example.png" alt="Already sized" width="100" height="50" loading="eager" decoding="sync">',
        '</body></html>',
      ].join('\n');
      fs.writeFileSync(htmlPath, initialHtml, 'utf8');

      const integration = seoMediaIntegration();
      const hook = integration.hooks['astro:build:done'];
      hook({ dir: pathToFileURL(tmpDir) });

      const afterFirst = fs.readFileSync(htmlPath, 'utf8');
      assert.match(
        afterFirst,
        new RegExp(
          `<img src="/images/spec-example\\.png" alt="First LCP spec" width="${expected.width}" height="${expected.height}" loading="eager" fetchpriority="high" decoding="async">`,
        ),
      );
      assert.match(
        afterFirst,
        new RegExp(
          `<img src="/images/spec-example\\.png" alt="Second lazy spec" width="${expected.width}" height="${expected.height}" loading="lazy" decoding="async">`,
        ),
      );
      assert.ok(
        afterFirst.includes(
          '<img src="/images/spec-example.png" alt="Already sized" width="100" height="50" loading="eager" decoding="sync">',
        ),
        'pre-existing attributes must be preserved',
      );

      // Idempotency check
      hook({ dir: pathToFileURL(tmpDir) });
      const afterSecond = fs.readFileSync(htmlPath, 'utf8');
      assert.equal(afterSecond, afterFirst, 'running hook twice must be idempotent');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('AC-2: handles missing or non-PNG images gracefully without throwing', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'spechatch-seo-media-missing-'));
    try {
      const htmlPath = path.join(tmpDir, 'index.html');
      fs.writeFileSync(
        htmlPath,
        '<img src="/images/does-not-exist.png" alt="Missing"><img src="/og-card.png" alt="Other">',
        'utf8',
      );

      const hook = seoMediaIntegration().hooks['astro:build:done'];
      assert.doesNotThrow(() => hook({ dir: pathToFileURL(tmpDir) }));

      const out = fs.readFileSync(htmlPath, 'utf8');
      assert.equal(
        out,
        '<img src="/images/does-not-exist.png" alt="Missing" loading="eager" fetchpriority="high" decoding="async"><img src="/og-card.png" alt="Other">',
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
