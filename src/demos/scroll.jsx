import { useEffect, useRef, useState } from 'react';
import { gsap, Scrubber, fitCanvas, lerp, clamp } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

const tlx = () => gsap.timeline({ defaults: { ease: 'none' } });

const LayeredParallax = () => (
  <Scrubber
    screens={3}
    build={() =>
      tlx()
        .to('.px-sky', { yPercent: -10 }, 0)
        .to('.px-far', { yPercent: -35 }, 0)
        .to('.px-mid', { yPercent: -70 }, 0)
        .to('.px-near', { yPercent: -120 }, 0)
    }
  >
    <div className="px px-sky" />
    <div className="px px-far" />
    <div className="px px-mid" />
    <div className="px px-near" />
    <h3 className="px-title">Parallax berlapis</h3>
  </Scrubber>
);

const HorizontalScroll = () => (
  <Scrubber
    screens={4}
    build={() => tlx().to('.hs-track', { xPercent: -75 })}
  >
    <div className="hs-track">
      {['Satu', 'Dua', 'Tiga', 'Empat'].map((t, i) => (
        <section key={t} className="hs-panel" style={{ '--h': i * 70 }}><b>{i + 1}</b><span>{t}</span></section>
      ))}
    </div>
  </Scrubber>
);

const ZoomThrough = () => (
  <Scrubber
    screens={3}
    build={() =>
      tlx()
        .to('.zt-a', { scale: 7, opacity: 0 }, 0)
        .fromTo('.zt-b', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1 }, 0.1)
        .to('.zt-b', { scale: 5, opacity: 0 }, 0.55)
        .fromTo('.zt-c', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1 }, 0.6)
    }
  >
    <div className="zt zt-a">Masuk</div>
    <div className="zt zt-b">Lebih dalam</div>
    <div className="zt zt-c">Sampai</div>
  </Scrubber>
);

const FlyThrough = () => (
  <Scrubber
    screens={4}
    className="scene3d"
    build={() => tlx().to('.fly', { z: 1500 })}
  >
    <div className="fly">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="fly-card"
          style={{ transform: `translate3d(${(i % 2 ? 1 : -1) * 90}px, ${(i % 3 - 1) * 50}px, ${-i * 260}px)`, '--h': i * 55 }}
        >
          {i + 1}
        </div>
      ))}
    </div>
  </Scrubber>
);

const StackingCards = () => (
  <Scrubber
    screens={4}
    build={() => {
      const t = tlx();
      t.from('.sc-2', { yPercent: 105 }, 0.1)
        .to('.sc-1', { scale: 0.92, opacity: 0.6 }, 0.1)
        .from('.sc-3', { yPercent: 105 }, 0.4)
        .to('.sc-2', { scale: 0.92, opacity: 0.6 }, 0.4)
        .from('.sc-4', { yPercent: 105 }, 0.7)
        .to('.sc-3', { scale: 0.92, opacity: 0.6 }, 0.7);
      return t;
    }}
  >
    {[1, 2, 3, 4].map((n) => (
      <div key={n} className={`sc sc-${n}`} style={{ '--h': n * 60, top: (n - 1) * 14 }}>Kartu {n}</div>
    ))}
  </Scrubber>
);

const StickyReveal = () => (
  <Scrubber
    screens={4}
    build={() => {
      const t = tlx();
      [0, 1, 2].forEach((i) => {
        const s = i / 3;
        if (i) t.to(`.sr-t${i - 1}`, { opacity: 0.2, duration: 0.05 }, s).to(`.sr-i${i - 1}`, { opacity: 0, duration: 0.05 }, s);
        t.fromTo(`.sr-t${i}`, { opacity: 0.2 }, { opacity: 1, duration: 0.05 }, s)
          .fromTo(`.sr-i${i}`, { opacity: i ? 0 : 1 }, { opacity: 1, duration: 0.05 }, s);
      });
      return t;
    }}
  >
    <div className="sr">
      <div className="sr-left">
        {['Rencanakan', 'Bangun', 'Luncurkan'].map((t, i) => <p key={t} className={`sr-t${i}`}>{t}</p>)}
      </div>
      <div className="sr-right">
        {[0, 1, 2].map((i) => <div key={i} className={`sr-img sr-i${i}`} style={{ '--h': i * 110 }} />)}
      </div>
    </div>
  </Scrubber>
);

