import { useEffect, useRef, useState } from 'react';

const range = (n) => Array.from({ length: n }, (_, i) => i);

/* 1 */
const ZoomThrough = () => (
  <div className="m-zoom">
    {range(7).map((i) => (
      <b key={i} style={{ '--i': i }} />
    ))}
    <span>MASUK</span>
  </div>
);

/* 2 */
const PopIn = () => (
  <div className="m-pop">
    {['#7c3aed', '#22d3ee', '#f472b6', '#facc15', '#34d399'].map((c, i) => (
      <i key={c} style={{ '--i': i, background: c, borderRadius: i % 2 ? '50%' : '14px' }} />
    ))}
  </div>
);

/* 3 */
const LiquidTransition = () => (
  <div className="m-liquid">
    <div className="goo">
      {range(7).map((i) => (
        <i key={i} style={{ '--i': i, left: `${i * 15 - 4}%` }} />
      ))}
    </div>
    <span>Transisi cair</span>
  </div>
);

/* 4 */
function Counter({ to, label, suffix = '' }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    let t0;
    const loop = (t) => {
      t0 ??= t;
      const p = ((t - t0) % 4500) / 2500;
      const e = p >= 1 ? 1 : 1 - Math.pow(1 - p, 3);
      setV(to * e);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  const pct = Math.min(1, v / to);
  return (
    <div className="m-stat">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" />
        <circle cx="22" cy="22" r="18" className="arc" style={{ strokeDashoffset: 113 * (1 - pct) }} />
      </svg>
      <strong>{Math.round(v).toLocaleString('id-ID')}{suffix}</strong>
      <small>{label}</small>
    </div>
  );
}
const CountUps = () => (
  <div className="m-stats">
    <Counter to={98} suffix="%" label="Puas" />
    <Counter to={2450} label="Pengguna" />
    <Counter to={36} label="Negara" />
  </div>
);

/* 5 */
function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = r.width;
      h = r.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ps = range(46).map(() => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7,
    }));
    const mouse = { x: -999, y: -999 };
    const move = (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerleave', leave);
    let raf;
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 70) { p.vx += (dx / d) * 0.12; p.vy += (dy / d) * 0.12; }
        p.vx *= 0.99; p.vy *= 0.99;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const d = Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y);
          if (d < 60) {
            ctx.strokeStyle = `rgba(167,139,250,${1 - d / 60})`;
            ctx.beginPath();
            ctx.moveTo(ps[i].x, ps[i].y);
            ctx.lineTo(ps[j].x, ps[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = '#e9d5ff';
      for (const p of ps) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fill(); }
      raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <canvas ref={ref} className="m-canvas" aria-label="Partikel yang menghindari kursor" />;
}

/* 6 */
const MaskTransition = () => (
  <div className="m-mask">
    <div className="a"><span>Sebelum</span></div>
    <div className="b"><span>Sesudah</span></div>
  </div>
);

/* 7 */
const Kinetic = () => (
  <div className="m-kinetic">
    {['BERGERAK', 'BERIRAMA', 'BERTENAGA', 'BERTEKAD'].map((w, i) => (
      <span key={w} style={{ '--i': i }}>{w}</span>
    ))}
  </div>
);

/* 8 */
function shape(kind) {
  return range(12)
    .map((k) => {
      const a = (k * Math.PI) / 6 - Math.PI / 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      let r = 50;
      if (kind === 'star') r = k % 2 ? 22 : 50;
      if (kind === 'box') r = (50 / Math.max(Math.abs(c), Math.abs(s))) * 0.74;
      return `${(50 + r * c).toFixed(1)}% ${(50 + r * s).toFixed(1)}%`;
    })
    .join(',');
}
const ShapeMorph = () => (
  <div className="m-morph">
    <i style={{ '--p0': `polygon(${shape('circle')})`, '--p1': `polygon(${shape('star')})`, '--p2': `polygon(${shape('box')})` }} />
  </div>
);

/* 9 */
function Parallax() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    let hover = false;
    const set = (x, y) => { el.style.setProperty('--mx', x); el.style.setProperty('--my', y); };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const enter = () => { hover = true; };
    const leave = () => { hover = false; };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    let raf;
    const idle = (t) => {
      if (!hover) set(Math.sin(t / 1400), Math.cos(t / 1900) * 0.6);
      raf = requestAnimationFrame(idle);
    };
    raf = requestAnimationFrame(idle);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);
  return (
    <div className="m-parallax" ref={ref}>
      <div className="l l1" />
      <div className="l l2" />
      <div className="l l3" />
      <div className="l l4"><span>PARALLAX</span></div>
    </div>
  );
}

/* 10 */
const Glitch = () => (
  <div className="m-glitch">
    <div className="g" data-text="ERROR 404">ERROR 404</div>
    <div className="scan" />
  </div>
);

