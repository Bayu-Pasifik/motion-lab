import { mobileKey } from '../lib.js';

export function PerfBadge({ value }) {
  return <span className={`badge perf-${value.toLowerCase()}`}>{value}</span>;
}

export function MobileBadge({ value }) {
  const k = mobileKey(value);
  const cls = k === 'OK' ? 'ok' : k === 'Terbatas' ? 'limited' : 'desktop';
  return <span className={`badge mob-${cls}`}>{value}</span>;
}
