import { useEffect, useRef, useState } from 'react';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { gsap, useGSAP, useDemo, useRaf, fitCanvas, Note, clamp } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

gsap.registerPlugin(Flip, Draggable, InertiaPlugin);
const dur = (s) => (prefersReducedMotion() ? 0 : s);

const Gooey = () => {
  const ref = useRef(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray('.blob').forEach((b, i) => {
        gsap.to(b, {
          x: () => gsap.utils.random(-110, 110),
          y: () => gsap.utils.random(-70, 70),
          duration: () => gsap.utils.random(1.4, 2.6),
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          repeatRefresh: true,
          delay: i * 0.1,
        });
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="demo center">
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="goo-fx">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </defs>
      </svg>
      <div className="gooey">
        {[56, 44, 66, 38, 50].map((s, i) => <i key={i} className="blob" style={{ width: s, height: s }} />)}
      </div>
    </div>
  );
};

const LiquidFill = () => {
  const ref = useRef(null);
  const level = useRef({ v: 0.25 });
  useRaf((t) => {
    const p = ref.current?.querySelector('.wave');
    if (!p) return;
    const L = level.current.v;
    const y0 = 200 - L * 200;
    const k = t / 600;
    let d = `M0 ${y0}`;
    for (let x = 0; x <= 200; x += 5) d += ` L${x} ${(y0 + Math.sin(x / 22 + k) * 5 + Math.sin(x / 11 - k * 1.3) * 2.5).toFixed(1)}`;
    p.setAttribute('d', `${d} L200 200 L0 200 Z`);
  });
  useGSAP(() => {
    if (prefersReducedMotion()) { level.current.v = 0.8; return; }
    gsap.to(level.current, { v: 0.85, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }, { scope: ref });
  return (
    <div ref={ref} className="demo center">
      <svg viewBox="0 0 200 200" width="220" height="220" aria-label="Lingkaran terisi cairan bergelombang">
        <defs><clipPath id="lf-c"><circle cx="100" cy="100" r="92" /></clipPath></defs>
        <circle cx="100" cy="100" r="92" fill="#15151c" stroke="#2a2a30" strokeWidth="2" />
        <g clipPath="url(#lf-c)"><path className="wave" fill="#59ffd1" /></g>
      </svg>
    </div>
  );
};

const SvgDistort = () => {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useGSAP(
    () => {
      const turb = ref.current.querySelector('feTurbulence');
      const disp = ref.current.querySelector('feDisplacementMap');
      const o = { f: 0.012 };
      gsap.to(disp, { attr: { scale: on ? 40 : 0 }, duration: dur(0.6) });
      if (on && !prefersReducedMotion())
        gsap.to(o, { f: 0.03, duration: 2.5, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: () => turb.setAttribute('baseFrequency', `${o.f} ${o.f * 1.6}`) });
    },
    { scope: ref, dependencies: [on] },
  );
  return (
    <div ref={ref} className="demo center">
      <svg width="0" height="0" aria-hidden="true">
        <filter id="dist" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <h3 className="big" style={{ filter: 'url(#dist)' }}>RIAK AIR</h3>
      <button type="button" className="btn" aria-pressed={on} onClick={() => setOn(!on)}>{on ? 'Matikan distorsi' : 'Aktifkan distorsi'}</button>
    </div>
  );
};

const ParticleBurst = () => {
  const cv = useRef(null);
  const parts = useRef([]);
  const size = useRef({ w: 0, h: 0 });
  const burst = (x, y) => {
    const n = prefersReducedMotion() ? 0 : 48;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 2 + Math.random() * 6;
      parts.current.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, c: `hsl(${Math.random() * 360} 90% 60%)`, r: 2 + Math.random() * 3 });
    }
  };
  useEffect(() => {
    const { w, h } = fitCanvas(cv.current, 1.5);
    size.current = { w, h };
    burst(w / 2, h / 2);
  }, []);
  useRaf(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext('2d');
    const { w, h } = size.current;
    g.clearRect(0, 0, w, h);
    parts.current = parts.current.filter((p) => p.life > 0.02);
    for (const p of parts.current) {
      p.vy += 0.18; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.life *= 0.975;
      g.globalAlpha = p.life;
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  return (
    <div className="demo zone" onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); burst(e.clientX - b.left, e.clientY - b.top); }}>
      <canvas ref={cv} className="fill-canvas" aria-label="Ledakan partikel saat diklik" />
      <span className="hint-badge">Klik / ketuk di mana saja</span>
    </div>
  );
};

