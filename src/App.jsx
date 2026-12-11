import { useEffect } from 'react';
import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import Home from './components/Home.jsx';
import EffectPage from './components/EffectPage.jsx';
import VideoGallery from './components/VideoGallery.jsx';
import { videoList } from './video/index.js';
import { prefersReducedMotion } from './lib.js';

function useSmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis();
    let id;
    const raf = (t) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <a className="skip" href="#main">Lewati ke konten</a>
      <header className="top">
        <Link to="/" className="brand">Motion<span>/</span>Lab</Link>
        <nav className="top-nav" aria-label="Utama">
          <NavLink to="/" end>Katalog</NavLink>
          <NavLink to="/video">Video ({videoList.length})</NavLink>
        </nav>
      </header>
      <ScrollToTop />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/efek/:id" element={<EffectPage />} />
          <Route path="/video" element={<VideoGallery />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer className="foot">
        Sumber data: <code>content/katalog-efek-web.md</code>. Jalankan <code>npm run data</code> setelah mengubahnya.
      </footer>
    </>
  );
}
