import { useRef, useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { Flip } from 'gsap/Flip';
import { gsap, useGSAP, useDemo, Note, fitCanvas } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

gsap.registerPlugin(Flip);

const dur = (s) => (prefersReducedMotion() ? 0 : s);

// ---- simple "box enters" variants -------------------------------------
const boxDemo = (from, wrapStyle) => () => {
  const ref = useDemo(() => gsap.from('.box', from));
  return (
    <div ref={ref} className="demo center" style={wrapStyle}>
      <div className="box" />
    </div>
  );
};

const Blur = boxDemo({ filter: 'blur(28px)', opacity: 0, duration: 1.3, ease: 'power2.out' });
const RotateScale = boxDemo({ rotate: -200, scale: 0, opacity: 0, duration: 1.1, ease: 'back.out(1.4)' });
const SkewSlide = boxDemo({ x: -240, skewX: -35, opacity: 0, duration: 1, ease: 'power3.out' });
const Flip3d = boxDemo(
  { rotateY: -100, opacity: 0, transformPerspective: 700, duration: 1.1, ease: 'power3.out' },
  { perspective: 800 },
);

const BgColor = () => {
  const ref = useDemo((el) => {
    gsap
      .timeline({ repeat: -1 })
      .to(el, { backgroundColor: '#1d3a5f', duration: 1.2 })
      .to(el, { backgroundColor: '#5f1d4a', duration: 1.2 })
      .to(el, { backgroundColor: '#1d5f3a', duration: 1.2 })
      .to(el, { backgroundColor: '#17171a', duration: 1.2 });
  });
  return (
    <div ref={ref} className="demo center" style={{ backgroundColor: '#17171a' }}>
      <p className="big">Warna berganti halus</p>
    </div>
  );
};

// ---- two layer reveals ---------------------------------------------------
const MaskGradient = () => {
  const ref = useDemo(() =>
    gsap.fromTo('.softwipe', { '--p': 0 }, { '--p': 100, duration: 1.6, ease: 'power2.inOut' }),
  );
  return (
    <div ref={ref} className="demo layers">
      <div className="layer base">A</div>
      <div className="layer reveal softwipe">B</div>
    </div>
  );
};

const Crossfade = () => {
  const ref = useDemo(() => {
    gsap
      .timeline()
      .fromTo('.a', { opacity: 1 }, { opacity: 0, duration: 1.4, ease: 'none' }, 0)
      .fromTo('.b', { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'none' }, 0);
  });
  return (
    <div ref={ref} className="demo layers" style={{ background: '#111' }}>
      <div className="layer a" style={{ background: '#ff5a36', color: '#000' }}>A</div>
      <div className="layer b" style={{ background: '#2a6bff', mixBlendMode: 'screen' }}>B</div>
    </div>
  );
};

const N = 48;
const star = (t) =>
  Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? 70 + 40 * t : 70 - 20 * t;
    return `${i ? 'L' : 'M'}${(100 + Math.cos(a) * rr).toFixed(1)} ${(100 + Math.sin(a) * rr).toFixed(1)}`;
  }).join('') + 'Z';

