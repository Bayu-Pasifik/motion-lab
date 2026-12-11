import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib.js';
import { videoFor } from './index.js';

/**
 * Muted, looping effect video with a poster.
 * - prefers-reduced-motion: no autoplay and no loop; a play button starts it.
 * - restartKey: change it to jump back to the start and play again.
 * - preload: 'metadata' on the effect page, 'none' where many players share a page.
 */
export default function VideoPlayer({
  id,
  label,
  autoPlay = true,
  controls = true,
  preload = 'metadata',
  restartKey = 0,
  videoRef,
  showPlayButton = true,
  className = '',
}) {
  const v = videoFor(id);
  const ref = useRef(null);
  const [reduced] = useState(prefersReducedMotion);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [attempt, setAttempt] = useState(0);
  const [paused, setPaused] = useState(true);
  const shouldAutoPlay = autoPlay && !reduced;

  const setRefs = (el) => {
    ref.current = el;
    if (videoRef) videoRef.current = el;
  };

  useEffect(() => {
    if (!restartKey || !ref.current) return;
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {});
  }, [restartKey]);

  if (!v) return null;

  const retry = () => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  };
  const play = () => ref.current?.play().catch(() => {});

  return (
    <div
      className={`vplayer ${className}`}
      style={{ aspectRatio: `${v.width} / ${v.height}`, backgroundImage: v.poster ? `url("${v.poster}")` : undefined }}
      data-status={status}
    >
      {status !== 'error' && (
        <video
          key={attempt}
          ref={setRefs}
          src={v.src}
          poster={v.poster}
          muted
          playsInline
          loop={!reduced}
          autoPlay={shouldAutoPlay}
          preload={shouldAutoPlay ? 'auto' : preload}
          controls={controls && !(reduced && paused)}
          aria-label={label ? `Video efek ${label}` : 'Video efek'}
          onLoadedData={() => setStatus('ready')}
          onError={() => setStatus('error')}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
        />
      )}

      {status === 'loading' && shouldAutoPlay && <span className="vplayer-spinner" aria-hidden="true" />}

      {reduced && paused && showPlayButton && status !== 'error' && (
        <button type="button" className="vplayer-play" onClick={play} aria-label="Putar video">
          <span aria-hidden="true">▶</span>
        </button>
      )}

      {status === 'error' && (
        <div className="vplayer-error" role="alert">
          <p>Video gagal dimuat.</p>
          <button type="button" className="btn ghost" onClick={retry}>Coba lagi</button>
        </div>
      )}
    </div>
  );
}