const Ripple = () => {
  const ref = useRef(null);
  const { contextSafe } = useGSAP({ scope: ref });
  const add = contextSafe((e) => {
    const b = e.currentTarget.getBoundingClientRect();
    const r = document.createElement('i');
    r.className = 'rip';
    r.style.left = `${e.clientX - b.left}px`;
    r.style.top = `${e.clientY - b.top}px`;
    e.currentTarget.appendChild(r);
    gsap.fromTo(r, { scale: 0, opacity: 0.6 }, { scale: 14, opacity: 0, duration: dur(0.9), ease: 'power2.out', onComplete: () => r.remove() });
  });
  return (
    <div ref={ref} className="demo center">
      <button type="button" className="rip-btn" onPointerDown={add}>Klik aku</button>
    </div>
  );
};

const Spring = () => {
  const ref = useRef(null);
  const right = useRef(false);
  const { contextSafe } = useGSAP({ scope: ref });
  const go = contextSafe(() => {
    right.current = !right.current;
    gsap.to('.sp', { x: right.current ? 170 : -170, duration: dur(1.6), ease: 'elastic.out(1, 0.35)' });
    gsap.fromTo('.sp', { scaleX: 1.4, scaleY: 0.7 }, { scaleX: 1, scaleY: 1, duration: dur(1.2), ease: 'elastic.out(1.2, 0.3)' });
  });
  return (
    <div ref={ref} className="demo center">
      <div className="box sp" style={{ transform: 'translateX(-170px)' }} />
      <button type="button" className="btn" onClick={go}>Lempar</button>
    </div>
  );
};

const CardFan = () => {
  const ref = useRef(null);
  const [open, setOpen] = useState(true);
  useGSAP(
    () => {
      gsap.to('.fan-c', {
        rotate: (i) => (open ? (i - 2) * 14 : (i - 2) * 3),
        x: (i) => (open ? (i - 2) * 34 : (i - 2) * 6),
        duration: dur(0.7),
        ease: 'back.out(1.4)',
      });
    },
    { scope: ref, dependencies: [open] },
  );
  return (
    <div ref={ref} className="demo center fan-wrap">
      <div className="fan">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="fan-c" style={{ '--h': i * 55 }}>{['A', '♠', '♥', '♦', '♣'][i]}</div>)}
      </div>
      <button type="button" className="btn" onClick={() => setOpen(!open)}>{open ? 'Tutup kipas' : 'Buka kipas'}</button>
    </div>
  );
};

const RingCarousel = () => {
  const ref = useRef(null);
  const idx = useRef(0);
  const { contextSafe } = useGSAP({ scope: ref });
  const turn = contextSafe((d) => {
    idx.current += d;
    gsap.to('.ring', { rotateY: -idx.current * 45, duration: dur(0.9), ease: 'power3.inOut' });
  });
  return (
    <div ref={ref} className="demo center">
      <div className="ring-scene">
        <div className="ring">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="ring-i" style={{ transform: `rotateY(${i * 45}deg) translateZ(230px)`, '--h': i * 45 }}>{i + 1}</div>
          ))}
        </div>
      </div>
      <div className="row"><button type="button" className="btn ghost" onClick={() => turn(-1)}>← Sebelumnya</button><button type="button" className="btn" onClick={() => turn(1)}>Berikutnya →</button></div>
    </div>
  );
};

