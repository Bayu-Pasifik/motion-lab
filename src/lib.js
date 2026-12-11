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

// Prompt for rebuilding the effect as a HyperFrames video (same frame as Motion Lab videos).
export function buildVideoPrompt(e) {
  const scroll = e.category === 'efek-berbasis-scroll' || /scroll/i.test(`${e.name} ${e.alias} ${e.how}`);
  const lines = [
    `Buat video 6 detik efek "${e.name}" (${e.alias}) dengan HyperFrames.`,
    'Kanvas 1920x1080, 30 fps, latar #0e0e10, aksen #e8ff59, font lokal (bukan font sistem atau CDN).',
    'Struktur: title card 0-0.8 s, efek 0.8-5.2 s, end card 5.2-6 s; frame pertama dan terakhir latar kosong agar loop mulus.',
    `Root: data-composition-id="${e.id}" data-duration="6" data-width="1920" data-height="1080".`,
    `Timeline GSAP paused, daftarkan di window.__timelines["${e.id}"].`,
  ];
  if (mobileKey(e.mobile) === 'Desktop only')
    lines.push('Efek ini butuh mouse: simulasikan dengan elemen cursor palsu yang digerakkan timeline, dan hitung reaksi efek dari posisi cursor itu di setiap frame.');
  if (scroll)
    lines.push('Ganti scroll dengan nilai offset yang di-tween timeline, lalu hitung posisi elemen dari offset itu di setiap frame (di dalam bingkai browser sederhana).');
  if (e.perf === 'Berat')
    lines.push('Canvas/WebGL: gambar ulang setiap frame sebagai fungsi waktu timeline, bukan requestAnimationFrame.');
  lines.push(
    'Jangan pakai Math.random tanpa seed, Date.now, setTimeout, atau aset dari jaringan; setiap frame harus sama walau di-seek acak.',
    'Cek dokumentasi HyperFrames terbaru (Context7) sebelum menulis kode, lalu jalankan npx hyperframes lint.',
  );
  return lines.join('\n');
}
