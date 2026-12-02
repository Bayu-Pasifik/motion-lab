# Motion Lab

Showcase of 20 text effects and 20 motion effects, built with React and Vite. No animation library: everything is CSS keyframes, small React hooks and two canvas demos.

Etalase 20 efek teks dan 20 efek gerak dengan React dan Vite, tanpa pustaka animasi.

**Text:** Typewriter, Fade Up, Blur In, Tracking Expand, Marker Highlight, Word Stagger, Number Count-up, Scramble Decode, RGB Glitch, Letter Flip, Sine Wave, Split Reveal, 3D Extrude, Liquid Fill, Decode Marker, Blur Bounce, Zoom Shake, Strike Rotate, Rise Squiggle, Outline Extrude.

**Motion:** Zoom Through, Pop-in, Liquid Transition, Count-up, Particles, Mask Transition, Kinetic Typography, Shape Morph, Parallax, Glitch, Burst, Shape Transition, Typewriter, Motion Trail, Flip, Liquid Motion, Line Draw, Overshoot, Light Sweep, Impact Shake.

Every card has a replay button. Text effects can use your own text. Particles, Parallax and Motion Trail react to the cursor; Burst reacts to clicks. With "reduce motion" enabled in the OS, animations are turned off.

## Run

```
npm install
npm run dev
npm run build
```

## Deploy to GitHub Pages

Push to `main`. In the repository go to Settings, Pages, and set Source to "GitHub Actions". The workflow in `.github/workflows/pages.yml` builds and publishes `dist`. The Vite `base` is relative, so any repository name works.