/* 11 */
function Burst() {
  const [k, setK] = useState(0);
  return (
    <button type="button" className="m-burst" key={k} onClick={() => setK(k + 1)} aria-label="Ledakkan lagi">
      {range(20).map((i) => (
        <i key={i} style={{ '--a': `${i * 18}deg`, '--c': i % 2 ? '#f472b6' : '#facc15' }} />
      ))}
      <b />
      <small>klik</small>
    </button>
  );
}

/* 12 */
const ShapeTransition = () => (
  <div className="m-grid">
    {range(40).map((i) => {
      const x = i % 8;
      const y = Math.floor(i / 8);
      return <i key={i} style={{ '--d': (x + y) * 0.09 }} />;
    })}
    <span>Adegan berikut</span>
  </div>
);

/* 13 */
const LINES = ['$ npm create vite@latest', '✔ Project name: motion-lab', '$ npm run dev', 'ready in 312 ms'];
function TerminalType() {
  const [pos, setPos] = useState(0);
  useEffect(() => {
    const total = LINES.join('\n').length;
    const id = setInterval(() => setPos((p) => (p > total + 22 ? 0 : p + 1)), 70);
    return () => clearInterval(id);
  }, []);
  return (
    <pre className="m-term">
      {LINES.join('\n').slice(0, pos)}
      <i className="caret" />
    </pre>
  );
}

/* 14 */
function MotionTrail() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    let target = null;
    const move = (e) => {
      const r = cv.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const leave = () => { target = null; };
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerleave', leave);
    const pos = { x: w / 2, y: h / 2 };
    let raf;
    const frame = (t) => {
      const goal = target ?? { x: w / 2 + Math.sin(t / 700) * w * 0.35, y: h / 2 + Math.sin(t / 430) * h * 0.32 };
      pos.x += (goal.x - pos.x) * 0.12;
      pos.y += (goal.y - pos.y) * 0.12;
      ctx.fillStyle = 'rgba(11,13,20,0.14)';
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 16);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.4, '#22d3ee');
      g.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 16, 0, 7);
      ctx.fill();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <canvas ref={ref} className="m-canvas" aria-label="Bola dengan jejak yang mengikuti kursor" />;
}

/* 15 */
const Flip = () => (
  <div className="m-flip">
    <div className="card">
      <div className="face front">DEPAN</div>
      <div className="face back">BELAKANG</div>
    </div>
  </div>
);

/* 16 */
const LiquidMotion = () => (
  <div className="m-blobs">
    <i className="b1" />
    <i className="b2" />
  </div>
);

/* 17 */
const LineDraw = () => (
  <svg className="m-draw" viewBox="0 0 300 120" aria-hidden="true">
    <path pathLength="1" d="M10 100 L70 40 L110 75 L160 15 L215 100" />
    <circle pathLength="1" cx="250" cy="35" r="22" />
    <path pathLength="1" d="M238 36 L247 46 L264 26" className="tick" />
  </svg>
);

/* 18 */
const Overshoot = () => (
  <div className="m-over">
    {['#7c3aed', '#22d3ee', '#f472b6'].map((c, i) => (
      <i key={c} style={{ '--i': i, background: c }} />
    ))}
  </div>
);

/* 19 */
const LightSweep = () => (
  <div className="m-sweep">
    <div className="card">
      <strong>Premium</strong>
      <span>Kilau melintas</span>
    </div>
  </div>
);

/* 20 */
const Impact = () => (
  <div className="m-impact">
    <div className="world">
      <i className="ball" />
      <i className="ring" />
      <i className="floor" />
    </div>
  </div>
);

export const motionEffects = [
  { name: 'Zoom Through', Comp: ZoomThrough },
  { name: 'Pop-in', Comp: PopIn },
  { name: 'Liquid Transition', Comp: LiquidTransition },
  { name: 'Count-up', Comp: CountUps },
  { name: 'Particles', Comp: Particles, hint: 'Gerakkan kursor' },
  { name: 'Mask Transition', Comp: MaskTransition },
  { name: 'Kinetic Typography', Comp: Kinetic },
  { name: 'Shape Morph', Comp: ShapeMorph },
  { name: 'Parallax', Comp: Parallax, hint: 'Gerakkan kursor' },
  { name: 'Glitch', Comp: Glitch },
  { name: 'Burst', Comp: Burst, hint: 'Klik untuk ledakan' },
  { name: 'Shape Transition', Comp: ShapeTransition },
  { name: 'Typewriter', Comp: TerminalType },
  { name: 'Motion Trail', Comp: MotionTrail, hint: 'Gerakkan kursor' },
  { name: 'Flip', Comp: Flip },
  { name: 'Liquid Motion', Comp: LiquidMotion },
  { name: 'Line Draw', Comp: LineDraw },
  { name: 'Overshoot', Comp: Overshoot },
  { name: 'Light Sweep', Comp: LightSweep },
  { name: 'Impact Shake', Comp: Impact },
];