const MorphPath = () => {
  const ref = useRef(null);
  useGSAP(
    () => {
      const path = ref.current.querySelector('path');
      path.setAttribute('d', star(0));
      if (prefersReducedMotion()) return;
      const o = { t: 0 };
      gsap.to(o, {
        t: 1,
        duration: 1.6,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1,
        onUpdate: () => path.setAttribute('d', star(o.t)),
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="demo center">
      <svg viewBox="0 0 200 200" width="240" height="240" aria-label="Bentuk berubah dari lingkaran ke bintang">
        <path fill="#e8ff59" />
      </svg>
      <Note>Interpolasi titik path secara manual; GSAP MorphSVG mengotomatiskannya.</Note>
    </div>
  );
};

const Mosaic = () => {
  const ref = useDemo(() => {
    gsap.fromTo(
      '.tile',
      { scale: 0 },
      { scale: 1.02, duration: 0.5, ease: 'power2.out', stagger: { each: 0.03, grid: [6, 10], from: 'center' } },
    );
  });
  return (
    <div ref={ref} className="demo layers">
      <div className="layer base">A</div>
      <div className="mosaic">
        {Array.from({ length: 60 }, (_, i) => <i key={i} className="tile" />)}
      </div>
    </div>
  );
};

const Slices = () => {
  const ref = useDemo(() => {
    gsap.from('.slice', { yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.07 });
  });
  return (
    <div ref={ref} className="demo slices">
      {Array.from({ length: 8 }, (_, i) => <span key={i} className="slice" style={{ '--i': i }} />)}
    </div>
  );
};

const Dissolve = () => {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current;
    const { ctx, w, h } = fitCanvas(c, 1);
    const cell = 12;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const thr = Array.from({ length: cols * rows }, () => Math.random());
    const scene = (g, a) => {
      const grad = g.createLinearGradient(0, 0, w, h);
      if (a) {
        grad.addColorStop(0, '#1f2a44');
        grad.addColorStop(1, '#0e0e10');
      } else {
        grad.addColorStop(0, '#e8ff59');
        grad.addColorStop(1, '#59ffd1');
      }
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      g.fillStyle = a ? '#fff' : '#000';
      g.font = '800 96px system-ui';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(a ? 'A' : 'B', w / 2, h / 2);
    };
    // off-screen copy of scene B to sample tiles from
    const off = document.createElement('canvas');
    off.width = c.width;
    off.height = c.height;
    const og = off.getContext('2d');
    og.setTransform(c.width / w, 0, 0, c.height / h, 0, 0);
    scene(og, false);
    const o = { p: prefersReducedMotion() ? 1 : 0 };
    const draw = () => {
      scene(ctx, true);
      const sx = c.width / w;
      const sy = c.height / h;
      for (let r = 0; r < rows; r++)
        for (let q = 0; q < cols; q++)
          if (thr[r * cols + q] < o.p)
            ctx.drawImage(off, q * cell * sx, r * cell * sy, cell * sx, cell * sy, q * cell, r * cell, cell, cell);
    };
    draw();
    const tw = prefersReducedMotion()
      ? null
      : gsap.to(o, { p: 1, duration: 2, ease: 'none', onUpdate: draw });
    return () => tw?.kill();
  }, []);
  return (
    <div className="demo">
      <canvas ref={cv} className="fill-canvas" aria-label="Dissolve noise dari A ke B" />
    </div>
  );
};

const SplitDoors = () => {
  const ref = useDemo(() => {
    gsap
      .timeline({ delay: 0.4 })
      .to('.door.l', { xPercent: -100, duration: 1, ease: 'power4.inOut' }, 0)
      .to('.door.r', { xPercent: 100, duration: 1, ease: 'power4.inOut' }, 0);
  });
  return (
    <div ref={ref} className="demo layers">
      <div className="layer reveal">Terbuka</div>
      <div className="door l" />
      <div className="door r" />
    </div>
  );
};

const ScaleDown = () => {
  const ref = useDemo(() => {
    gsap
      .timeline({ delay: 0.3 })
      .to('.card-s', { scale: 0.72, borderRadius: 40, duration: 1, ease: 'power3.inOut' })
      .from('.under', { opacity: 0, y: 30, duration: 0.6 }, '-=0.3');
  });
  return (
    <div ref={ref} className="demo layers" style={{ background: '#0b0b0e' }}>
      <div className="under">Halaman berikutnya</div>
      <div className="layer card-s base" style={{ overflow: 'hidden' }}>A</div>
    </div>
  );
};

const Peel = () => {
  const ref = useRef(null);
  useGSAP(
    () => {
      const page = ref.current.querySelector('.page');
      const fold = ref.current.querySelector('.fold');
      const set = (s) => {
        page.style.clipPath = `polygon(0 0,100% 0,100% calc(100% - ${s}px),calc(100% - ${s}px) 100%,0 100%)`;
        fold.style.width = fold.style.height = `${s}px`;
      };
      set(prefersReducedMotion() ? 140 : 0);
      if (prefersReducedMotion()) return;
      const o = { s: 0 };
      gsap.to(o, { s: 220, duration: 1.6, ease: 'power2.inOut', yoyo: true, repeat: -1, repeatDelay: 0.4, onUpdate: () => set(o.s) });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="demo layers">
      <div className="layer reveal">Halaman 2</div>
      <div className="layer base page">Halaman 1</div>
      <div className="fold" />
    </div>
  );
};

const SharedElement = () => {
  const ref = useRef(null);
  const [open, setOpen] = useState(null);
  const { contextSafe } = useGSAP({ scope: ref });
  const toggle = contextSafe((id) => {
    const state = Flip.getState('.thumb');
    setOpen((cur) => (cur === id ? null : id));
    requestAnimationFrame(() => {
      Flip.from(state, { duration: dur(0.6), ease: 'power3.inOut', absolute: true, nested: true });
    });
  });
  const colors = ['#e8ff59', '#59ffd1', '#ff7ab8'];
  return (
    <div ref={ref} className="demo shared">
      <div className={`thumbs${open !== null ? ' has-open' : ''}`}>
        {colors.map((c, i) => (
          <button
            key={i}
            type="button"
            data-flip-id={`t${i}`}
            className={`thumb${open === i ? ' open' : ''}`}
            style={{ background: c }}
            onClick={() => toggle(i)}
            aria-label={`Kartu ${i + 1}${open === i ? ' (tutup)' : ''}`}
          >
            {open === i ? 'Klik untuk menutup' : i + 1}
          </button>
        ))}
      </div>
      <Note>Klik kartu: elemen yang sama berpindah dan berubah ukuran (Flip).</Note>
    </div>
  );
};

const ViewTransition = () => {
  const [big, setBig] = useState(false);
  const supported = typeof document !== 'undefined' && 'startViewTransition' in document;
  const toggle = () => {
    const apply = () => flushSync(() => setBig((b) => !b));
    if (supported && !prefersReducedMotion()) document.startViewTransition(apply);
    else apply();
  };
  return (
    <div className="demo center">
      <div className="vt-box" style={{ viewTransitionName: 'vt-box', width: big ? 240 : 100, height: big ? 160 : 100, borderRadius: big ? 28 : 12 }} />
      <button type="button" className="btn" onClick={toggle}>Ubah dengan startViewTransition</button>
      <Note>{supported ? 'Browser kamu mendukung View Transitions API.' : 'Browser ini belum mendukung View Transitions API; perubahan dilakukan tanpa animasi (cadangan).'}</Note>
    </div>
  );
};

const PageCurtain = () => {
  const ref = useRef(null);
  const [page, setPage] = useState(0);
  const busy = useRef(false);
  const { contextSafe } = useGSAP({ scope: ref });
  const go = contextSafe(() => {
    if (busy.current) return;
    busy.current = true;
    gsap
      .timeline({ onComplete: () => (busy.current = false) })
      .fromTo('.panel', { yPercent: 100 }, { yPercent: 0, duration: dur(0.6), ease: 'power4.inOut' })
      .add(() => setPage((p) => (p + 1) % 3))
      .to('.panel', { yPercent: -100, duration: dur(0.6), ease: 'power4.inOut' }, '+=0.1');
  });
  const names = ['Beranda', 'Tentang', 'Kontak'];
  return (
    <div ref={ref} className="demo curtain">
      <h3 className="curtain-title">{names[page]}</h3>
      <button type="button" className="btn pos-b" onClick={go}>Pindah halaman</button>
      <div className="panel" style={{ transform: 'translateY(100%)' }} />
    </div>
  );
};

const RouteTransition = () => {
  const ref = useRef(null);
  const [page, setPage] = useState(0);
  const first = useRef(true);
  const { contextSafe } = useGSAP({ scope: ref });
  const go = contextSafe((i) => {
    if (i === page) return;
    gsap.to('.rt-page', {
      opacity: 0, x: -40, duration: dur(0.25), ease: 'power2.in',
      onComplete: () => setPage(i),
    });
  });
  useGSAP(
    () => {
      if (first.current) { first.current = false; return; }
      gsap.fromTo('.rt-page', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: dur(0.35), ease: 'power2.out' });
    },
    { scope: ref, dependencies: [page] },
  );
  const names = ['Beranda', 'Proyek', 'Kontak'];
  return (
    <div ref={ref} className="demo center">
      <nav className="tabs" aria-label="Rute contoh">
        {names.map((n, i) => (
          <button key={n} type="button" className={`chip${page === i ? ' on' : ''}`} onClick={() => go(i)}>{n}</button>
        ))}
      </nav>
      <div className="rt-page"><h3>{names[page]}</h3><p>Keluar dulu, baru masuk (mode "wait").</p></div>
      <Note>Simulasi AnimatePresence mode="wait" dengan GSAP.</Note>
    </div>
  );
};

const GlassBlur = () => {
  const ref = useDemo(() => {
    gsap
      .timeline({ repeat: -1, repeatDelay: 0.6 })
      .fromTo('.glass', { '--b': 0, opacity: 0 }, { '--b': 18, opacity: 1, duration: 1.2, ease: 'power2.inOut' })
      .to('.glass', { '--b': 0, opacity: 0, duration: 1.2, ease: 'power2.inOut' }, '+=1');
  });
  return (
    <div ref={ref} className="demo layers colorful">
      <div className="orb o1" /><div className="orb o2" /><div className="orb o3" />
      <div className="glass"><h3>Kaca buram</h3></div>
    </div>
  );
};

const CrossDocument = () => {
  const ref = useRef(null);
  const [page, setPage] = useState('a');
  const { contextSafe } = useGSAP({ scope: ref });
  const go = contextSafe(() => {
    const next = page === 'a' ? 'b' : 'a';
    gsap.fromTo('.mpa-old', { opacity: 1, x: 0 }, { opacity: 0, x: -30, duration: dur(0.35) });
    setPage(next);
    gsap.fromTo('.mpa-new', { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: dur(0.35), delay: 0.05 });
  });
  return (
    <div ref={ref} className="demo center">
      <div className="browser">
        <div className="bar"><i /><i /><i /><span>/{page === 'a' ? 'index.html' : 'about.html'}</span></div>
        <div className={`mpa-new page-${page}`}><h3>{page === 'a' ? 'Halaman A' : 'Halaman B'}</h3></div>
      </div>
      <button type="button" className="btn" onClick={go}>Navigasi</button>
      <Note>Simulasi. Aslinya cukup CSS: <code>@view-transition {'{ navigation: auto; }'}</code> di kedua halaman.</Note>
    </div>
  );
};

const Preloader = () => {
  const ref = useDemo(() => {
    const el = ref.current.querySelector('.pl-num');
    const o = { v: 0 };
    gsap
      .timeline()
      .to(o, { v: 100, duration: 2.2, ease: 'power2.inOut', onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(3, '0')) })
      .to('.pl-count', { opacity: 0, duration: 0.3 })
      .to('.pl-curtain', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' })
      .from('.pl-hero', { y: 40, opacity: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4');
  });
  return (
    <div ref={ref} className="demo layers">
      <div className="layer pl-hero base"><span>Selamat datang</span></div>
      <div className="layer pl-curtain" style={{ background: '#e8ff59', color: '#000' }}>
        <span className="pl-count mono"><b className="pl-num">000</b>%</span>
      </div>
    </div>
  );
};

const MenuOverlay = () => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const { contextSafe } = useGSAP({ scope: ref });
  const toggle = contextSafe(() => {
    const next = !open;
    setOpen(next);
    const tl = gsap.timeline();
    if (next) {
      tl.fromTo('.ov', { clipPath: 'circle(0% at calc(100% - 36px) 36px)' }, { clipPath: 'circle(150% at calc(100% - 36px) 36px)', duration: dur(0.8), ease: 'power3.inOut' })
        .fromTo('.ov a', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: dur(0.5), stagger: 0.08, ease: 'power3.out' }, '-=0.3');
    } else {
      tl.to('.ov', { clipPath: 'circle(0% at calc(100% - 36px) 36px)', duration: dur(0.6), ease: 'power3.inOut' });
    }
  });
  return (
    <div ref={ref} className="demo layers">
      <div className="layer base" style={{ fontSize: 28 }}>Konten halaman</div>
      <div className="ov" style={{ clipPath: 'circle(0% at calc(100% - 36px) 36px)' }}>
        {['Beranda', 'Proyek', 'Blog', 'Kontak'].map((t) => <a key={t} href="#menu" onClick={(e) => e.preventDefault()}>{t}</a>)}
      </div>
      <button type="button" className="burger" onClick={toggle} aria-expanded={open} aria-label="Menu">{open ? '✕' : '☰'}</button>
    </div>
  );
};

const SlidingNav = () => {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  useGSAP(
    () => {
      const tabs = ref.current.querySelectorAll('.nav-i');
      const t = tabs[i];
      gsap.to('.nav-pill', { x: t.offsetLeft, width: t.offsetWidth, duration: dur(0.45), ease: 'power3.out' });
    },
    { scope: ref, dependencies: [i] },
  );
  return (
    <div ref={ref} className="demo center">
      <nav className="slide-nav" aria-label="Navigasi contoh">
        <span className="nav-pill" />
        {['Beranda', 'Karya', 'Tentang', 'Kontak'].map((t, k) => (
          <button key={t} type="button" className={`nav-i${i === k ? ' on' : ''}`} onClick={() => setI(k)}>{t}</button>
        ))}
      </nav>
    </div>
  );
};

export default {
  blur: Blur,
  'rotate-scale': RotateScale,
  'skew-slide': SkewSlide,
  'flip-3d': Flip3d,
  'mask-gradient': MaskGradient,
  'crossfade-blend': Crossfade,
  'background-color-transition': BgColor,
  'morph-svg-path': MorphPath,
  'mosaic-grid-transition': Mosaic,
  'image-slice-transition': Slices,
  'dissolve-noise': Dissolve,
  'split-doors': SplitDoors,
  'scale-down-reveal': ScaleDown,
  'page-peel': Peel,
  'shared-element': SharedElement,
  'view-transitions-api': ViewTransition,
  'page-transition-curtain': PageCurtain,
  'route-transition-react': RouteTransition,
  'glass-blur-transition': GlassBlur,
  'cross-document-view-transitions': CrossDocument,
  'preloader-counter-curtain': Preloader,
  'menu-fullscreen-overlay': MenuOverlay,
  'sliding-nav-indicator': SlidingNav,
};
