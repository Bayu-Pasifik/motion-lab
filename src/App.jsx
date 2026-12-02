import { useEffect, useState } from 'react';
import { textEffects } from './textEffects.jsx';
import { motionEffects } from './motionEffects.jsx';

function Card({ n, name, hint, replayable, auto, children }) {
  const [run, setRun] = useState(0);

  // Text effects play once, so they are restarted on a timer when auto-replay is on.
  useEffect(() => {
    if (!replayable || !auto) return undefined;
    const id = setInterval(() => setRun((r) => r + 1), 5200);
    return () => clearInterval(id);
  }, [replayable, auto]);

  return (
    <article className="card">
      <header>
        <span className="num">{String(n).padStart(2, '0')}</span>
        <h3>{name}</h3>
        <button type="button" onClick={() => setRun((r) => r + 1)} aria-label={`Ulangi ${name}`}>
          Ulangi
        </button>
      </header>
      <div className="stage" key={run}>
        {children}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </article>
  );
}

export default function App() {
  const [tab, setTab] = useState('text');
  const [custom, setCustom] = useState('');
  const [auto, setAuto] = useState(true);

  return (
    <>
      {/* Gooey filter used by the Liquid Transition effect. */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
            <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
        </defs>
      </svg>

      <header className="top">
        <div>
          <h1>Motion Lab</h1>
          <p>20 efek teks dan 20 efek gerak. React, CSS, dan canvas, tanpa pustaka animasi.</p>
        </div>
        <nav role="tablist" aria-label="Kategori efek">
          <button role="tab" aria-selected={tab === 'text'} onClick={() => setTab('text')}>
            Teks <em>{textEffects.length}</em>
          </button>
          <button role="tab" aria-selected={tab === 'motion'} onClick={() => setTab('motion')}>
            Gerak <em>{motionEffects.length}</em>
          </button>
        </nav>
      </header>

      {tab === 'text' && (
        <div className="tools">
          <label>
            Teks sendiri
            <input
              value={custom}
              maxLength={28}
              placeholder="Ketik untuk mengganti semua contoh"
              onChange={(e) => setCustom(e.target.value)}
            />
          </label>
          <label className="check">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
            Ulang otomatis
          </label>
        </div>
      )}

      <main className="grid">
        {tab === 'text'
          ? textEffects.map((e, i) => (
              <Card key={e.name + custom} n={i + 1} name={e.name} replayable auto={auto}>
                <div className="sample">
                  <e.Comp text={e.fixed ? e.text : custom.trim() || e.text} />
                </div>
              </Card>
            ))
          : motionEffects.map((e, i) => (
              <Card key={e.name} n={i + 1} name={e.name} hint={e.hint}>
                <e.Comp />
              </Card>
            ))}
      </main>

      <footer>Dibuat dengan React dan Vite. Efek menghormati pengaturan “kurangi gerakan” di sistem.</footer>
    </>
  );
}
