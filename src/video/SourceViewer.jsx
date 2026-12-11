import { useState } from 'react';
import CopyButton from '../components/CopyButton.jsx';
import { loadSource } from './index.js';

/** Collapsible HyperFrames composition source. Fetched the first time it is opened. */
export default function SourceViewer({ id }) {
  const [state, setState] = useState({ status: 'idle', text: '' });

  const load = () => {
    if (state.status === 'loading' || state.status === 'ready') return;
    setState({ status: 'loading', text: '' });
    loadSource(id).then(
      (text) => setState({ status: 'ready', text }),
      () => setState({ status: 'error', text: '' }),
    );
  };

  return (
    <details className="source" onToggle={(e) => e.currentTarget.open && load()}>
      <summary>
        Source komposisi HyperFrames <code>video/compositions/{id}.html</code>
      </summary>
      <div className="source-body">
        {state.status === 'ready' && (
          <>
            <div className="source-head">
              <span className="muted">{state.text.split('\n').length} baris · HTML + GSAP</span>
              <CopyButton text={state.text} label="Salin source" />
            </div>
            <pre tabIndex={0}><code>{state.text}</code></pre>
          </>
        )}
        {state.status === 'loading' && <p className="note">Memuat source…</p>}
        {state.status === 'error' && (
          <p className="note">
            Source gagal dimuat.{' '}
            <button type="button" className="btn ghost" onClick={() => { setState({ status: 'idle', text: '' }); load(); }}>
              Coba lagi
            </button>
          </p>
        )}
      </div>
    </details>
  );
}
