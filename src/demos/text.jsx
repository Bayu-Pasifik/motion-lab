import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, useDemo, Scrubber, Note } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

const tlx = () => gsap.timeline({ defaults: { ease: 'none' } });
const dur = (s) => (prefersReducedMotion() ? 0 : s);

const WordHighlight = () => {
  const words = 'Teks ini menyala kata demi kata seiring kamu menggulir halaman ke bawah'.split(' ');
  return (
    <Scrubber
      screens={3}
      build={() => tlx().fromTo('.wh span', { opacity: 0.18 }, { opacity: 1, stagger: 0.1, duration: 0.1 })}
    >
      <p className="wh big">{words.map((w, i) => <span key={i}>{w} </span>)}</p>
    </Scrubber>
  );
};

const TextMask = () => {
  const ref = useDemo(() =>
    gsap.fromTo('.tm', { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 2.4, ease: 'power2.inOut', repeat: -1, yoyo: true }),
  );
  return (
    <div ref={ref} className="demo center">
      <h3 className="tm">MASK</h3>
      <Note>Teks sebagai jendela: gradien bergerak di balik huruf (background-clip: text).</Note>
    </div>
  );
};

const Kinetic = () => {
  const letters = 'KINETIK'.split('');
  return (
    <Scrubber
      screens={3}
      build={() => {
        const t = tlx();
        t.fromTo('.kn i', { y: 80, rotate: -25, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, stagger: 0.08, duration: 0.25 })
          .to('.kn i', { y: -30, stagger: { each: 0.08, yoyo: true, repeat: 1 }, duration: 0.15 }, 0.6);
        return t;
      }}
    >
      <p className="kn big mono">{letters.map((l, i) => <i key={i}>{l}</i>)}</p>
    </Scrubber>
  );
};

const CHARS = '!<>-_\\/[]{}—=+*^?#________';
const ScrambleText = () => {
  const ref = useRef(null);
  const [text, setText] = useState('DECODE');
  const target = 'ACAK → JELAS';
  const run = () => {
    if (prefersReducedMotion()) return setText(target);
    const o = { p: 0 };
    gsap.to(o, {
      p: 1, duration: 1.6, ease: 'none',
      onUpdate: () =>
        setText(
          target.split('').map((c, i) => (c === ' ' ? ' ' : i < o.p * target.length ? c : CHARS[Math.floor(Math.random() * CHARS.length)])).join(''),
        ),
    });
  };
  useEffect(() => { run(); }, []);
  return (
    <div ref={ref} className="demo center">
      <p className="big mono" aria-label={target}>{text}</p>
      <button type="button" className="btn" onClick={run}>Ulangi</button>
    </div>
  );
};

const Glitch = () => (
  <div className="demo center">
    <h3 className="glitch" data-text="GLITCH">GLITCH</h3>
    <Note>Dinonaktifkan jika "reduce motion" aktif.</Note>
  </div>
);

