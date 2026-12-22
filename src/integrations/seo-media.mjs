import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const dimensionCache = new Map();

function readPngDimensions(filePath) {
  if (dimensionCache.has(filePath)) return dimensionCache.get(filePath);
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    fs.closeSync(fd);
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      dimensionCache.set(filePath, dims);
      return dims;
    }
  } catch {
    // Ignore missing or unreadable files
  }
  dimensionCache.set(filePath, null);
  return null;
}

function walkHtml(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
}

export default function seoMediaIntegration() {
  return {
    name: 'spechatch-seo-media',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        let updatedImgs = 0;

        for (const htmlFile of walkHtml(outDir)) {
          const raw = fs.readFileSync(htmlFile, 'utf8');
          const next = raw.replace(/<img\b([^>]*?)>/g, (match, attrs) => {
            const srcMatch = attrs.match(/\bsrc="(\/images\/[^"]+\.png)"/);
            if (!srcMatch) return match;

            const diskPath = path.join(PUBLIC_DIR, srcMatch[1].replace(/^\/+/, ''));
            const dims = readPngDimensions(diskPath);
            let extra = '';
            if (dims) {
              if (!/\bwidth=/.test(attrs)) extra += ` width="${dims.width}"`;
              if (!/\bheight=/.test(attrs)) extra += ` height="${dims.height}"`;
            }
            if (!/\bloading=/.test(attrs)) extra += ' loading="lazy"';
            if (!/\bdecoding=/.test(attrs)) extra += ' decoding="async"';

            if (!extra) return match;
            updatedImgs++;
            const closing = attrs.endsWith('/') ? ' /' : '';
            const cleanAttrs = closing ? attrs.slice(0, -1).trimEnd() : attrs;
            return `<img${cleanAttrs}${extra}${closing}>`;
          });

          if (next !== raw) {
            fs.writeFileSync(htmlFile, next, 'utf8');
          }
        }

        if (updatedImgs > 0) {
          console.log(`[seo-media] Added width/height/lazy attributes to ${updatedImgs} guide images.`);
        }
      },
    },
  };
}