const Coverflow = () => {
  const ref = useRef(null);
  const [cur, setCur] = useState(2);
  useGSAP(
    () => {
      gsap.to('.cf-i', {
        x: (i) => (i - cur) * 95,
        scale: (i) => (i === cur ? 1.15 : 0.8),
        rotateY: (i) => clamp((cur - i) * 35, -55, 55),
        opacity: (i) => 1 - Math.min(Math.abs(i - cur) * 0.28, 0.7),
        zIndex: (i) => 10 - Math.abs(i - cur),
        duration: dur(0.6),
        ease: 'power3.out',
      });
    },
    { scope: ref, dependencies: [cur] },
  );
  return (
    <div ref={ref} className="demo center">
      <div className="cf-stage">
        {Array.from({ length: 6 }, (_, i) => (
          <button key={i} type="button" className="cf-i" style={{ '--h': i * 60 }} onClick={() => setCur(i)} aria-label={`Item ${i + 1}`}>{i + 1}</button>
        ))}
      </div>
      <div className="row"><button type="button" className="btn ghost" onClick={() => setCur((c) => Math.max(0, c - 1))}>←</button><button type="button" className="btn" onClick={() => setCur((c) => Math.min(5, c + 1))}>→</button></div>
    </div>
  );
};

const Panels = () => {
  const [on, setOn] = useState(1);
  return (
    <div className="demo panels">
      {['Satu', 'Dua', 'Tiga', 'Empat'].map((t, i) => (
        <button key={t} type="button" className={`pn${on === i ? ' on' : ''}`} style={{ '--h': i * 70 }} onClick={() => setOn(i)} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)}>
          <b>{t}</b><span>Panel melebar saat dipilih</span>
        </button>
      ))}
    </div>
  );
};

const H = 54;
const DragReorder = () => {
  const ref = useRef(null);
  const items = ['Rencana', 'Desain', 'Bangun', 'Uji', 'Rilis'];
  useEffect(() => {
    const root = ref.current;
    const els = [...root.querySelectorAll('.dr-i')];
    const slot = els.map((_, i) => i);
    els.forEach((el, i) => gsap.set(el, { y: i * H }));
    const drags = els.map((el, i) =>
      Draggable.create(el, {
        type: 'y',
        bounds: { minY: 0, maxY: (els.length - 1) * H },
        onPress() { gsap.to(el, { scale: 1.03, zIndex: 5, boxShadow: '0 10px 30px rgba(0,0,0,.5)', duration: 0.2 }); },
        onDrag() {
          const target = clamp(Math.round(this.y / H), 0, els.length - 1);
          if (target !== slot[i]) {
            const from = slot[i];
            els.forEach((o, j) => {
              if (j === i) return;
              if (from < target && slot[j] > from && slot[j] <= target) slot[j] -= 1;
              else if (from > target && slot[j] < from && slot[j] >= target) slot[j] += 1;
              else return;
              gsap.to(o, { y: slot[j] * H, duration: dur(0.25) });
            });
            slot[i] = target;
          }
        },
        onRelease() { gsap.to(el, { y: slot[i] * H, scale: 1, zIndex: 1, boxShadow: 'none', duration: dur(0.25) }); },
      })[0],
    );
    return () => drags.forEach((d) => d.kill());
  }, []);
  return (
    <div ref={ref} className="demo center">
      <div className="dr" style={{ height: items.length * H }}>
        {items.map((t) => <div key={t} className="dr-i" style={{ height: H - 6 }}><span>⋮⋮</span>{t}</div>)}
      </div>
      <Note>Seret baris untuk mengurutkan ulang.</Note>
    </div>
  );
};

const Shuffle = () => {
  const ref = useRef(null);
  const [f, setF] = useState('semua');
  const { contextSafe } = useGSAP({ scope: ref });
  const items = [
    ['a', 'web'], ['b', 'app'], ['c', 'web'], ['d', 'brand'], ['e', 'app'], ['f', 'web'], ['g', 'brand'], ['h', 'app'],
  ];
  const apply = contextSafe((next) => {
    const state = Flip.getState('.sh-c');
    setF(next);
    requestAnimationFrame(() => {
      Flip.from(state, {
        duration: dur(0.6), ease: 'power2.inOut', absolute: true, stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: dur(0.4) }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0, duration: dur(0.4) }),
      });
    });
  });
  return (
    <div ref={ref} className="demo center">
      <div className="row">
        {['semua', 'web', 'app', 'brand'].map((k) => (
          <button key={k} type="button" className={`chip${f === k ? ' on' : ''}`} onClick={() => apply(k)}>{k}</button>
        ))}
      </div>
      <div className="sh-grid">
        {items.map(([id, cat], i) => (
          <div key={id} data-flip-id={id} className={`sh-c${f !== 'semua' && cat !== f ? ' gone' : ''}`} style={{ '--h': i * 45 }}>{cat}</div>
        ))}
      </div>
    </div>
  );
};

