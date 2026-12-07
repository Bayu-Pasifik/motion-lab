// Parse content/katalog-efek-web.md into src/data/effects.json.
// The markdown file stays the single source of truth for the catalog.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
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
