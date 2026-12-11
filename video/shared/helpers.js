/*
 * Motion Lab video helpers (window.ML).
 *
 * Every helper adds tweens to the paused root timeline at an absolute time, so the
 * whole video stays seekable: HyperFrames seeks the timeline frame by frame, and any
 * frame must look the same no matter which frame was rendered before it.
 *
 * Rules kept here on purpose:
 * - no Math.random (use ML.seeded), no Date.now, no setTimeout, no requestAnimationFrame;
 * - per-frame drawing goes through ML.driver, which runs after each render of the root
 *   timeline (not as a tween), so it sees final values whatever the seek direction.
 */
(function () {
  const $ = (sel, root = document) => (typeof sel === 'string' ? root.querySelector(sel) : sel);
  const $$ = (sel, root = document) => (typeof sel === 'string' ? [...root.querySelectorAll(sel)] : [].concat(sel));

  /** Paused root timeline registered under the composition id. */
  function timeline(id) {
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines[id] = tl;
    return tl;
  }

  /**
   * Title card: category and name slide up from a mask, then leave. Takes 0.8 s.
   * The scene stays hidden until the title is gone.
   */
  function titleCard(tl, at = 0) {
    const lines = $$('.title-card .mask > *');
    tl.fromTo('.scene', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, at + 0.65);
    tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'power4.out', stagger: 0.07 }, at);
    tl.to('.title-card', { opacity: 0, y: -40, duration: 0.25, ease: 'power2.in' }, at + 0.55);
    return at + 0.8;
  }

  /**
   * End card: the scene fades, "Motion/Lab" shows, then everything fades back to the
   * background so the last frame matches the first and the web loop looks seamless.
   */
  function endCard(tl, at, duration = 0.8) {
    tl.to('.scene', { opacity: 0, duration: 0.2, ease: 'power1.in' }, at);
    tl.fromTo('.end-card', { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, at + 0.1);
    tl.fromTo('.end-card .brand', { y: 30 }, { y: 0, duration: 0.35, ease: 'power3.out' }, at + 0.1);
    // Ends 0.1 s early so the last few frames are pure background.
    tl.to('.end-card', { opacity: 0, duration: 0.2, ease: 'power1.in' }, at + duration - 0.3);
    return at + duration;
  }

  /**
   * Calls draw(progress 0..1) after every seek or render of the root timeline, with progress
   * clamped to [at, at + duration] and computed from the timeline's own time.
   *
   * Why not a tween with onUpdate or a setter: when GSAP seeks backwards it renders a
   * timeline's children in reverse order, so a tween that reads other tweens' values
   * (cursor position, a counter, an opacity) would run before they update and read
   * stale values. Running after the whole render makes every frame independent of the
   * seek direction and history. One driver per element: they all run on every frame.
   */
  function driver(tl, draw, at, duration, ease = 'none') {
    const e = gsap.parseEase(ease);
    if (!tl._mlDrivers) {
      tl._mlDrivers = [];
      // HyperFrames seeks through totalTime() and renders children directly, GSAP
      // playback goes through render(): wrap all entry points and draw once, when the
      // outermost call returns.
      let depth = 0;
      const drawAll = () => {
        const t = tl.time();
        for (const d of tl._mlDrivers) d.draw(d.ease(Math.min(1, Math.max(0, (t - d.at) / d.duration))));
      };
      for (const name of ['render', 'totalTime', 'seek', 'progress', 'totalProgress', 'time']) {
        const original = tl[name];
        tl[name] = function (...args) {
          if (!args.length) return original.call(this); // getter
          depth++;
          try {
            return original.apply(this, args);
          } finally {
            if (--depth === 0) drawAll();
          }
        };
      }
    }
    tl._mlDrivers.push({ draw, at, duration, ease: e });
    draw(e(0));
    return at + duration;
  }

  /**
   * Moves a fake cursor through points [{ x, y, dur = 0.6, ease, hold = 0 }].
   * The cursor appears at the first point. Returns the time the path ends.
   */
  function fakeCursor(tl, el, points, at) {
    const cursor = $(el);
    const [first, ...rest] = points;
    gsap.set(cursor, { x: first.x, y: first.y }); // at build time: a set at t=0 is skipped by a first seek(0)
    tl.fromTo(cursor, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none', immediateRender: false }, at);
    let t = at + (first.hold || 0);
    for (const p of rest) {
      const dur = p.dur ?? 0.6;
      tl.to(cursor, { x: p.x, y: p.y, duration: dur, ease: p.ease || 'power2.inOut' }, t);
      t += dur + (p.hold || 0);
    }
    return t;
  }

  /** Current cursor position (px, relative to #root). */
  function cursorPos(el) {
    const c = $(el);
    return { x: Number(gsap.getProperty(c, 'x')), y: Number(gsap.getProperty(c, 'y')) };
  }

  /** Calls fn(x, y, progress) every frame while the cursor moves. Add it after fakeCursor. */
  function track(tl, el, fn, at, duration) {
    return driver(tl, (p) => { const { x, y } = cursorPos(el); fn(x, y, p); }, at, duration);
  }

  /** Click feedback: the cursor dips and an accent ring expands. */
  function click(tl, el, at) {
    const c = $(el);
    gsap.set(c, { '--ring': 0, '--ring-scale': 0.4 }); // same resting state before any seek
    tl.to(c, { scale: 0.85, duration: 0.08, ease: 'power1.out', transformOrigin: '0 0' }, at);
    tl.to(c, { scale: 1, duration: 0.18, ease: 'power2.out' }, at + 0.08);
    tl.fromTo(c, { '--ring': 1, '--ring-scale': 0.4 }, { '--ring': 0, '--ring-scale': 1.6, duration: 0.45, ease: 'power2.out', immediateRender: false }, at);
    return at + 0.45;
  }

  /**
   * Replaces scrolling with translateY on the content inside .browser-view.
   * onProgress(p, scrolledPx) runs every frame, for effects that react to scroll.
   */
  function fakeScroll(tl, content, distance, at, duration, { ease = 'power1.inOut', onProgress } = {}) {
    tl.fromTo($(content), { y: 0 }, { y: -distance, duration, ease, immediateRender: false }, at);
    if (onProgress) {
      const e = gsap.parseEase(ease);
      driver(tl, (p) => onProgress(e(p), e(p) * distance), at, duration);
    }
    return at + duration;
  }

  /** Deterministic PRNG (mulberry32). Same seed, same sequence, every render. */
  function seeded(seed = 1) {
    let a = seed >>> 0;
    return function rand() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Sizes a canvas for the 1920x1080 frame and returns its 2D context. */
  function canvas2d(el) {
    const c = $(el);
    c.width = c.clientWidth;
    c.height = c.clientHeight;
    return c.getContext('2d');
  }

  window.ML = { $, $$, timeline, titleCard, endCard, driver, fakeCursor, cursorPos, track, click, fakeScroll, seeded, canvas2d };
})();