const Scrollytelling = () => {
  const rows = [45, 70, 55, 90];
  return (
    <Scrubber
      screens={4}
      build={() => {
        const t = tlx();
        rows.forEach((v, i) => t.fromTo(`.st-bar-${i}`, { scaleY: 0 }, { scaleY: 1, duration: 0.2 }, i * 0.22));
        t.fromTo('.st-step', { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.02);
        return t;
      }}
    >
      <div className="st">
        <div className="st-chart">
          {rows.map((v, i) => (
            <div key={i} className="st-col"><i className={`st-bar-${i}`} style={{ height: `${v}%` }} /><span>Q{i + 1}</span></div>
          ))}
        </div>
        <p className="st-step">Setiap kuartal muncul seiring kamu menggulir.</p>
      </div>
    </Scrubber>
  );
};

const ScrollSnap = () => (
  <div className="demo snap" data-lenis-prevent tabIndex={0} aria-label="Bagian dengan scroll snap">
    {['Bagian 1', 'Bagian 2', 'Bagian 3', 'Bagian 4'].map((t, i) => (
      <section key={t} style={{ '--h': i * 80 }}>{t}</section>
    ))}
    <span className="hint-badge">Gulir; berhenti tepat di tiap bagian</span>
  </div>
);

const SmoothScroll = () => {
  const ref = useRef(null);
  const [smooth, setSmooth] = useState(true);
  const smoothRef = useRef(true);
  smoothRef.current = smooth;
  useEffect(() => {
    const el = ref.current;
    let target = el.scrollTop;
    let cur = target;
    let id;
    const loop = () => {
      cur = lerp(cur, target, 0.1);
      if (Math.abs(target - cur) < 0.3) cur = target;
      el.scrollTop = cur;
      id = requestAnimationFrame(loop);
    };
    const wheel = (e) => {
      e.stopPropagation();
      if (!smoothRef.current || prefersReducedMotion()) { target = el.scrollTop + e.deltaY; cur = target; return; }
      const max = el.scrollHeight - el.clientHeight;
      const next = clamp(target + e.deltaY, 0, max);
      if ((next === 0 && target === 0) || (next === max && target === max)) return; // let the page scroll
      e.preventDefault();
      target = next;
    };
    const sync = () => { if (Math.abs(el.scrollTop - cur) > 2) { target = cur = el.scrollTop; } };
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('scroll', sync);
    id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); el.removeEventListener('wheel', wheel); el.removeEventListener('scroll', sync); };
  }, []);
  return (
    <div className="scroller-wrap">
      <div ref={ref} className="scroller sm" data-lenis-prevent>
        {Array.from({ length: 14 }, (_, i) => <p key={i} className="sm-line">Baris {i + 1} — roda mouse terasa meluncur</p>)}
      </div>
      <button type="button" className="btn hint-btn" onClick={() => setSmooth(!smooth)} aria-pressed={smooth}>
        Smooth: {smooth ? 'nyala' : 'mati'}
      </button>
    </div>
  );
};

const ProgressBar = () => (
  <Scrubber
    screens={4}
    hint="Gulir; bar mengikuti"
    build={() => tlx().fromTo('.pb-bar', { scaleX: 0 }, { scaleX: 1 })}
  >
    <div className="pb">
      <div className="pb-bar" />
      <article><h3>Judul artikel</h3><p>Bar di atas menunjukkan seberapa jauh kamu membaca.</p></article>
    </div>
  </Scrubber>
);

