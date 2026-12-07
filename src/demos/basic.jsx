import { useRef } from 'react';
import { gsap, useGSAP, useDemo } from './kit.jsx';
import { prefersReducedMotion } from '../lib.js';

const Fade = () => {
  const ref = useDemo(() => gsap.from('.box', { opacity: 0, duration: 1.2, ease: 'power2.out' }));
  return <div ref={ref} className="demo center"><div className="box" /></div>;
};

const Slide = () => {
  const ref = useDemo(() => gsap.from('.box', { x: -160, opacity: 0, duration: 1, ease: 'power3.out' }));
  return <div ref={ref} className="demo center"><div className="box" /></div>;
};

const Scale = () => {
  const ref = useDemo(() =>
    gsap.from('.box', { scale: 0.2, opacity: 0, duration: 1, ease: 'back.out(1.6)' }),
  );
  return <div ref={ref} className="demo center"><div className="box" /></div>;
};

const Stagger = () => {
  const ref = useDemo(() =>
    gsap.from('.cell', {
      scale: 0,
      opacity: 0,
      duration: 0.6,
      ease: 'power3.out',
      stagger: { each: 0.05, grid: [4, 8], from: 'center' },
    }),
  );
  return (
    <div ref={ref} className="demo center">
      <div className="cells">
        {Array.from({ length: 32 }, (_, i) => <i key={i} className="cell" />)}
      </div>
    </div>
  );
};

const Curtain = () => {
  const ref = useDemo(() => {
    gsap
      .timeline()
      .fromTo('.panel', { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: 'power4.inOut' })
      .to('.curtain-title', { opacity: 1, duration: 0.01 })
      .to('.panel', { yPercent: -100, duration: 0.7, ease: 'power4.inOut' }, '+=0.2');
  });
  return (
    <div ref={ref} className="demo curtain">
      <h3 className="curtain-title" style={{ opacity: 0 }}>Halaman baru</h3>
      <div className="panel" />
    </div>
  );
};

const Circle = () => {
  const ref = useDemo(() =>
    gsap.fromTo(
      '.reveal',
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(75% at 50% 50%)', duration: 1.4, ease: 'power3.inOut' },
    ),
  );
  return (
    <div ref={ref} className="demo layers">
      <div className="layer base">A</div>
      <div className="layer reveal">B</div>
    </div>
  );
};

const TextReveal = () => {
  const ref = useDemo(() =>
    gsap.from('.w > span', { yPercent: 115, duration: 0.9, ease: 'power4.out', stagger: 0.08 }),
  );
  const words = 'Efek yang terasa halus dan disengaja'.split(' ');
  return (
    <div ref={ref} className="demo center">
      <p className="big" aria-label={words.join(' ')}>
        {words.map((w, i) => (
          <span key={i} className="w" aria-hidden="true"><span>{w}</span>{' '}</span>
        ))}
      </p>
    </div>
  );
};

const Counter = () => {
  const ref = useDemo(() => {
    const el = ref.current.querySelector('.num');
    const o = { v: 0 };
    gsap.to(o, {
      v: 2487,
      duration: 2,
      ease: 'power2.out',
      onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString('id-ID')),
    });
  });
  return (
    <div ref={ref} className="demo center">
      <span className="num big mono">2.487</span>
    </div>
  );
};

const Magnetic = () => {
  const ref = useRef(null);
  const { contextSafe } = useGSAP({ scope: ref });
  const move = contextSafe((ev) => {
    if (prefersReducedMotion()) return;
    const b = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX - (b.left + b.width / 2);
    const y = ev.clientY - (b.top + b.height / 2);
    gsap.to('.mag', { x: x * 0.4, y: y * 0.4, duration: 0.4, ease: 'power3.out' });
  });
  const leave = contextSafe(() =>
    gsap.to('.mag', { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' }),
  );
  return (
    <div ref={ref} className="demo center magnet-zone" onPointerMove={move} onPointerLeave={leave}>
      <button type="button" className="mag btn">Tarik aku</button>
      <small className="hint">Gerakkan kursor di area ini (desktop)</small>
    </div>
  );
};

const Tilt = () => {
  const ref = useRef(null);
  const { contextSafe } = useGSAP({ scope: ref });
  const move = contextSafe((ev) => {
    if (prefersReducedMotion()) return;
    const b = ev.currentTarget.getBoundingClientRect();
    const px = (ev.clientX - b.left) / b.width - 0.5;
    const py = (ev.clientY - b.top) / b.height - 0.5;
    gsap.to('.tilt', { rotateY: px * 24, rotateX: -py * 24, duration: 0.4, ease: 'power2.out' });
  });
  const leave = contextSafe(() =>
    gsap.to('.tilt', { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out' }),
  );
  return (
    <div ref={ref} className="demo center tilt-zone" onPointerMove={move} onPointerLeave={leave}>
      <div className="tilt"><b>Kartu</b><span>miringkan dengan kursor</span></div>
    </div>
  );
};

const Marquee = () => {
  const ref = useDemo(() =>
    gsap.to('.track', { xPercent: -50, duration: 14, ease: 'none', repeat: -1 }),
  );
  const items = ['GSAP', 'Lenis', 'Framer', 'Three.js', 'Lottie', 'Rive'];
  return (
    <div ref={ref} className="demo marquee">
      <div className="track">
        {[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
};

const Flip = () => {
  const ref = useRef(null);
  const { contextSafe } = useGSAP({ scope: ref });
  let flipped = false;
  const toggle = contextSafe(() => {
    flipped = !flipped;
    gsap.to('.inner', { rotateY: flipped ? 180 : 0, duration: prefersReducedMotion() ? 0 : 0.8, ease: 'power3.inOut' });
  });
  return (
    <div ref={ref} className="demo center">
      <button type="button" className="flip" onClick={toggle} aria-label="Balik kartu">
        <span className="inner">
          <span className="face front">Depan</span>
          <span className="face back">Belakang</span>
        </span>
      </button>
    </div>
  );
};

// effect id (see scripts/build-data.mjs slugs) -> demo component
const registry = {
  fade: Fade,
  slide: Slide,
  'scale-zoom': Scale,
  stagger: Stagger,
  'curtain-panel-wipe': Curtain,
  'circle-reveal': Circle,
  'text-reveal': TextReveal,
  counter: Counter,
  'magnetic-button': Magnetic,
  'tilt-card-3d': Tilt,
  'infinite-marquee': Marquee,
  'card-flip-3d': Flip,
};

export default registry;
