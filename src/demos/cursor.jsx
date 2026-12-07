import { useEffect, useRef, useState } from 'react';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { gsap, useGSAP, usePointer, useRaf, fitCanvas, Note, clamp } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

gsap.registerPlugin(Draggable, InertiaPlugin);

const Hint = ({ children = 'Gerakkan kursor di dalam kotak (di layar sentuh: seret jari)' }) => (
  <span className="hint-badge">{children}</span>
);

const CursorFollower = () => {
  const ref = useRef(null);
  const q = useRef({});
  useGSAP(
    () => {
      q.current.x = gsap.quickTo('.cf', 'x', { duration: 0.45, ease: 'power3.out' });
      q.current.y = gsap.quickTo('.cf', 'y', { duration: 0.45, ease: 'power3.out' });
    },
    { scope: ref },
  );
  const pr = usePointer(({ px, py }) => { q.current.x?.(px); q.current.y?.(py); });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone">
      <div className="cf" />
      <Hint />
    </div>
  );
};

const BlendCursor = () => {
  const ref = useRef(null);
  const q = useRef({});
  useGSAP(() => {
    q.current.x = gsap.quickTo('.bc', 'x', { duration: 0.3, ease: 'power3.out' });
    q.current.y = gsap.quickTo('.bc', 'y', { duration: 0.3, ease: 'power3.out' });
  }, { scope: ref });
  const pr = usePointer(({ px, py }) => { q.current.x?.(px); q.current.y?.(py); });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone" style={{ background: '#e8ff59' }}>
      <p className="big" style={{ color: '#0e0e10', position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', maxWidth: 'none' }}>DIFFERENCE</p>
      <div className="bc" />
      <Hint />
    </div>
  );
};

const Spotlight = () => {
  const pr = usePointer(({ px, py }) => {
    pr.current.style.setProperty('--x', `${px}px`);
    pr.current.style.setProperty('--y', `${py}px`);
  });
  return (
    <div ref={pr} className="demo layers zone spot" style={{ '--x': '50%', '--y': '50%' }}>
      <div className="layer base" style={{ color: '#3a3a44' }}>Gelap</div>
      <div className="layer reveal spot-top">Terang!</div>
      <Hint />
    </div>
  );
};

const MouseParallax = () => {
  const ref = useRef(null);
  const pr = usePointer(({ x, y }) => {
    gsap.to('.mp-1', { x: (x - 0.5) * -20, y: (y - 0.5) * -20, duration: 0.6 });
    gsap.to('.mp-2', { x: (x - 0.5) * -50, y: (y - 0.5) * -50, duration: 0.6 });
    gsap.to('.mp-3', { x: (x - 0.5) * -100, y: (y - 0.5) * -100, duration: 0.6 });
  });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone mp">
      <div className="mp-l mp-1" /><div className="mp-l mp-2" /><div className="mp-l mp-3" />
      <Hint />
    </div>
  );
};

const ImageTrail = () => {
  const ref = useRef(null);
  const st = useRef({ i: 0, lx: -999, ly: -999 });
  const pr = usePointer(({ px, py }) => {
    const s = st.current;
    if (Math.hypot(px - s.lx, py - s.ly) < 46) return;
    s.lx = px; s.ly = py;
    const el = ref.current.querySelectorAll('.tr-i')[s.i++ % 10];
    gsap.killTweensOf(el);
    gsap.fromTo(el, { x: px, y: py, scale: 0.4, opacity: 1, rotate: gsap.utils.random(-12, 12) }, { scale: 1, duration: 0.3, ease: 'power2.out' });
    gsap.to(el, { opacity: 0, scale: 0.7, duration: 0.6, delay: 0.5, ease: 'power2.in' });
  });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone">
      {Array.from({ length: 10 }, (_, i) => <div key={i} className="tr-i" style={{ '--h': i * 36 }} />)}
      <Hint />
    </div>
  );
};