// Procedural "frames" drawn to a canvas, indexed by scroll progress.
function frameDrawer(kind) {
  return (g, w, h, p) => {
    g.fillStyle = '#0e0e10';
    g.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    if (kind === 'seq') {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = p * Math.PI * 4 + (i / n) * Math.PI * 2;
        const r = 40 + 70 * Math.sin(p * Math.PI);
        g.fillStyle = `hsl(${(i * 30 + p * 360) % 360} 90% 60%)`;
        g.beginPath();
        g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6, 12 + 8 * Math.sin(a * 2), 0, 7);
        g.fill();
      }
    } else {
      const sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, `hsl(${220 - p * 180} 60% ${15 + p * 35}%)`);
      sky.addColorStop(1, '#0e0e10');
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#e8ff59';
      g.beginPath();
      g.arc(w * (0.1 + p * 0.8), h * (0.8 - Math.sin(p * Math.PI) * 0.55), 22, 0, 7);
      g.fill();
      g.fillStyle = '#17171a';
      g.fillRect(0, h * 0.78, w, h * 0.22);
    }
  };
}

function CanvasScrub({ kind, label, overlay }) {
  const cv = useRef(null);
  const [info, setInfo] = useState(0);
  const draw = useRef(null);
  useEffect(() => {
    const { ctx, w, h } = fitCanvas(cv.current, 1.5);
    const d = frameDrawer(kind);
    draw.current = (p) => d(ctx, w, h, p);
    draw.current(0);
  }, [kind]);
  return (
    <Scrubber
      screens={4}
      hint={label}
      build={(sc) => {
        const o = { p: 0 };
        const t = tlx().to(o, {
          p: 1,
          onUpdate: () => {
            draw.current?.(o.p);
            setInfo(o.p);
          },
        });
        return t;
      }}
    >
      <canvas ref={cv} className="fill-canvas" aria-label={label} />
      {overlay ? (
        <p className="vs-text" style={{ opacity: clamp((info - 0.35) * 4, 0, 1) }}>Teks muncul di atas video</p>
      ) : null}
      <span className="frame-info mono">
        {overlay ? `t = ${(info * 6).toFixed(2)}s` : `frame ${Math.round(info * 119) + 1} / 120`}
      </span>
    </Scrubber>
  );
}

const ImageSequence = () => <CanvasScrub kind="seq" label="Gulir untuk memutar frame ↓" />;
const VideoScrub = () => (
  <>
    <CanvasScrub kind="vid" label="Gulir: currentTime mengikuti scroll ↓" overlay />
  </>
);

const SvgDraw = () => (
  <Scrubber
    screens={3}
    build={(sc) => {
      const p = sc.querySelector('.draw');
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      return tlx().to(p, { strokeDashoffset: 0 });
    }}
  >
    <svg viewBox="0 0 400 200" className="draw-svg" aria-label="Garis digambar mengikuti scroll">
      <path className="draw" d="M20 150 C 80 20, 140 20, 200 100 S 320 180, 380 40" fill="none" stroke="#e8ff59" strokeWidth="5" strokeLinecap="round" />
    </svg>
  </Scrubber>
);

const TextOnPath = () => (
  <Scrubber
    screens={3}
    build={() => tlx().fromTo('.top-text', { attr: { startOffset: '100%' } }, { attr: { startOffset: '-60%' } })}
  >
    <svg viewBox="0 0 400 200" className="draw-svg" aria-label="Teks mengikuti kurva">
      <defs><path id="curve" d="M10 150 C 100 10, 300 10, 390 150" fill="none" /></defs>
      <path d="M10 150 C 100 10, 300 10, 390 150" fill="none" stroke="#2a2a30" strokeWidth="1" />
      <text fontSize="22" fontWeight="700" fill="#e8ff59">
        <textPath className="top-text" href="#curve" startOffset="100%">Teks mengalir di sepanjang kurva dan mengikuti scroll</textPath>
      </text>
    </svg>
  </Scrubber>
);

const CurvedWheel = () => {
  const items = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas', 'Dua belas'];
  return (
    <Scrubber
      screens={4}
      className="scene3d wheel-pin"
      build={() => tlx().to('.wheel', { rotateX: -330 })}
    >
      <div className="wheel">
        {items.map((t, i) => (
          <div key={t} className="wheel-i" style={{ transform: `rotateX(${i * 30}deg) translateZ(130px)` }}>{t}</div>
        ))}
      </div>
    </Scrubber>
  );
};

