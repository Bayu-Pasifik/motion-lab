// Render HyperFrames compositions (video/compositions/<id>.html) into web-ready files:
//   public/videos/<id>.mp4  H.264 720p, 30 fps, yuv420p, +faststart, no audio
//   public/videos/<id>.jpg  poster taken from the middle of the effect
// The 1080p master stays in video/.renders/ (git-ignored).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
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
const posterAt = (id) => {
  const html = readFileSync(join(compDir, `${id}.html`), 'utf8');
  const m = html.match(/<meta\s+name="ml-poster"\s+content="([\d.]+)"/);
  return m ? Number(m[1]) : POSTER_AT;
};

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: videoDir, stdio: 'inherit', ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${basename(cmd)} ${args[0]} exited with ${r.status}`);
}
const hyperframes = (...args) => run(process.execPath, [cli, ...args]);
const ffmpeg = (...args) => run('ffmpeg', ['-v', 'error', '-y', ...args]);

const ids = readdirSync(compDir)
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.slice(0, -5))
  .sort();

if (!ids.length) {
  console.log('No compositions in video/compositions/.');
  process.exit(0);
}

mkdirSync(renderDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

console.log('Linting compositions...');
hyperframes('lint', '--include-unmounted');

for (const id of ids) {
  console.log(`\n[${id}] rendering`);
  const master = join(renderDir, `${id}.mp4`);
  hyperframes('render', '-c', `compositions/${id}.html`, '-o', master);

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
}

console.log(`\nDone: ${ids.length} video(s) in public/videos/.`);