const HoverPreview = () => {
  const ref = useRef(null);
  const q = useRef({});
  const [active, setActive] = useState(-1);
  useGSAP(() => {
    q.current.x = gsap.quickTo('.hp-pv', 'x', { duration: 0.4, ease: 'power3.out' });
    q.current.y = gsap.quickTo('.hp-pv', 'y', { duration: 0.4, ease: 'power3.out' });
  }, { scope: ref });
  const pr = usePointer(({ px, py }) => { q.current.x?.(px + 20); q.current.y?.(py - 60); });
  const items = ['Branding', 'Website', 'Aplikasi', 'Motion'];
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone hp">
      <ul>
        {items.map((t, i) => (
          <li key={t} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(-1)} tabIndex={0} onFocus={() => setActive(i)} onBlur={() => setActive(-1)}>
            {t}
          </li>
        ))}
      </ul>
      <div className="hp-pv" style={{ opacity: active >= 0 ? 1 : 0, '--h': Math.max(active, 0) * 80 }} />
      <Hint>Arahkan kursor ke daftar</Hint>
    </div>
  );
};

// Canvas dot field. mode: 'attract' (magnet grid) | 'repel' (dot grid)
function DotField({ mode }) {
  const cv = useRef(null);
  const mouse = useRef({ x: -999, y: -999 });
  const dots = useRef([]);
  const size = useRef({ w: 0, h: 0 });
  useEffect(() => {
    const { w, h } = fitCanvas(cv.current, 1.5);
    size.current = { w, h };
    const gap = mode === 'repel' ? 22 : 26;
    const arr = [];
    for (let y = gap / 2; y < h; y += gap)
      for (let x = gap / 2; x < w; x += gap) arr.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
    dots.current = arr;
  }, [mode]);
  const pr = usePointer(({ px, py }) => { mouse.current.x = px; mouse.current.y = py; }, { leave: () => { mouse.current.x = mouse.current.y = -999; } });
  useRaf(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext('2d');
    const { w, h } = size.current;
    g.clearRect(0, 0, w, h);
    const R = 110;
    for (const d of dots.current) {
      const dx = mouse.current.x - d.x;
      const dy = mouse.current.y - d.y;
      const dist = Math.hypot(dx, dy) || 1;
      let fx = (d.hx - d.x) * 0.08;
      let fy = (d.hy - d.y) * 0.08;
      if (dist < R && !prefersReducedMotion()) {
        const f = (1 - dist / R) * (mode === 'repel' ? -9 : 6);
        fx += (dx / dist) * f * 0.5;
        fy += (dy / dist) * f * 0.5;
      }
      d.vx = (d.vx + fx) * 0.82;
      d.vy = (d.vy + fy) * 0.82;
      d.x += d.vx;
      d.y += d.vy;
      const near = clamp(1 - Math.hypot(d.x - d.hx, d.y - d.hy) / 40, 0, 1);
      g.fillStyle = near < 1 ? '#e8ff59' : '#4a4a55';
      g.beginPath();
      g.arc(d.x, d.y, mode === 'repel' ? 2.2 : 2.6 + (1 - near) * 2, 0, 7);
      g.fill();
    }
  });
  return (
    <div ref={pr} className="demo zone">
      <canvas ref={cv} className="fill-canvas" aria-label={mode === 'repel' ? 'Grid titik menjauhi kursor' : 'Titik tertarik ke kursor'} />
      <Hint />
    </div>
  );
}
const MagnetGrid = () => <DotField mode="attract" />;
const DotRepel = () => <DotField mode="repel" />;