const Orbit = () => (
  <Scrubber
    screens={4}
    className="scene3d"
    build={() => tlx().to('.orbit', { rotateY: 360 })}
  >
    <div className="orbit">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="orbit-i" style={{ transform: `rotateY(${i * 60}deg) translateZ(200px)`, '--h': i * 60 }}>{i + 1}</div>
      ))}
      <div className="orbit-core" />
    </div>
  </Scrubber>
);

const CubeScroll = () => (
  <Scrubber
    screens={4}
    className="scene3d"
    build={() => tlx().to('.cube', { rotateX: 360, rotateY: 540 }, 0).to('.cube', { scale: 1.25, yoyo: true, repeat: 1, duration: 0.5 }, 0)}
  >
    <div className="cube">
      {['f', 'b', 'r', 'l', 't', 'd'].map((f) => <div key={f} className={`cube-f cube-${f}`}>{f.toUpperCase()}</div>)}
    </div>
  </Scrubber>
);

const FrameParallax = () => (
  <Scrubber
    screens={3}
    hint="Gulir: gambar bergeser di dalam bingkai ↓"
    build={() => tlx().fromTo('.fp-img', { yPercent: -18 }, { yPercent: 18 })}
  >
    <div className="fp-frame"><div className="fp-img" /></div>
  </Scrubber>
);

const TiltReveal = () => (
  <Scrubber
    screens={3}
    className="scene3d"
    build={() => tlx().fromTo('.tr-card', { rotateX: 65, scale: 0.8, opacity: 0.4 }, { rotateX: 0, scale: 1, opacity: 1 })}
  >
    <div className="tr-card"><b>Dashboard</b><span>Kartu miring terbuka saat digulir</span></div>
  </Scrubber>
);

const SkewMarquee = () => {
  const ref = useRef(null);
  useEffect(() => {
    const sc = ref.current;
    const track = sc.querySelector('.skm-track');
    const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3.out' });
    const mv = gsap.to(track, { xPercent: -50, duration: 12, ease: 'none', repeat: -1 });
    let last = sc.scrollTop;
    let lastT = performance.now();
    const on = () => {
      const now = performance.now();
      const v = (sc.scrollTop - last) / Math.max(1, now - lastT);
      last = sc.scrollTop;
      lastT = now;
      skewTo(clamp(-v * 18, -30, 30));
      if (!prefersReducedMotion()) mv.timeScale(1 + Math.abs(v) * 6);
    };
    const settle = setInterval(() => { skewTo(0); mv.timeScale(1); }, 180);
    sc.addEventListener('scroll', on, { passive: true });
    return () => { clearInterval(settle); sc.removeEventListener('scroll', on); mv.kill(); };
  }, []);
  const words = ['Gulir', 'lebih', 'cepat', 'untuk', 'memiringkan'];
  return (
    <div className="scroller-wrap">
      <div ref={ref} className="scroller" data-lenis-prevent>
        <div className="scroll-track" style={{ height: 1400 }}>
          <div className="pin center-flex">
            <div className="skm-track">
              {[...words, ...words, ...words, ...words].map((w, i) => <span key={i}>{w}</span>)}
            </div>
          </div>
        </div>
      </div>
      <span className="hint-badge">Gulir cepat, lalu lambat ↓</span>
    </div>
  );
};

export default {
  'layered-parallax': LayeredParallax,
  'horizontal-scroll-pinned': HorizontalScroll,
  'zoom-through': ZoomThrough,
  'z-axis-fly-through': FlyThrough,
  'stacking-cards': StackingCards,
  'sticky-scroll-reveal': StickyReveal,
  scrollytelling: Scrollytelling,
  'scroll-snap': ScrollSnap,
  'smooth-scroll': SmoothScroll,
  'scroll-progress-indicator': ProgressBar,
  'image-sequence-scrubbing': ImageSequence,
  'video-scrubbing-teks-overlay': VideoScrub,
  'svg-path-drawing': SvgDraw,
  'text-on-path': TextOnPath,
  'curved-wheel-scroll': CurvedWheel,
  'kamera-orbit-3d': Orbit,
  'kubus-objek-3d-mengikuti-scroll': CubeScroll,
  'parallax-gambar-dalam-bingkai': FrameParallax,
  'perspective-tilt-reveal': TiltReveal,
  'skew-marquee': SkewMarquee,
};
