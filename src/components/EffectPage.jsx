import { Component, Suspense, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  buildPrompt,
  buildVideoPrompt,
  categoryBySlug,
  describeMobile,
  describePerf,
  effectById,
  effects,
  mobileKey,
} from '../lib.js';
import { demoFor } from '../demos/index.jsx';
import { PerfBadge, MobileBadge } from './Badge.jsx';
import CopyButton from './CopyButton.jsx';
import StageTabs from '../video/StageTabs.jsx';
import VideoPlayer from '../video/VideoPlayer.jsx';
import SourceViewer from '../video/SourceViewer.jsx';
import { formatBytes, formatDuration, hasVideo, videoFor } from '../video/index.js';

const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

class DemoBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.error('Demo gagal dimuat', err); }
  render() {
    return this.state.failed ? <p className="note center-abs">Demo gagal dimuat. Coba putar ulang atau muat ulang halaman.</p> : this.props.children;
  }
}

export default function EffectPage() {
  const { id } = useParams();
  const e = effectById[id];
  const [run, setRun] = useState(0);
  const [params, setParams] = useSearchParams();

  if (!e) {
    return (
      <section className="detail">
        <p>Efek tidak ditemukan.</p>
        <Link to="/" className="back">← Semua efek</Link>
      </section>
    );
  }

  const Demo = demoFor(e.id);
  const withVideo = hasVideo(e.id);
  const video = videoFor(e.id);
  // Mouse-only effects cannot be tried on a touch screen, so their video opens first there.
  const defaultTab = withVideo && mobileKey(e.mobile) === 'Desktop only' && isTouch ? 'video' : 'live';
  const asked = params.get('v');
  const tab = withVideo && (asked === 'video' || asked === 'live') ? asked : defaultTab;
  const setTab = (t) => {
    const next = new URLSearchParams(params);
    if (t === defaultTab) next.delete('v');
    else next.set('v', t);
    setParams(next, { replace: true });
  };
  const tabs = [
    { value: 'live', label: 'Demo hidup' },
    { value: 'video', label: 'Video' },
  ];
  const i = effects.findIndex((x) => x.id === e.id);
  const prev = effects[i - 1];
  const next = effects[i + 1];
  const prompt = buildPrompt(e);
  const videoPrompt = buildVideoPrompt(e);

  return (
    <article className="detail">
      <Link to="/" className="back">← Semua efek</Link>
      <p className="cat">{categoryBySlug[e.category]?.name}</p>
      <h1>{e.name}</h1>
      <p className="alias">{e.alias}</p>

      <section className="stage-wrap" aria-label="Demo">
        {withVideo && <StageTabs tabs={tabs} value={tab} onChange={setTab} idBase={`stage-${e.id}`} />}

        {tab === 'video' ? (
          <div
            className="stage stage-video"
            role="tabpanel"
            id={`stage-${e.id}-panel-video`}
            aria-labelledby={`stage-${e.id}-tab-video`}
          >
            <VideoPlayer key={e.id} id={e.id} label={e.name} restartKey={run} />
          </div>
        ) : Demo ? (
          <div
            className="stage"
            {...(withVideo && { role: 'tabpanel', id: `stage-${e.id}-panel-live`, 'aria-labelledby': `stage-${e.id}-tab-live` })}
          >
            <DemoBoundary key={run}>
              <Suspense fallback={<p className="note center-abs">Memuat demo…</p>}>
                <Demo />
              </Suspense>
            </DemoBoundary>
          </div>
        ) : (
          <div className="stage empty-stage">
            <p>Demo untuk efek ini belum dibuat.</p>
            <small>Status di katalog: {e.status}</small>
          </div>
        )}

        {(tab === 'video' || Demo) && (
          <div className="stage-actions">
            <button type="button" className="btn ghost" onClick={() => setRun((n) => n + 1)}>
              ↻ Putar ulang
            </button>
            {tab === 'video' && (
              <a className="btn ghost" href={video.src} download={video.download}>
                ⤓ Unduh MP4 <span className="muted">· {formatBytes(video.bytes)} · {formatDuration(video.duration)}</span>
              </a>
            )}
          </div>
        )}
      </section>

      {withVideo && <SourceViewer key={e.id} id={e.id} />}

      <dl className="facts">
        <div>
          <dt>Cara membuat</dt>
          <dd>{e.how}</dd>
        </div>
        <div>
          <dt>Performa</dt>
          <dd><PerfBadge value={e.perf} /> <span>{describePerf(e.perf)}</span></dd>
        </div>
        <div>
          <dt>Mobile</dt>
          <dd><MobileBadge value={e.mobile} /> <span>{describeMobile(e.mobile)}</span></dd>
        </div>
      </dl>

      <section className="prompt">
        <div className="prompt-head">
          <h2>Prompt untuk Claude Code</h2>
          <CopyButton text={prompt} />
        </div>
        <pre>{prompt}</pre>
      </section>

      <section className="prompt prompt-video">
        <div className="prompt-head">
          <h2>Prompt versi video (HyperFrames)</h2>
          <CopyButton text={videoPrompt} label="Salin prompt video" />
        </div>
        <pre>{videoPrompt}</pre>
      </section>

      <nav className="pager" aria-label="Efek lain">
        {prev ? <Link to={`/efek/${prev.id}`}>← {prev.name}</Link> : <span />}
        {next ? <Link to={`/efek/${next.id}`}>{next.name} →</Link> : <span />}
      </nav>
    </article>
  );
}
