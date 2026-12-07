// The original 40 Motion Lab effects: pure CSS keyframes + small React hooks,
// no animation library. Wrapped in `.ml`, which restores the Motion Lab palette
// so the legacy stylesheet keeps its original look.
import { useState } from 'react';
import { textEffects } from './css/textEffects.jsx';
import { motionEffects } from './css/motionEffects.jsx';
import './css/effects.css';

// Gooey filter used by the Liquid Transition / Liquid Motion effects.
const GooFilter = () => (
  <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
    <defs>
      <filter id="ml-goo">
        <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" />
        <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
      </filter>
    </defs>
  </svg>
);

const text = (i) => () => {
  const e = textEffects[i];
  const [custom, setCustom] = useState('');
  return (
    <div className="demo ml">
      <GooFilter />
      <div className="sample" key={custom}>
        <e.Comp text={e.fixed ? e.text : custom.trim() || e.text} />
      </div>
      {!e.fixed && (
        <label className="ml-input">
          <span className="sr">Teks sendiri</span>
          <input value={custom} maxLength={28} placeholder="Ketik teks sendiri…" onChange={(ev) => setCustom(ev.target.value)} />
        </label>
      )}
    </div>
  );
};

const motion = (i) => () => {
  const e = motionEffects[i];
  return (
    <div className="demo ml">
      <GooFilter />
      <e.Comp />
      {e.hint && <span className="hint-badge">{e.hint}</span>}
    </div>
  );
};

export default {
  'typewriter-teks': text(0),
  'fade-up': text(1),
  'blur-in': text(2),
  'tracking-expand': text(3),
  'marker-highlight': text(4),
  'word-stagger': text(5),
  'number-count-up': text(6),
  'scramble-decode': text(7),
  'rgb-glitch': text(8),
  'letter-flip': text(9),
  'sine-wave': text(10),
  'split-reveal': text(11),
  '3d-extrude': text(12),
  'liquid-fill': text(13),
  'decode-marker': text(14),
  'blur-bounce': text(15),
  'zoom-shake': text(16),
  'strike-rotate': text(17),
  'rise-squiggle': text(18),
  'outline-extrude': text(19),
  'zoom-through-css': motion(0),
  'pop-in': motion(1),
  'liquid-transition': motion(2),
  'count-up': motion(3),
  particles: motion(4),
  'mask-transition': motion(5),
  'kinetic-typography-css': motion(6),
  'shape-morph': motion(7),
  parallax: motion(8),
  glitch: motion(9),
  burst: motion(10),
  'shape-transition': motion(11),
  'typewriter-terminal': motion(12),
  'motion-trail': motion(13),
  flip: motion(14),
  'liquid-motion': motion(15),
  'line-draw': motion(16),
  overshoot: motion(17),
  'light-sweep': motion(18),
  'impact-shake': motion(19),
};
