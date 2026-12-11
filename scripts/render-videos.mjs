// Render HyperFrames compositions (video/compositions/<id>.html) into web-ready files:
//   public/videos/<id>.mp4  H.264 720p, 30 fps, yuv420p, +faststart, no audio
//   public/videos/<id>.jpg  poster taken from the middle of the effect
// The 1080p master stays in video/.renders/ (git-ignored).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const videoDir = join(root, 'video');
const compDir = join(videoDir, 'compositions');
const renderDir = join(videoDir, '.renders');
const outDir = join(root, 'public', 'videos');
const cli = join(root, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');

// Poster time in seconds. A composition can override it with
// <meta name="ml-poster" content="1.9" /> when 2.5 s lands on an in-between frame.
const POSTER_AT = 2.5;

// The showreel is video/index.html; every other id is video/compositions/<id>.html.
const SHOWREEL = 'showreel';
const sourceOf = (id) => (id === SHOWREEL ? 'index.html' : `compositions/${id}.html`);
const posterAt = (id) => {
  const html = readFileSync(join(videoDir, sourceOf(id)), 'utf8');
  const m = html.match(/<meta\s+name="ml-poster"\s+content="([\d.]+)"/);
  return m ? Number(m[1]) : POSTER_AT;
};

// Size budget per web video (PRD §8): warn above the target, fail above the hard limit.
// The 30 s showreel gets a larger budget than a 6-8 s effect video.
const WARN_BYTES = 1.5 * 1024 * 1024;
const MAX_BYTES = 4 * 1024 * 1024;
const budget = (id) => (id === SHOWREEL ? [3 * 1024 * 1024, 6 * 1024 * 1024] : [WARN_BYTES, MAX_BYTES]);
const mb = (b) => `${(b / 1024 / 1024).toFixed(2)} MB`;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: videoDir, stdio: 'inherit', ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${basename(cmd)} ${args[0]} exited with ${r.status}`);
}
const hyperframes = (...args) => run(process.execPath, [cli, ...args]);
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

// ---- options ---------------------------------------------------------
// npm run video                  render compositions that changed since the last render
// npm run video -- --only fade   one composition (comma-separated for several)
// npm run video -- --draft       quick low-quality render into video/.renders/ only
// npm run video -- --force       render everything again
// npm run video -- --only showreel   the showreel (video/index.html), built from the effect masters
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const value = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const draft = flag('draft');
const force = flag('force');
const only = value('only')?.split(',').map((s) => s.trim()).filter(Boolean);

const all = readdirSync(compDir)
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.slice(0, -5))
  .sort();

if (only) {
  const unknown = only.filter((id) => id !== SHOWREEL && !all.includes(id));
  if (unknown.length) {
    console.error(`Unknown composition(s): ${unknown.join(', ')}`);
    process.exit(1);
  }
}

// ---- change detection ------------------------------------------------
// A composition is stale when its own file, anything in video/shared/, or the
// HyperFrames version changed since its last render.
const cachePath = join(videoDir, '.render-cache.json');
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const hfVersion = JSON.parse(readFileSync(join(root, 'node_modules', 'hyperframes', 'package.json'), 'utf8')).version;

const filesIn = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .flatMap((d) => (d.isDirectory() ? filesIn(join(dir, d.name)) : [join(dir, d.name)]))
    .sort();
// Text files are hashed with LF line endings so a checkout with core.autocrlf
// (CRLF on Windows) gives the same hash as one without.
const contentOf = (f) =>
  /\.(html|css|js|json|svg|txt)$/i.test(f) ? readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : readFileSync(f);
const sharedHash = (() => {
  const h = createHash('sha1');
  for (const f of filesIn(join(videoDir, 'shared'))) h.update(f.slice(videoDir.length).replaceAll('\\', '/')).update(contentOf(f));
  return h.digest('hex');
})();
const hashOf = (id) =>
  createHash('sha1')
    .update(hfVersion)
    .update(sharedHash)
    .update(contentOf(join(compDir, `${id}.html`)))
    .digest('hex');
// The showreel changes when index.html or any effect it cuts from changes.
const showreelHtml = () => readFileSync(join(videoDir, 'index.html'), 'utf8');
const showreelClips = () => [...showreelHtml().matchAll(/src="\.renders\/([\w-]+)\.mp4"/g)].map((m) => m[1]);
const showreelHash = () => {
  const h = createHash('sha1').update(hfVersion).update(sharedHash).update(showreelHtml().replace(/\r\n/g, '\n'));
  for (const id of showreelClips()) h.update(hashOf(id));
  return h.digest('hex');
};
const currentHash = (id) => (id === SHOWREEL ? showreelHash() : hashOf(id));
const isStale = (id) =>
  force || draft || cache[id] !== currentHash(id) ||
  !existsSync(join(outDir, `${id}.mp4`)) || !existsSync(join(outDir, `${id}.jpg`));

const effectIds = (only ?? all).filter((id) => id !== SHOWREEL).filter(isStale);
// The showreel is part of a full run; with --only it must be named. Not in --draft runs.
const wantShowreel = !draft && (only ? only.includes(SHOWREEL) : true) && isStale(SHOWREEL);
// It cuts from the 1080p masters, which are not committed: render any that are missing.
const missingMasters = wantShowreel
  ? showreelClips().filter((id) => !effectIds.includes(id) && !existsSync(join(renderDir, `${id}.mp4`)))
  : [];
const ids = [...effectIds, ...missingMasters, ...(wantShowreel ? [SHOWREEL] : [])];

if (!ids.length) {
  console.log('All videos are up to date. Use --force to render again.');
  process.exit(0);
}

mkdirSync(renderDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

console.log('Linting compositions...');
hyperframes('lint', '--include-unmounted');

const renderArgs = (id, out) => (id === SHOWREEL ? ['render', '-o', out] : ['render', '-c', sourceOf(id), '-o', out]);

for (const id of ids) {
  if (draft) {
    const out = join(renderDir, `${id}.draft.mp4`);
    console.log(`\n[${id}] draft render`);
    hyperframes(...renderArgs(id, out), '--quality', 'draft');
    console.log(`[${id}] draft: ${out}`);
    continue;
  }

  console.log(`\n[${id}] rendering`);
  const master = join(renderDir, `${id}.mp4`);
  hyperframes(...renderArgs(id, master));

  console.log(`[${id}] encoding for the web`);
  ffmpeg(
    '-i', master,
    '-vf', 'scale=1280:-2:flags=lanczos',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    join(outDir, `${id}.mp4`),
  );
  ffmpeg(
    '-ss', String(posterAt(id)), '-i', master,
    '-frames:v', '1', '-vf', 'scale=1280:-2:flags=lanczos', '-q:v', '5',
    join(outDir, `${id}.jpg`),
  );

  const [warnBytes, maxBytes] = budget(id);
  const bytes = statSync(join(outDir, `${id}.mp4`)).size;
  if (bytes > maxBytes) {
    console.error(`[${id}] ${mb(bytes)} is over the ${mb(maxBytes)} limit. Shorten the composition or simplify it.`);
    process.exitCode = 1;
    rmSync(join(outDir, `${id}.mp4`)); // never leave an oversized file to be committed
    rmSync(join(outDir, `${id}.jpg`));
    continue; // not cached, so the next run tries again
  }
  if (bytes > warnBytes) console.warn(`[${id}] warning: ${mb(bytes)} is over the ${mb(warnBytes)} target.`);
  else console.log(`[${id}] ${mb(bytes)}`);

  cache[id] = currentHash(id);
  writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n');
}

console.log(`\nDone: ${ids.length} ${draft ? 'draft(s) in video/.renders/' : 'video(s) in public/videos/'}.`);
