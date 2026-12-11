# Motion Lab

A catalog of web animation and transition effects: **145 effects, each with a live demo**, performance and mobile notes, and a ready-to-copy prompt for Claude Code. It also contains the 40 original Motion Lab effects (20 text, 20 motion) built with plain CSS keyframes and no animation library.

Katalog efek animasi dan transisi web: **145 efek dengan demo hidup**, catatan performa dan mobile, serta prompt siap salin untuk Claude Code. Termasuk 40 efek Motion Lab asli (20 teks, 20 gerak) yang murni CSS keyframes tanpa library animasi.

## Features

- Search and filters by category, performance (Ringan / Sedang / Berat) and mobile support (OK / Terbatas / Desktop only)
- One page per effect: live demo, replay button, how to build it, copyable prompt
- Demos grouped into lazy-loaded chunks, so the first load stays small
- Libraries: GSAP (+ Flip, Draggable, Inertia), Lenis, React Router; raw WebGL for the image-distortion and RGB-shift demos
- Heavier library effects (Lottie, Rive, GLTF, R3F particles, fluid cursor, cross-document view transitions) are lightweight simulations and are labelled as such on their page
- Respects `prefers-reduced-motion`; scroll demos are driven by scrolling inside their own box

## Data

`content/katalog-efek-web.md` is the single source of truth. `npm run data` (run automatically by `dev` and `build`) parses its tables into `src/data/effects.json` and indexes the demo registry into `src/demos/ids.json`. To add an effect: add a row to the markdown, add a component to a group file in `src/demos/`, and register it under the effect's id (the slug of its name). The script warns about demo ids that match no effect.

## Video

Some effects also have a rendered video (Video tab on the effect page, `/video` gallery, and a 30 s showreel on the home page). Videos are rendered from HTML with [HyperFrames](https://www.npmjs.com/package/hyperframes) and committed to `public/videos/`, so the Pages build does not render anything.

Requirements for rendering: Node 22.19+ and FFmpeg on `PATH`. Check with `npx hyperframes doctor`.

```
npm run video                      # lint, then render changed compositions and the showreel
npm run video -- --only fade,card-fan
npm run video -- --force           # ignore the cache in video/.render-cache.json
npm run video -- --draft           # quick low-quality render into video/.renders/ only
```

The script renders each stale composition to `video/.renders/`, encodes a 720p H.264 file and a JPG poster to `public/videos/`, and fails if a file is over budget (4 MB per effect, 6 MB for the showreel). `npm run data` then writes `src/data/videos.json`.

To add a video for an effect:

1. Create `video/compositions/<effect-id>.html`; the file name must be the effect id. Copy an existing composition as a start. The root needs `data-composition-id`, `data-duration`, `data-width="1920"` and `data-height="1080"`, and the paused GSAP timeline is registered in `window.__timelines` (use `ML.timeline(id)`).
2. Use the helpers in `video/shared/helpers.js` (`titleCard`, `endCard`, `driver`, `fakeCursor`, `click`, `fakeScroll`, `seeded`). Frames must not depend on real input, time or `Math.random`, and must look the same whatever order the timeline is seeked in; see `docs/DESIGN.md`.
3. Optionally set the poster frame with `<meta name="ml-poster" content="2.5">` (seconds).
4. Run `npm run video -- --only <effect-id>`, check the result, and commit the composition with `public/videos/<effect-id>.*`, `src/data/videos.json` and `video/.render-cache.json`.

To include it in the showreel, add a clip to `video/index.html`.

## Run

```
npm install
npm run dev
npm run build
```

## Deploy to GitHub Pages

Push to `main`. In the repository go to Settings, Pages, and set Source to "GitHub Actions". The workflow in `.github/workflows/pages.yml` builds and publishes `dist`. The Vite `base` is relative and the app uses a hash router, so any repository name works.
