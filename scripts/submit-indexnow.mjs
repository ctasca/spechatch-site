#!/usr/bin/env node
/**
 * Submit all canonical site URLs from dist/sitemap-0.xml to IndexNow.
 *
 * Usage:
 *   npm run indexnow                  # Submit all URLs from dist/sitemap-0.xml
 *   npm run indexnow -- --dry-run     # Print the JSON payload without sending
 *
 * Environment overrides:
 *   INDEXNOW_HOST        (default: spechatch.dev)
 *   INDEXNOW_KEY         (default: 84546447bcb743b5a83ea150fcdaf255)
 *   INDEXNOW_ENDPOINT    (default: https://api.indexnow.org/IndexNow)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(SITE_ROOT, 'dist');
const PUBLIC_DIR = path.join(SITE_ROOT, 'public');

const HOST = process.env.INDEXNOW_HOST || 'spechatch.dev';
const KEY = process.env.INDEXNOW_KEY || '84546447bcb743b5a83ea150fcdaf255';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/IndexNow';
const MAX_URLS_PER_BATCH = 10_000;

const dryRun = process.argv.includes('--dry-run');

function loadSitemapUrls() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('Error: dist/ directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  const sitemapFiles = fs
    .readdirSync(DIST_DIR)
    .filter((name) => /^sitemap-\d+\.xml$/.test(name))
    .sort();

  if (sitemapFiles.length === 0) {
    console.error('Error: no dist/sitemap-*.xml found. Run `npm run build` first.');
    process.exit(1);
  }

  const urls = new Set();
  for (const file of sitemapFiles) {
    const xml = fs.readFileSync(path.join(DIST_DIR, file), 'utf8');
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const url = match[1].trim();
      if (url.startsWith(`https://${HOST}/`)) {
        urls.add(url);
      }
    }
  }

  return [...urls].sort();
}

async function main() {
  const keyFilePath = path.join(PUBLIC_DIR, `${KEY}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    console.warn(`Warning: key verification file not found at ${keyFilePath}`);
  }

  const urlList = loadSitemapUrls();
  if (urlList.length === 0) {
    console.error(`Error: no URLs matching https://${HOST}/ found in dist/sitemap-*.xml.`);
    process.exit(1);
  }

  console.log(`Found ${urlList.length} URLs in dist/sitemap-*.xml for ${HOST}.`);

  for (let i = 0; i < urlList.length; i += MAX_URLS_PER_BATCH) {
    const batch = urlList.slice(i, i + MAX_URLS_PER_BATCH);
    const payload = {
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: batch,
    };

    if (dryRun) {
      console.log(`[dry-run] POST ${ENDPOINT}`);
      console.log(JSON.stringify(payload, null, 2));
      continue;
    }

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    const bodyText = await res.text();
    if (res.status === 200 || res.status === 202) {
      console.log(
        `IndexNow accepted ${batch.length} URLs (HTTP ${res.status} ${res.statusText}).`,
      );
    } else {
      console.error(
        `IndexNow submission failed (HTTP ${res.status} ${res.statusText}): ${bodyText || '(empty body)'}`,
      );
      process.exit(1);
    }
  }
}

main().catch((err) => {
  console.error('IndexNow submission error:', err);
  process.exit(1);
});
