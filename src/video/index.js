import videos from '../data/videos.json';
import reel from '../data/showreel.json';

// Paths are relative: the site is served from any sub-path (base './') and the
// HashRouter keeps the document at the site root, so "videos/x.mp4" always resolves.
const byId = Object.fromEntries(
  videos.map((v) => {
    const q = v.v ? `?v=${v.v}` : '';
    return [
      v.id,
      {
        ...v,
        src: `videos/${v.id}.mp4${q}`,
        poster: v.poster ? `videos/${v.id}.jpg${q}` : undefined,
        download: `${v.id}.mp4`,
      },
    ];
  }),
);

export const videoList = videos.map((v) => byId[v.id]);
export const hasVideo = (id) => id in byId;
export const videoFor = (id) => byId[id];

export const formatBytes = (b) =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
export const formatDuration = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

// Composition sources, one lazy chunk each: nothing is downloaded until a viewer asks.
const sources = import.meta.glob('/video/compositions/*.html', { query: '?raw', import: 'default' });
export const loadSource = (id) => {
  const load = sources[`/video/compositions/${id}.html`];
  return load ? load() : Promise.reject(new Error(`No composition for "${id}"`));
};

// The showreel (video/index.html), or null when it has not been rendered.
export const showreel = reel && {
  ...reel,
  src: `videos/showreel.mp4${reel.v ? `?v=${reel.v}` : ''}`,
  poster: reel.poster ? `videos/showreel.jpg${reel.v ? `?v=${reel.v}` : ''}` : undefined,
};
