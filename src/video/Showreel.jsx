import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { prefersReducedMotion } from '../lib.js';
import useInViewPlayback from './useInViewPlayback.js';
import { formatBytes, formatDuration, showreel } from './index.js';

const reduced = prefersReducedMotion();

/**
 * Showreel below the home hero.
 *
 * The video is larger than the hero heading, so if it painted during load it would
 * become the page's LCP element and push LCP back by its download time. Until the
 * first scroll, pointer or key press it is a light placeholder; after that it loads
 * and plays muted while on screen (never with reduced motion).
 */
export default function Showreel() {
  const ref = useRef(null);
  const [armed, setArmed] = useState(false);
  const [playOnArm, setPlayOnArm] = useState(false);

  useEffect(() => {
    if (armed) return;
    const arm = () => setArmed(true);
    const opts = { once: true, passive: true };
    window.addEventListener('scroll', arm, opts);
    window.addEventListener('pointerdown', arm, opts);
    window.addEventListener('keydown', arm, opts);
    return () => {
      window.removeEventListener('scroll', arm, opts);
      window.removeEventListener('pointerdown', arm, opts);
      window.removeEventListener('keydown', arm, opts);
    };
  }, [armed]);

  useInViewPlayback(ref, armed && !reduced && !!showreel);

  // Started from the placeholder button: play right away, also with reduced motion.
  useEffect(() => {
    if (armed && playOnArm) ref.current?.play().catch(() => {});
  }, [armed, playOnArm]);

  if (!showreel) return null;

  return (
    <section className="reel" aria-label="Showreel">
      <div className="reel-frame" style={{ aspectRatio: `${showreel.width} / ${showreel.height}` }}>
        {armed ? (
          <video
            ref={ref}
            src={showreel.src}
            poster={showreel.poster}
            muted
            playsInline
            loop
            preload="none"
            controls={reduced}
            aria-label="Showreel Motion Lab"
          />
        ) : (
          <button
            type="button"
            className="reel-placeholder"
            // The window listeners arm on pointerdown/keydown, which removes this button
            // before its click fires, so the intent to play is caught on those events.
            onPointerDown={() => setPlayOnArm(true)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setPlayOnArm(true)}
            onClick={() => {
              setPlayOnArm(true);
              setArmed(true);
            }}
          >
            <span className="reel-play" aria-hidden="true">▶</span>
            <span>Putar showreel · {formatDuration(showreel.duration)}</span>
          </button>
        )}
      </div>
      <p className="reel-note">
        Showreel {formatDuration(showreel.duration)} · {formatBytes(showreel.bytes)} · dirender dari HTML dengan HyperFrames.{' '}
        <Link to="/video">Lihat semua video →</Link>
      </p>
    </section>
  );
}