const FLAP = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SplitFlap = () => {
  const words = ['JAKARTA', 'BANDUNG', 'SURABAYA', 'MEDAN'];
  const [w, setW] = useState(0);
  const [cur, setCur] = useState(() => Array(8).fill(' '));
  const ref = useRef(null);
  useEffect(() => {
    const target = words[w].padEnd(8, ' ').split('');
    let cancelled = false;
    const timers = [];
    target.forEach((ch, i) => {
      const steps = FLAP.indexOf(ch);
      let k = 0;
      const tick = () => {
        if (cancelled) return;
        k += 1;
        setCur((c) => { const n = [...c]; n[i] = FLAP[Math.min(k, steps)]; return n; });
        if (k < steps) timers.push(setTimeout(tick, prefersReducedMotion() ? 0 : 40));
      };
      timers.push(setTimeout(tick, i * 90));
    });
    setCur(Array(8).fill(' '));
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [w]);
  return (
    <div ref={ref} className="demo center">
      <div className="flapboard" aria-label={words[w]}>
        {cur.map((c, i) => <span key={i} className="flapc" aria-hidden="true">{c}</span>)}
      </div>
      <button type="button" className="btn" onClick={() => setW((x) => (x + 1) % words.length)}>Ganti tujuan</button>
    </div>
  );
};

const Odometer = () => {
  const ref = useRef(null);
  const [val, setVal] = useState(2487);
  const digits = String(val).padStart(5, '0').split('').map(Number);
  useGSAP(
    () => {
      gsap.to('.od-col', {
        y: (i) => `${-digits[i] * 10}%`,
        duration: dur(1.4),
        ease: 'power3.out',
        stagger: 0.1,
      });
    },
    { scope: ref, dependencies: [val] },
  );
  return (
    <div ref={ref} className="demo center">
      <div className="odo" aria-label={String(val)}>
        {digits.map((_, i) => (
          <div key={i} className="od-win" aria-hidden="true">
            <div className="od-col">{Array.from({ length: 10 }, (_, n) => <span key={n}>{n}</span>)}</div>
          </div>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => setVal(Math.floor(Math.random() * 99999))}>Angka baru</button>
    </div>
  );
};

const TwoWayMarquee = () => {
  const ref = useRef(null);
  const tw = useRef(null);
  useGSAP(
    () => {
      tw.current = gsap.to('.dm-track', { xPercent: -50, duration: 10, ease: 'none', repeat: -1 });
    },
    { scope: ref },
  );
  const dir = (d) => gsap.to(tw.current, { timeScale: d, duration: 0.6 });
  const items = ['ARAH', 'BERBALIK', 'SAAT', 'HOVER'];
  return (
    <div ref={ref} className="demo marquee" onPointerEnter={() => dir(-2.5)} onPointerLeave={() => dir(1)}>
      <div className="track dm-track">
        {[...items, ...items, ...items, ...items].map((t, i) => <span key={i}>{t}</span>)}
      </div>
      <Note>Arahkan kursor / sentuh: marquee berbalik arah dan mempercepat.</Note>
    </div>
  );
};

const SplitLines = () => {
  const ref = useDemo(() =>
    gsap.from('.ln > span', { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.14 }),
  );
  const lines = ['Setiap baris naik', 'dari balik topeng', 'satu per satu'];
  return (
    <div ref={ref} className="demo center">
      <p className="big" aria-label={lines.join(' ')} style={{ maxWidth: 'none', textAlign: 'left' }}>
        {lines.map((l) => <span key={l} className="ln" aria-hidden="true"><span>{l}</span></span>)}
      </p>
    </div>
  );
};

const Typewriter = () => {
  const full = 'Halo, ini efek mesin tik.';
  const [n, setN] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setN(0);
    if (prefersReducedMotion()) return setN(full.length);
    let i = 0;
    const id = setInterval(() => { i += 1; setN(i); if (i >= full.length) clearInterval(id); }, 70);
    return () => clearInterval(id);
  }, [run]);
  return (
    <div className="demo center">
      <p className="big mono" aria-label={full} style={{ maxWidth: 'none' }}>
        <span aria-hidden="true">{full.slice(0, n)}<span className="tw-caret" /></span>
      </p>
      <button type="button" className="btn" onClick={() => setRun((x) => x + 1)}>Ketik ulang</button>
    </div>
  );
};

const RevealOnScroll = () => {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }),
      { root, threshold: 0.25 },
    );
    root.querySelectorAll('.rv').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="scroller-wrap">
      <div ref={ref} className="scroller rv-list" data-lenis-prevent>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="rv"><b>Blok {i + 1}</b><span>muncul saat masuk layar</span></div>
        ))}
      </div>
      <span className="hint-badge">Gulir ↓</span>
    </div>
  );
};

const CssScrollDriven = () => {
  const ok = typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()');
  return (
    <div className="scroller-wrap">
      {ok ? (
        <div className="scroller csd" data-lenis-prevent>
          <div className="csd-bar" />
          {Array.from({ length: 8 }, (_, i) => <p key={i} className="csd-p">Paragraf {i + 1}: animasi berjalan murni di CSS tanpa JavaScript.</p>)}
        </div>
      ) : (
        <div className="demo center"><p className="note">Browser ini belum mendukung <code>animation-timeline</code>. Pakai GSAP ScrollTrigger sebagai cadangan (lihat demo scroll lain).</p></div>
      )}
      <span className="hint-badge">animation-timeline: scroll()</span>
    </div>
  );
};

const Skeleton = () => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setLoaded(false);
    const id = setTimeout(() => setLoaded(true), 2200);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="demo center">
      {loaded ? (
        <div className="sk-card"><div className="sk-img real" /><b>Judul sudah dimuat</b><span>Konten asli menggantikan placeholder.</span></div>
      ) : (
        <div className="sk-card" aria-busy="true" aria-label="Memuat">
          <div className="sk-img sk" /><div className="sk sk-l" /><div className="sk sk-l short" />
        </div>
      )}
      <button type="button" className="btn ghost" onClick={() => setLoaded((l) => !l)}>{loaded ? 'Muat ulang' : 'Selesai'}</button>
    </div>
  );
};

export default {
  'word-highlight-on-scroll': WordHighlight,
  'text-mask-reveal': TextMask,
  'kinetic-typography': Kinetic,
  'text-scramble': ScrambleText,
  'glitch-rgb-split': Glitch,
  'split-flap-board': SplitFlap,
  odometer: Odometer,
  'marquee-dua-arah': TwoWayMarquee,
  'split-lines-mask-reveal': SplitLines,
  typewriter: Typewriter,
  'reveal-saat-masuk-layar': RevealOnScroll,
  'css-scroll-driven-animations': CssScrollDriven,
  'skeleton-shimmer': Skeleton,
};
