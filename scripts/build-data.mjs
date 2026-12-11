// Parse content/katalog-efek-web.md into src/data/effects.json.
// The markdown file stays the single source of truth for the catalog.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const md = readFileSync(join(root, 'content', 'katalog-efek-web.md'), 'utf8');

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const cells = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

const clean = (s) => s.replace(/`/g, '');

const effects = [];
const categories = [];
const usedIds = new Set();

let category = null;
let header = null;

for (const line of md.split(/\r?\n/)) {
  const h2 = line.match(/^##\s+(\d+)\.\s+(.+)$/);
  if (h2) {
    category = { number: Number(h2[1]), name: h2[2].trim(), slug: slugify(h2[2]) };
    header = null;
    continue;
  }
  if (!category || !line.trim().startsWith('|')) continue;
  const row = cells(line);
  if (/^-+$/.test(row[0].replace(/:/g, ''))) continue; // separator row
  if (!header) {
    header = row.map((c) => c.toLowerCase());
    continue;
  }
  // Only effect tables have Performa + Mobile columns.
  const iPerf = header.indexOf('performa');
  const iMobile = header.indexOf('mobile');
  if (iPerf === -1 || iMobile === -1) continue;

  const name = clean(row[0]);
  let id = slugify(name);
  while (usedIds.has(id)) id += '-2';
  usedIds.add(id);

  if (!categories.find((c) => c.slug === category.slug)) categories.push(category);

  effects.push({
    id,
    name,
    alias: clean(row[1]),
    how: clean(row[2]),
    perf: row[iPerf],
    mobile: row[iMobile],
    status: row[header.indexOf('status')],
    category: category.slug,
  });
}

if (effects.length === 0) throw new Error('No effects parsed from markdown');

mkdirSync(join(root, 'src', 'data'), { recursive: true });
writeFileSync(
  join(root, 'src', 'data', 'effects.json'),
  JSON.stringify({ categories, effects }, null, 2),
);
console.log(`effects.json: ${effects.length} effects, ${categories.length} categories`);

// ---- demo registry ids (no need to load the demo modules to know them) ----
const demosDir = join(root, 'src', 'demos');
const ids = {};
const known = new Set(effects.map((e) => e.id));
for (const f of readdirSync(demosDir).filter((n) => n.endsWith('.jsx') && n !== 'kit.jsx')) {
  const src = readFileSync(join(demosDir, f), 'utf8');
  const m = src.match(/(?:export default|const registry =) \{([\s\S]*?)\n\};?/);
  if (!m) continue;
  const keys = [...m[1].matchAll(/^\s*(?:'([^']+)'|([A-Za-z][\w-]*)):/gm)].map((x) => x[1] || x[2]);
  ids[f.replace('.jsx', '')] = keys;
  for (const k of keys) if (!known.has(k)) console.warn(`WARN ${f}: demo id "${k}" has no matching effect`);
}
writeFileSync(join(demosDir, 'ids.json'), JSON.stringify(ids, null, 2));
const total = Object.values(ids).flat().length;
console.log(`ids.json: ${total} demos in ${Object.keys(ids).length} groups; ${effects.length - total} effects without demo`);

// ---- video manifest (public/videos/<id>.mp4 rendered from video/compositions/<id>.html) ----
// Read from the files themselves instead of ffprobe so the build needs no FFmpeg (CI) and
// gives the same output on every machine: duration and size come from the composition root,
// the web encode is always scaled to 1280 px wide (scripts/render-videos.mjs).
const videoOut = join(root, 'public', 'videos');
const compDir = join(root, 'video', 'compositions');
const cachePath = join(root, 'video', '.render-cache.json');
const renderCache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const listIds = (dir, ext) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)).sort() : [];
// showreel.mp4 is rendered from video/index.html and is not an effect video.
const rendered = listIds(videoOut, '.mp4').filter((id) => id !== 'showreel');
const compositions = listIds(compDir, '.html');
const WEB_WIDTH = 1280;

const videos = [];
for (const id of rendered) {
  if (!known.has(id)) console.warn(`WARN public/videos/${id}.mp4 has no matching effect`);
  if (!compositions.includes(id)) {
    console.warn(`WARN public/videos/${id}.mp4 has no composition in video/compositions/`);
    continue;
  }
  const html = readFileSync(join(compDir, `${id}.html`), 'utf8');
  const rootTag = html.match(/<[^>]*data-composition-id="[^"]+"[^>]*>/)?.[0] ?? '';
  const attr = (name, fallback) => Number(rootTag.match(new RegExp(`${name}="([\\d.]+)"`))?.[1] ?? fallback);
  const w = attr('data-width', 1920);
  const h = attr('data-height', 1080);
  videos.push({
    id,
    duration: attr('data-duration', 0),
    bytes: statSync(join(videoOut, `${id}.mp4`)).size,
    width: WEB_WIDTH,
    height: Math.round((WEB_WIDTH * h) / w / 2) * 2,
    poster: existsSync(join(videoOut, `${id}.jpg`)),
    v: (renderCache[id] ?? '').slice(0, 8), // cache-busting query, changes when the video is re-rendered
  });
}
for (const id of compositions) {
  if (!rendered.includes(id)) console.warn(`WARN video/compositions/${id}.html is not rendered yet (npm run video)`);
}
writeFileSync(join(root, 'src', 'data', 'videos.json'), JSON.stringify(videos, null, 2));
const totalMb = (videos.reduce((s, v) => s + v.bytes, 0) / 1024 / 1024).toFixed(2);
console.log(`videos.json: ${videos.length} videos, ${totalMb} MB`);

// Showreel manifest: null until it is rendered, so the home page can skip it.
const reelPath = join(videoOut, 'showreel.mp4');
let showreel = null;
if (existsSync(reelPath)) {
  const html = readFileSync(join(root, 'video', 'index.html'), 'utf8');
  const duration = Number(html.match(/data-composition-id="showreel"[^>]*data-duration="([\d.]+)"/)?.[1] ?? 0);
  showreel = {
    duration,
    bytes: statSync(reelPath).size,
    width: WEB_WIDTH,
    height: 720,
    poster: existsSync(join(videoOut, 'showreel.jpg')),
    v: (renderCache.showreel ?? '').slice(0, 8),
  };
}
writeFileSync(join(root, 'src', 'data', 'showreel.json'), JSON.stringify(showreel, null, 2));
console.log(`showreel.json: ${showreel ? `${showreel.duration}s, ${(showreel.bytes / 1024 / 1024).toFixed(2)} MB` : 'not rendered'}`);
