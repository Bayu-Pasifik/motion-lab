import data from './data/effects.json';

export const { categories, effects } = data;
export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
export const effectById = Object.fromEntries(effects.map((e) => [e.id, e]));

export const PERF = ['Ringan', 'Sedang', 'Berat'];
export const MOBILE = ['OK', 'Terbatas', 'Desktop only'];

// "Terbatas (hanya mobile)" -> "Terbatas"
export const mobileKey = (m) => (m.startsWith('Terbatas') ? 'Terbatas' : m);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const perfNote = {
  Ringan: 'Hanya transform / opacity; aman di perangkat apa pun.',
  Sedang: 'Memicu repaint atau banyak elemen; uji di perangkat menengah.',
  Berat: 'Canvas / WebGL / video; wajib uji di mobile dan siapkan cadangan.',
};
const mobileNote = {
  OK: 'Jalan normal di layar sentuh.',
  Terbatas: 'Perlu penyesuaian di mobile (kurangi layer, kecilkan resolusi).',
  'Desktop only': 'Bergantung pada mouse; di mobile ganti versi statis atau tap.',
};
export const describePerf = (p) => perfNote[p] ?? '';
export const describeMobile = (m) => mobileNote[mobileKey(m)] ?? '';

export function buildPrompt(e) {
  const lines = [
    `Buat efek "${e.name}" (${e.alias}) untuk situs web.`,
    `Cara membuat: ${e.how}.`,
    `Performa: ${e.perf}. Mobile: ${e.mobile}.`,
    /gsap/i.test(e.how)
      ? 'Bungkus animasi GSAP dalam gsap.context() dan panggil ctx.revert() saat unmount.'
      : 'Bersihkan listener, timer, dan requestAnimationFrame saat komponen unmount.',
    'Hormati prefers-reduced-motion: jika aktif, tampilkan keadaan akhir tanpa animasi.',
  ];
  if (mobileKey(e.mobile) === 'Desktop only')
    lines.push('Nonaktifkan di layar sentuh (@media (hover: none)) dan sediakan versi statis.');
  if (mobileKey(e.mobile) === 'Terbatas')
    lines.push('Turunkan resolusi / jumlah elemen di mobile agar tetap 60 fps.');
  if (e.perf === 'Berat') lines.push('Muat modul berat secara lazy dan sediakan fallback bila gagal.');
  lines.push('Cek dokumentasi library terbaru (Context7) sebelum menulis kode.');
  return lines.join('\n');
}
