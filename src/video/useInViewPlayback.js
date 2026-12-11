import { useEffect } from 'react';

// Shared across every gallery card: which videos are on screen, in the order they
// appeared. Only the first LIMIT of them play; the rest stay paused on their poster.
const visible = [];
const LIMIT = 4;

function sync() {
  visible.forEach((video, i) => {
    if (i < LIMIT) {
      if (video.preload !== 'auto') video.preload = 'auto';
      if (video.paused) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  });
}

let observer;
function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = visible.indexOf(e.target);
          if (e.isIntersecting && i === -1) visible.push(e.target);
          if (!e.isIntersecting && i !== -1) {
            visible.splice(i, 1);
            e.target.pause();
          }
        }
        sync();
      },
      { threshold: 0.35 },
    );
  }
  return observer;
}

/**
 * Plays the referenced <video> while it is on screen, at most LIMIT videos at once
 * across the page. Pass enabled = false (e.g. prefers-reduced-motion) to opt out.
 */
export default function useInViewPlayback(videoRef, enabled = true) {
  useEffect(() => {
    const video = videoRef.current;
    if (!enabled || !video || typeof IntersectionObserver === 'undefined') return;
    const io = getObserver();
    io.observe(video);
    return () => {
      io.unobserve(video);
      const i = visible.indexOf(video);
      if (i !== -1) visible.splice(i, 1);
      sync();
    };
  }, [videoRef, enabled]);
}