const SwipeCards = () => {
  const ref = useRef(null);
  const [n, setN] = useState(4);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const root = ref.current;
    const top = root.querySelector('.sw-c.top');
    if (!top) return;
    const d = Draggable.create(top, {
      type: 'x,y',
      inertia: false,
      onDrag() { gsap.set(top, { rotate: this.x * 0.06 }); },
      onDragEnd() {
        if (Math.abs(this.x) > 90) {
          gsap.to(top, { x: Math.sign(this.x) * 420, rotate: Math.sign(this.x) * 30, opacity: 0, duration: dur(0.35), onComplete: () => setN((c) => c - 1) });
        } else {
          gsap.to(top, { x: 0, y: 0, rotate: 0, duration: dur(0.6), ease: 'elastic.out(1, 0.5)' });
        }
      },
    })[0];
    return () => d.kill();
  }, [n, round]);
  return (
    <div ref={ref} className="demo center">
      <div className="sw">
        {Array.from({ length: n }, (_, i) => n - 1 - i).map((i) => (
          <div key={`${round}-${i}`} className={`sw-c${i === n - 1 ? ' top' : ''}`} style={{ '--h': i * 70, transform: i === n - 1 ? undefined : `translateY(${(n - 1 - i) * 10}px) scale(${1 - (n - 1 - i) * 0.04})` }}>Kartu {i + 1}</div>
        ))}
        {n === 0 && <p className="note">Habis.</p>}
      </div>
      <button type="button" className="btn ghost" onClick={() => { setN(4); setRound((r) => r + 1); }}>Ulang</button>
      <Note>Seret kartu ke kiri / kanan melewati ambang untuk membuangnya.</Note>
    </div>
  );
};

const InfiniteDrag = () => {
  const ref = useRef(null);
  useGSAP(
    () => {
      const track = ref.current.querySelector('.idc-track');
      const half = track.scrollWidth / 2;
      const wrap = gsap.utils.wrap(-half, 0);
      const set = (x) => gsap.set(track, { x: wrap(x) });
      const proxy = document.createElement('div');
      let drifting = !prefersReducedMotion();
      const o = { x: 0 };
      const tick = () => { if (drifting) { o.x -= 0.6; set(o.x); } };
      gsap.ticker.add(tick);
      const d = Draggable.create(proxy, {
        trigger: ref.current, type: 'x', inertia: true,
        onPress() { drifting = false; this.x = o.x; gsap.killTweensOf(proxy); },
        onDrag() { o.x = this.x; set(o.x); },
        onThrowUpdate() { o.x = this.x; set(o.x); },
        onRelease() { /* drift resumes after throw */ },
        onThrowComplete() { drifting = !prefersReducedMotion(); },
      })[0];
      return () => { gsap.ticker.remove(tick); d.kill(); };
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="demo idc">
      <div className="idc-track">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className="idc-i" style={{ '--h': (i % 6) * 55 }}>{(i % 6) + 1}</div>)}
      </div>
      <span className="hint-badge">Seret ke kiri / kanan, lepas untuk meluncur</span>
    </div>
  );
};

export default {
  'gooey-metaball': Gooey,
  'liquid-fill-wave': LiquidFill,
  'distorsi-svg': SvgDistort,
  'particle-burst': ParticleBurst,
  'ripple-klik': Ripple,
  'spring-physics': Spring,
  'card-fan': CardFan,
  'carousel-cincin-3d': RingCarousel,
  'carousel-fokus-tengah': Coverflow,
  'expanding-panels': Panels,
  'drag-to-reorder': DragReorder,
  'shuffle-layout-filter-grid': Shuffle,
  'swipe-kartu': SwipeCards,
  'infinite-drag-carousel': InfiniteDrag,
};
