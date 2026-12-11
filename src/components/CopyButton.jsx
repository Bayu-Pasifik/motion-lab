import { useEffect, useRef, useState } from 'react';

export default function CopyButton({ text, label = 'Salin prompt', className = 'btn' }) {
  const [state, setState] = useState('idle');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === 'function' ? await text() : text);
      setState('done');
    } catch {
      setState('fail');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1800);
  };

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {state === 'done' ? 'Tersalin ✓' : state === 'fail' ? 'Gagal menyalin' : label}
    </button>
  );
}
