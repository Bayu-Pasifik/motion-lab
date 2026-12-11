import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { categories, effects, PERF, MOBILE, mobileKey, prefersReducedMotion } from '../lib.js';
import { hasDemo } from '../demos/index.jsx';
import { PerfBadge, MobileBadge } from './Badge.jsx';
import { hasVideo, videoList } from '../video/index.js';
import Showreel from '../video/Showreel.jsx';

gsap.registerPlugin(useGSAP);

function Chips({ label, options, value, onChange }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      <span className="chips-label">{label}</span>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`chip${value === o.value ? ' on' : ''}`}
          aria-pressed={value === o.value}
          onClick={() => onChange(value === o.value ? '' : o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function Home() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [perf, setPerf] = useState('');
  const [mob, setMob] = useState('');
  const [demoOnly, setDemoOnly] = useState(false);
  const [videoOnly, setVideoOnly] = useState(false);
  const hero = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.hero .line > span', {
        yPercent: 110,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.12,
      });
      gsap.from('.hero-sub, .hero-stats', { opacity: 0, y: 16, duration: 0.8, delay: 0.5, stagger: 0.12 });
    },
    { scope: hero },
  );

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return effects.filter(
      (e) =>
        (!cat || e.category === cat) &&
        (!perf || e.perf === perf) &&
        (!mob || mobileKey(e.mobile) === mob) &&
        (!demoOnly || hasDemo(e.id)) &&
        (!videoOnly || hasVideo(e.id)) &&
        (!needle || `${e.name} ${e.alias} ${e.how}`.toLowerCase().includes(needle)),
    );
  }, [q, cat, perf, mob, demoOnly, videoOnly]);

  const demoCount = effects.filter((e) => hasDemo(e.id)).length;
  const reset = () => {
    setQ('');
    setCat('');
    setPerf('');
    setMob('');
    setDemoOnly(false);
    setVideoOnly(false);
  };
  const filtered = q || cat || perf || mob || demoOnly || videoOnly;

  return (
    <>
      <section className="hero" ref={hero}>
        <h1>
          <span className="line"><span>Motion Lab:</span></span>
          <span className="line"><span>katalog efek web.</span></span>
        </h1>
        <p className="hero-sub">
          Demo hidup, catatan performa, dukungan mobile, dan prompt siap salin untuk Claude Code. Termasuk 40 efek CSS murni tanpa library.
        </p>
        <dl className="hero-stats">
          <div><dt>Efek</dt><dd>{effects.length}</dd></div>
          <div><dt>Kategori</dt><dd>{categories.length}</dd></div>
          <div><dt>Demo hidup</dt><dd>{demoCount}</dd></div>
          <div><dt>Video</dt><dd>{videoList.length}</dd></div>
        </dl>
      </section>

      <Showreel />

      <section className="filters" aria-label="Filter">
        <label className="search">
          <span className="sr">Cari efek</span>
          <input
            type="search"
            placeholder="Cari efek, nama lain, atau library…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <Chips
          label="Kategori"
          options={categories.map((c) => ({ value: c.slug, label: c.name }))}
          value={cat}
          onChange={setCat}
        />
        <Chips label="Performa" options={PERF.map((p) => ({ value: p, label: p }))} value={perf} onChange={setPerf} />
        <Chips label="Mobile" options={MOBILE.map((m) => ({ value: m, label: m }))} value={mob} onChange={setMob} />
        <div className="chips">
          <span className="chips-label">Lainnya</span>
          <button
            type="button"
            className={`chip${demoOnly ? ' on' : ''}`}
            aria-pressed={demoOnly}
            onClick={() => setDemoOnly(!demoOnly)}
          >
            Hanya demo hidup
          </button>
          <button
            type="button"
            className={`chip${videoOnly ? ' on' : ''}`}
            aria-pressed={videoOnly}
            onClick={() => setVideoOnly(!videoOnly)}
          >
            Ada video
          </button>
          {filtered && (
            <button type="button" className="chip reset" onClick={reset}>Reset</button>
          )}
        </div>
      </section>

      <p className="count" aria-live="polite">{list.length} dari {effects.length} efek</p>

      {list.length === 0 ? (
        <p className="empty">Tidak ada efek yang cocok. Coba longgarkan filter.</p>
      ) : (
        <ul className="grid">
          {list.map((e) => (
            <li key={e.id}>
              <Link to={`/efek/${e.id}`} className="card">
                <div className="card-top">
                  <span className="cat">{categories.find((c) => c.slug === e.category)?.name}</span>
                  <span className="card-flags">
                    {hasDemo(e.id) && <span className="live">● demo</span>}
                    {hasVideo(e.id) && (
                      <span className="has-video" role="img" aria-label="ada video" title="Ada video">▶</span>
                    )}
                  </span>
                </div>
                <h2>{e.name}</h2>
                <p className="alias">{e.alias}</p>
                <div className="badges">
                  <PerfBadge value={e.perf} />
                  <MobileBadge value={e.mobile} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
