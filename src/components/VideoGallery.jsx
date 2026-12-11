import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { categoryBySlug, effectById, prefersReducedMotion } from '../lib.js';
import VideoPlayer from '../video/VideoPlayer.jsx';
import useInViewPlayback from '../video/useInViewPlayback.js';
import { formatBytes, formatDuration, videoList } from '../video/index.js';

const reduced = prefersReducedMotion();
const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

function GalleryCard({ video }) {
  const e = effectById[video.id];
  const ref = useRef(null);
  useInViewPlayback(ref, !reduced);

  // Desktop: hovering restarts the clip so the effect is seen from its first frame.
  const restart = () => {
    if (reduced || !canHover || !ref.current) return;
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {});
  };

  return (
    <li>
      <Link to={`/efek/${video.id}?v=video`} className="vcard" onMouseEnter={restart} onFocus={restart}>
        <VideoPlayer
          id={video.id}
          label={e?.name ?? video.id}
          autoPlay={false}
          controls={false}
          preload="none"
          showPlayButton={false}
          videoRef={ref}
        />
        <div className="vcard-meta">
          <span className="cat">{categoryBySlug[e?.category]?.name}</span>
          <h2>{e?.name ?? video.id}</h2>
          <span className="muted">{formatDuration(video.duration)}</span>
        </div>
      </Link>
    </li>
  );
}

export default function VideoGallery() {
  const total = videoList.reduce((s, v) => s + v.bytes, 0);
  return (
    <section className="gallery">
      <Link to="/" className="back">← Semua efek</Link>
      <h1>Video</h1>
      <p className="hero-sub">
        Efek Motion Lab dalam bentuk video, dirender dari HTML + GSAP dengan HyperFrames. Klik video untuk melihat demo hidup dan source komposisinya.
      </p>
      <p className="count">{videoList.length} video · {formatBytes(total)} total</p>
      <ul className="vgrid">
        {videoList.map((v) => <GalleryCard key={v.id} video={v} />)}
      </ul>
    </section>
  );
}