const Elastic = () => {
  const ref = useRef(null);
  const o = useRef({ y: 100 });
  const draw = () => {
    ref.current?.querySelector('path')?.setAttribute('d', `M20 100 Q200 ${o.current.y} 380 100`);
  };
  useEffect(draw, []);
  const pr = usePointer(({ py, h }) => {
    gsap.killTweensOf(o.current);
    o.current.y = clamp((py / h) * 200 * 1.9 - 90, 0, 200);
    draw();
  }, {
    leave: () => gsap.to(o.current, { y: 100, duration: prefersReducedMotion() ? 0 : 1.4, ease: 'elastic.out(1, 0.25)', onUpdate: draw }),
  });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone center">
      <svg viewBox="0 0 400 200" className="draw-svg" aria-label="Tali elastis">
        <path d="M20 100 Q200 100 380 100" fill="none" stroke="#e8ff59" strokeWidth="4" strokeLinecap="round" />
        <circle cx="20" cy="100" r="6" fill="#e8ff59" /><circle cx="380" cy="100" r="6" fill="#e8ff59" />
      </svg>
      <Hint>Gerakkan kursor ke atas / bawah, lalu lepaskan</Hint>
    </div>
  );
};

const BeforeAfter = () => {
  const [v, setV] = useState(50);
  return (
    <div className="demo ba" style={{ '--v': `${v}%` }}>
      <div className="layer base">SEBELUM</div>
      <div className="layer reveal ba-top">SESUDAH</div>
      <div className="ba-handle" />
      <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Geser perbandingan" />
    </div>
  );
};

const DraggableInertia = () => {
  const ref = useRef(null);
  useGSAP(
    () => {
      Draggable.create('.dg', { type: 'x,y', bounds: ref.current, inertia: !prefersReducedMotion(), edgeResistance: 0.8 });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="demo zone center">
      <div className="dg" tabIndex={0} aria-label="Kotak yang bisa diseret">seret &amp; lempar</div>
    </div>
  );
};

const LabelCursor = () => {
  const ref = useRef(null);
  const q = useRef({});
  const [label, setLabel] = useState('');
  useGSAP(() => {
    q.current.x = gsap.quickTo('.lc', 'x', { duration: 0.35, ease: 'power3.out' });
    q.current.y = gsap.quickTo('.lc', 'y', { duration: 0.35, ease: 'power3.out' });
  }, { scope: ref });
  const pr = usePointer(({ px, py }) => { q.current.x?.(px); q.current.y?.(py); }, { leave: () => setLabel('') });
  useGSAP(() => {
    gsap.to('.lc', { scale: label ? 1 : 0, duration: prefersReducedMotion() ? 0 : 0.3, ease: 'power3.out' });
  }, { scope: ref, dependencies: [label] });
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone lc-zone">
      <div className="lc-cards">
        <div className="lc-card" style={{ '--h': 20 }} onPointerEnter={() => setLabel('Lihat')}>Proyek</div>
        <div className="lc-card" style={{ '--h': 150 }} onPointerEnter={() => setLabel('Seret')}>Galeri</div>
        <div className="lc-card" style={{ '--h': 280 }} onPointerEnter={() => setLabel('Buka')}>Blog</div>
      </div>
      <div className="lc" style={{ transform: 'scale(0)' }}>{label}</div>
      <Hint>Arahkan ke tiap kartu</Hint>
    </div>
  );
};

const Aurora = () => {
  const pr = usePointer(({ px, py }) => {
    gsap.to(pr.current, { '--ax': `${px}px`, '--ay': `${py}px`, duration: 0.6, ease: 'power3.out' });
  });
  return (
    <div ref={pr} className="demo zone aurora" style={{ '--ax': '50%', '--ay': '50%' }}>
      <p className="big" style={{ position: 'relative', zIndex: 1 }}>Cahaya mengikuti</p>
      <Hint />
    </div>
  );
};

