import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { prefersReducedMotion } from '../lib.js';
import useInViewPlayback from './useInViewPlayback.js';
import { formatBytes, formatDuration, showreel } from './index.js';

const reduced = prefersReducedMotion();

/** Showreel below the home hero: plays muted while on screen, never with reduced motion. */
export default function Showreel() {
  const ref = useRef(null);
  useInViewPlayback(ref, !reduced && !!showreel);
  if (!showreel) return null;

  return (
    <section className="reel" aria-label="Showreel">
      <div className="reel-frame" style={{ aspectRatio: `${showreel.width} / ${showreel.height}` }}>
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
      </div>
      <p className="reel-note">
        Showreel {formatDuration(showreel.duration)} · {formatBytes(showreel.bytes)} · dirender dari HTML dengan HyperFrames.{' '}
        <Link to="/video">Lihat semua video →</Link>
      </p>
    </section>
  );
}
