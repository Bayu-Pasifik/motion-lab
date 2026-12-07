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

## Run

```
npm install
npm run dev
npm run build
```

## Deploy to GitHub Pages

Push to `main`. In the repository go to Settings, Pages, and set Source to "GitHub Actions". The workflow in `.github/workflows/pages.yml` builds and publishes `dist`. The Vite `base` is relative and the app uses a hash router, so any repository name works.
