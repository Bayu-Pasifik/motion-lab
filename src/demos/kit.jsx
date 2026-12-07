import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReducedMotion } from '../lib.js';

gsap.registerPlugin(useGSAP);
export { gsap, useGSAP };

// Run `build(el)` inside a scoped gsap context. With reduced motion the
// elements simply stay in their final (CSS) state.
export function useDemo(build, deps = []) {
  const scope = useRef(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      build(scope.current);
    },
    { scope, dependencies: deps },
  );
  return scope;
}

// Small caption under a demo, e.g. "Simulasi: ..."
export const Note = ({ children }) => <small className="note">{children}</small>;

// Scroll-scrubbed stage. The user scrolls inside the box; `build(el)` returns
// a timeline whose progress follows the scroll position (0..1).
// `data-lenis-prevent` keeps the page-level smooth scroll out of this box.
export function Scrubber({ screens = 4, build, children, hint = 'Gulir di dalam kotak ↓', className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const sc = ref.current;
    let tl;
    const ctx = gsap.context(() => {
      tl = build(sc);
      tl?.pause();
    }, sc);
    const on = () => {
      const max = sc.scrollHeight - sc.clientHeight;
      tl?.progress(max > 0 ? sc.scrollTop / max : 0);
    };
    sc.addEventListener('scroll', on, { passive: true });
    on();
    return () => {
      sc.removeEventListener('scroll', on);
      ctx.revert();
    };
  }, []);
  return (
    <div className="scroller-wrap">
      <div ref={ref} className="scroller" data-lenis-prevent>
        <div className="scroll-track" style={{ height: `${screens * 320}px` }}>
          <div className={`pin ${className}`}>{children}</div>
        </div>
      </div>
      <span className="hint-badge">{hint}</span>
    </div>
  );
}

// Pointer position inside `el` as 0..1 (and px) -> cb({x, y, px, py, w, h})
export function usePointer(cb, { leave } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const move = (e) => {
      const b = el.getBoundingClientRect();
      const px = e.clientX - b.left;
      const py = e.clientY - b.top;
      cb({ px, py, x: px / b.width, y: py / b.height, w: b.width, h: b.height, e });
    };
    const out = () => leave?.();
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', out);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', out);
    };
  }, []);
  return ref;
}

// requestAnimationFrame loop with automatic cleanup
export function useRaf(tick) {
  useEffect(() => {
    let id;
    let last = performance.now();
    const loop = (t) => {
      tick(t, (t - last) / 1000);
      last = t;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

// Fit a canvas to its CSS size at devicePixelRatio (capped) and return ctx
export function fitCanvas(canvas, maxDpr = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
