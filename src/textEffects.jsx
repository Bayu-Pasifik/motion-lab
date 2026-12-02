import { useEffect, useState } from 'react';

const SPACE = ' ';

/** Splits text into per-letter spans carrying an index in --i. */
function Letters({ text, className }) {
  // Letters are grouped per word so a line break never lands inside a word.
  let i = -1;
  return (
    <span className={className} aria-label={text}>
      {text.split(' ').map((word, w, all) => (
        <span key={w} aria-hidden="true" className="word">
          {[...word].map((ch) => {
            i += 1;
            return (
              <span key={i} style={{ '--i': i }}>
                {ch}
              </span>
            );
          })}
          {w < all.length - 1 && ((i += 1), SPACE)}
        </span>
      ))}
    </span>
  );
}

const GLYPHS = '!<>-_\\/[]{}=+*^?#%&01';

/** Reveals `text` from random glyphs, left to right. Returns [shown, done]. */
function useScramble(text) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const out = [...text]
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (frame > i * 2 + 8) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setShown(out);
      if (out === text) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [text]);
  return [shown || text.replace(/\S/g, '·'), shown === text];
}

function Typewriter({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((v) => (v >= text.length ? (clearInterval(id), v) : v + 1)), 75);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span aria-label={text}>
      {text.slice(0, n)}
      <i className="caret" />
    </span>
  );
}

const FadeUp = ({ text }) => <span className="t-fadeup">{text}</span>;
const BlurIn = ({ text }) => <span className="t-blurin">{text}</span>;
const Tracking = ({ text }) => <span className="t-tracking">{text}</span>;
const Marker = ({ text }) => <span className="t-marker">{text}</span>;

function WordStagger({ text }) {
  return (
    <span className="t-words" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" style={{ '--i': i }}>
          {w}
        </span>
      ))}
    </span>
  );
}

function CountUp({ text }) {
  const target = Number(text.replace(/\D/g, '')) || 0;
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / 2200);
      setV(Math.round(target * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return <span className="t-count">{v.toLocaleString('id-ID')}</span>;
}

function Scramble({ text }) {
  const [shown] = useScramble(text);
  return <span className="t-scramble" aria-label={text}>{shown}</span>;
}

function RgbGlitch({ text }) {
  return (
    <span className="t-glitch" data-text={text}>
      {text}
    </span>
  );
}

const LetterFlip = ({ text }) => <Letters text={text} className="t-flip" />;
const SineWave = ({ text }) => <Letters text={text} className="t-sine" />;

function SplitReveal({ text }) {
  return (
    <span className="t-split" aria-label={text}>
      <span aria-hidden="true" className="a">{text}</span>
      <span aria-hidden="true" className="b">{text}</span>
    </span>
  );
}

const layers = (n, color) =>
  Array.from({ length: n }, (_, i) => `${i + 1}px ${i + 1}px 0 ${color}`).join(',');

const Extrude3D = ({ text }) => (
  <span className="t-extrude" style={{ '--ex': layers(12, '#7c3aed') }}>{text}</span>
);

const LiquidFill = ({ text }) => <span className="t-liquid">{text}</span>;

function DecodeMarker({ text }) {
  const [shown, done] = useScramble(text);
  return <span className={'t-decode' + (done ? ' done' : '')} aria-label={text}>{shown}</span>;
}

const BlurBounce = ({ text }) => <Letters text={text} className="t-bounce" />;
const ZoomShake = ({ text }) => <span className="t-zoomshake">{text}</span>;

function StrikeRotate({ text }) {
  return (
    <span className="t-strike" aria-label={text}>
      <span aria-hidden="true" className="old">Biasa saja</span>
      <span aria-hidden="true" className="new">{text}</span>
    </span>
  );
}

const RiseSquiggle = ({ text }) => (
  <span className="t-rise-wrap">
    <Letters text={text} className="t-rise" />
  </span>
);

const OutlineExtrude = ({ text }) => (
  <span className="t-outline" style={{ '--ex': layers(10, '#22d3ee') }}>{text}</span>
);

/** `fixed` effects ignore the custom text box. */
export const textEffects = [
  { name: 'Typewriter', Comp: Typewriter, text: 'Halo, dunia.' },
  { name: 'Fade Up', Comp: FadeUp, text: 'Muncul perlahan' },
  { name: 'Blur In', Comp: BlurIn, text: 'Fokus datang' },
  { name: 'Tracking Expand', Comp: Tracking, text: 'MELEBAR' },
  { name: 'Marker Highlight', Comp: Marker, text: 'Garis stabilo' },
  { name: 'Word Stagger', Comp: WordStagger, text: 'Kata demi kata muncul' },
  { name: 'Number Count-up', Comp: CountUp, text: '12847', fixed: true },
  { name: 'Scramble Decode', Comp: Scramble, text: 'DECODE SIGNAL' },
  { name: 'RGB Glitch', Comp: RgbGlitch, text: 'GLITCH' },
  { name: 'Letter Flip', Comp: LetterFlip, text: 'Balik huruf' },
  { name: 'Sine Wave', Comp: SineWave, text: 'Bergelombang' },
  { name: 'Split Reveal', Comp: SplitReveal, text: 'SPLIT' },
  { name: '3D Extrude', Comp: Extrude3D, text: 'EXTRUDE' },
  { name: 'Liquid Fill', Comp: LiquidFill, text: 'LIQUID' },
  { name: 'Decode Marker', Comp: DecodeMarker, text: 'Rahasia terbuka' },
  { name: 'Blur Bounce', Comp: BlurBounce, text: 'Memantul' },
  { name: 'Zoom Shake', Comp: ZoomShake, text: 'BOOM' },
  { name: 'Strike Rotate', Comp: StrikeRotate, text: 'Luar biasa', fixed: true },
  { name: 'Rise Squiggle', Comp: RiseSquiggle, text: 'Naik bergelombang' },
  { name: 'Outline Extrude', Comp: OutlineExtrude, text: 'OUTLINE' },
];
