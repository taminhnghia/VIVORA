import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CURATED_MEDIA_ASSETS } from '../src/shared/mediaRegistry.ts';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const shouldSync = process.argv.includes('--sync');

function existsCaseSensitive(fullPath: string): boolean {
  const rel = path.relative(ROOT, fullPath);
  if (rel.startsWith('..')) return false;
  const parts = rel.split(path.sep).filter(Boolean);
  let current = ROOT;
  for (const part of parts) {
    if (!fs.existsSync(current)) return false;
    const entries = fs.readdirSync(current);
    if (!entries.includes(part)) return false;
    current = path.join(current, part);
  }
  return true;
}

function sha256Prefix12(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
}

function walkCodeFiles(dir: string, exts: Set<string>, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkCodeFiles(full, exts, out);
    } else if (exts.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

let restored = 0;
const errors: string[] = [];
const seenHashes = new Map<string, string>();
const seenUrls = new Set<string>();

// 1. Validate & optionally restore every canonical registry asset from src/assets/images/
for (const asset of CURATED_MEDIA_ASSETS) {
  if (seenUrls.has(asset.url)) {
    errors.push(`Duplicate registry URL: ${asset.url} (${asset.id})`);
  }
  seenUrls.add(asset.url);

  const srcFull = path.resolve(ROOT, asset.sourcePath);
  const pubRel = asset.url.replace(/^\/+/, '');
  const pubFull = path.resolve(PUBLIC_DIR, pubRel);

  if (!existsCaseSensitive(srcFull)) {
    errors.push(`Missing source asset (case-sensitive): ${asset.sourcePath} (${asset.id})`);
    continue;
  }

  if (!existsCaseSensitive(pubFull)) {
    if (shouldSync) {
      fs.mkdirSync(path.dirname(pubFull), { recursive: true });
      fs.copyFileSync(srcFull, pubFull);
      restored += 1;
      console.log(`SYNC: Restored ${pubRel} from ${asset.sourcePath}`);
    } else {
      errors.push(`Missing public asset (case-sensitive): public/${pubRel} (source: ${asset.sourcePath})`);
      continue;
    }
  }

  const srcHash = sha256Prefix12(srcFull);
  const pubHash = sha256Prefix12(pubFull);
  if (srcHash !== pubHash) {
    if (shouldSync) {
      fs.copyFileSync(srcFull, pubFull);
      restored += 1;
      console.log(`SYNC: Updated public/${pubRel} to match ${asset.sourcePath}`);
    } else {
      errors.push(`Hash drift between ${asset.sourcePath} (${srcHash}) and public/${pubRel} (${pubHash})`);
    }
  }

  if (srcHash !== asset.sha256Prefix) {
    errors.push(`Registry sha256Prefix mismatch for ${asset.id}: expected ${asset.sha256Prefix}, actual ${srcHash}`);
  }

  const prev = seenHashes.get(srcHash);
  if (prev) {
    errors.push(`Duplicate binary image hash ${srcHash} shared by ${prev} and ${asset.id}`);
  } else {
    seenHashes.set(srcHash, asset.id);
  }
}

// 2. Scan repository references to local /images/*, /*.svg, /*.png
const refTargets = [
  ...walkCodeFiles(path.join(ROOT, 'src'), new Set(['.ts', '.tsx', '.css', '.html'])),
  ...walkCodeFiles(path.join(ROOT, 'server'), new Set(['.ts'])),
  path.join(ROOT, 'index.html'),
  path.join(PUBLIC_DIR, 'manifest.json'),
  path.join(PUBLIC_DIR, 'sw.js'),
];

const localAssetPattern = /['"`](?:https:\/\/vivora-asia\.vercel\.app)?(\/(?:images\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp|svg)|(?:favicon|icon)\.svg|favicon\.ico|favicon-[0-9x]+\.png|pwa-[A-Za-z0-9_.-]+\.png|apple-touch-icon\.png))['"`]/g;
const referencedPaths = new Set<string>();

for (const file of refTargets) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  let match: RegExpExecArray | null;
  while ((match = localAssetPattern.exec(content)) !== null) {
    const webPath = match[1];
    referencedPaths.add(webPath);
    const fullDisk = path.resolve(PUBLIC_DIR, webPath.replace(/^\/+/, ''));
    if (!existsCaseSensitive(fullDisk)) {
      errors.push(`Broken reference ${webPath} in ${path.relative(ROOT, file)} (case-sensitive check failed)`);
    }
  }
}

// 3. Report unused files under public/images/ as warning (not failure)
const pubImagesDir = path.join(PUBLIC_DIR, 'images');
if (fs.existsSync(pubImagesDir)) {
  for (const name of fs.readdirSync(pubImagesDir)) {
    const webPath = `/images/${name}`;
    if (!seenUrls.has(webPath)) {
      console.warn(`WARN: Unregistered file in public/images/: ${name}`);
    }
  }
}

if (errors.length > 0) {
  console.error('ASSET INTEGRITY VALIDATION FAILED:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `ASSET INTEGRITY OK: ${CURATED_MEDIA_ASSETS.length} canonical assets verified, ${referencedPaths.size} unique code references valid, ${restored} restored.`
);