const FluidCursor = () => {
  const cv = useRef(null);
  const parts = useRef([]);
  const size = useRef({ w: 0, h: 0 });
  const last = useRef(null);
  useEffect(() => { size.current = fitCanvas(cv.current, 1.5); size.current = { w: size.current.w, h: size.current.h }; }, []);
  const pr = usePointer(({ px, py }) => {
    const l = last.current;
    if (l) {
      const vx = px - l.x;
      const vy = py - l.y;
      const n = Math.min(6, Math.ceil(Math.hypot(vx, vy) / 6));
      for (let i = 0; i < n; i++)
        parts.current.push({ x: px, y: py, vx: vx * 0.15 + (Math.random() - 0.5) * 2, vy: vy * 0.15 + (Math.random() - 0.5) * 2, life: 1, hue: (performance.now() / 8) % 360 });
    }
    last.current = { x: px, y: py };
  }, { leave: () => { last.current = null; } });
  useRaf(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext('2d');
    const { w, h } = size.current;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'rgba(14,14,16,0.12)';
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    parts.current = parts.current.filter((p) => p.life > 0.02);
    for (const p of parts.current) {
      p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.life *= 0.95;
      const r = 26 * p.life + 6;
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gr.addColorStop(0, `hsla(${p.hue} 100% 60% / ${0.35 * p.life})`);
      gr.addColorStop(1, 'hsla(0 0% 0% / 0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(p.x, p.y, r, 0, 7);
      g.fill();
    }
  });
  return (
    <div ref={pr} className="demo zone">
      <canvas ref={cv} className="fill-canvas" aria-label="Jejak cairan berwarna mengikuti kursor" />
      <Hint />
      <span className="note-abs">Simulasi 2D; versi asli memakai simulasi fluida WebGL.</span>
    </div>
  );
};

const Gyroscope = () => {
  const ref = useRef(null);
  const [mode, setMode] = useState('pointer');
  const move = (x, y) => {
    gsap.to('.gy-1', { x: x * -14, y: y * -14, duration: 0.4 });
    gsap.to('.gy-2', { x: x * -36, y: y * -36, duration: 0.4 });
    gsap.to('.gy-3', { x: x * -70, y: y * -70, duration: 0.4 });
  };
  const pr = usePointer(({ x, y }) => { if (mode === 'pointer') move((x - 0.5) * 2, (y - 0.5) * 2); });
  useEffect(() => {
    if (mode !== 'gyro') return;
    const h = (e) => move(clamp((e.gamma || 0) / 30, -1, 1), clamp(((e.beta || 0) - 45) / 30, -1, 1));
    window.addEventListener('deviceorientation', h);
    return () => window.removeEventListener('deviceorientation', h);
  }, [mode]);
  const enable = async () => {
    const D = window.DeviceOrientationEvent;
    try {
      if (D && typeof D.requestPermission === 'function') {
        const r = await D.requestPermission();
        if (r !== 'granted') return;
      }
      setMode('gyro');
    } catch { /* permission denied */ }
  };
  return (
    <div ref={(n) => { ref.current = n; pr.current = n; }} className="demo zone mp">
      <div className="mp-l gy-1 mp-1" /><div className="mp-l gy-2 mp-2" /><div className="mp-l gy-3 mp-3" />
      <button type="button" className="btn pos-b" onClick={enable}>{mode === 'gyro' ? 'Gyroscope aktif (miringkan ponsel)' : 'Aktifkan gyroscope'}</button>
      <Hint>{mode === 'gyro' ? 'Miringkan perangkat' : 'Di desktop: gerakkan kursor sebagai pengganti'}</Hint>
    </div>
  );
};

export default {
  'cursor-follower': CursorFollower,
  'cursor-blend-mode': BlendCursor,
  'spotlight-reveal': Spotlight,
  'mouse-parallax': MouseParallax,
  'image-trail': ImageTrail,
  'hover-preview-list': HoverPreview,
  'cursor-magnet-grid': MagnetGrid,
  'dot-grid-repel': DotRepel,
  'elastic-string': Elastic,
  'before-after-slider': BeforeAfter,
  'draggable-inertia': DraggableInertia,
  'custom-cursor-dengan-label': LabelCursor,
  'aurora-gradient-mengikuti-kursor': Aurora,
  'fluid-cursor': FluidCursor,
  'parallax-gyroscope': Gyroscope,
};
