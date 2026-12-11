# TASK: Motion Lab Video

Status: Draft v1 · 2026-12-11
Pasangan dokumen: [PRD.md](PRD.md), [DESIGN.md](DESIGN.md)

Format: `[ ]` belum, `[x]` selesai. Kode F mengacu ke kebutuhan di PRD §7. Estimasi dalam jam kerja.

## Fase 0: Persiapan (± 2 jam)

- [x] **T0.1** Pasang `hyperframes` sebagai `devDependency` dengan versi terkunci. Jalankan `npx hyperframes doctor` dan pastikan lolos (Node 22.19+, FFmpeg, Chrome).
- [x] **T0.2** Buat branch `feat/video`.
- [x] **T0.3** Tambah ke `.gitignore`: `video/.renders/`, `video/renders/`.
- [x] **T0.4** Putuskan pertanyaan terbuka PRD §12 (watermark, 1080p unduhan, posisi showreel).

## Fase 1: Fondasi video (± 6 jam) · F1, F2

- [x] **T1.1** Buat `video/shared/tokens.css`: ukuran kanvas, warna, Inter lokal (`video/shared/fonts/`).
- [x] **T1.2** Buat `video/shared/frame.css`: title card, end card, safe area 96 px, bingkai "browser" untuk efek scroll.
- [x] **T1.3** Salin `gsap.min.js` (versi sama dengan `package.json`) ke `video/shared/`.
- [x] **T1.4** Buat `video/shared/helpers.js`: `titleCard`, `endCard`, `fakeCursor`, `fakeScroll`, `seeded`, `driver`.
- [x] **T1.5** Buat komposisi acuan `video/compositions/fade.html`. Cek di `npx hyperframes preview` bahwa seek bolak-balik menghasilkan frame yang sama.
- [x] **T1.6** Render manual `fade` ke MP4; cek loop mulus (frame awal = frame akhir) dan font benar. Hasil: 6,0 detik, render ± 9 detik, dua render berturut-turut identik per frame (framemd5 sama). Catatan: `hyperframes snapshot` pada satu file komposisi tidak memuat `../shared/*`, jadi verifikasi visual memakai `render -c` lalu ambil frame dengan FFmpeg.

Selesai bila: `fade.mp4` terlihat sama dengan desain §5.2 dan `npx hyperframes lint` tanpa error.

## Fase 2: Pipeline render dan data (± 5 jam) · F3, F4

- [x] **T2.1** Buat `scripts/render-videos.mjs`: lint, render per komposisi, optimasi FFmpeg (720p, CRF 28, `yuv420p`, `+faststart`, tanpa audio), poster JPG detik 2,5.
- [x] **T2.2** Tambah cache hash (`video/.render-cache.json`) dan opsi `--only`, `--draft`, `--force`.
- [x] **T2.3** Cek ukuran: peringatan > 1,5 MB, gagal > 4 MB.
- [x] **T2.4** Tambah script `"video": "node scripts/render-videos.mjs"` ke `package.json`.
- [x] **T2.5** Perluas `scripts/build-data.mjs`: pindai `public/videos/*.mp4`, tulis `src/data/videos.json`. Diubah dari rencana: tidak memakai `ffprobe`. Durasi dan rasio dibaca dari root komposisi (`data-duration`, `data-width`, `data-height`), jadi build di CI tidak butuh FFmpeg dan hasilnya sama di semua mesin.
- [x] **T2.6** Peringatan di `build-data.mjs`: video tanpa efek yang cocok, dan komposisi yang belum dirender.

Selesai bila: `npm run video && npm run build` menghasilkan `dist/videos/fade.mp4` dan `videos.json` berisi entri `fade`. Build CI tetap jalan tanpa HyperFrames.

## Fase 3: UI halaman efek (± 6 jam) · F5, F6, F8

- [x] **T3.1** Pindahkan `CopyButton` ke `src/components/CopyButton.jsx`.
- [x] **T3.2** Buat `src/video/index.js`: `hasVideo(id)`, `videoFor(id)` (path relatif, ukuran, durasi), `loadSource(id)` lewat `import.meta.glob` + `?raw`.
- [x] **T3.3** Buat `VideoPlayer.jsx`: poster, `muted playsInline loop`, `preload="metadata"`, status memuat/gagal, reduced motion (tanpa autoplay).
- [x] **T3.4** Buat `StageTabs` dengan pola ARIA tabs (panah, Home/End).
- [x] **T3.5** Integrasikan ke `EffectPage.jsx`: tab hanya muncul bila ada video; state tab di query `?v=video`; tombol "Putar ulang" berfungsi di kedua tab.
- [x] **T3.6** Tombol "Unduh MP4" dengan ukuran file dan durasi (`download` attribute).
- [x] **T3.7** `SourceViewer.jsx`: `<details>` tertutup, muat source saat pertama dibuka, tombol salin.
- [x] **T3.8** Gaya baru di `styles.css` memakai token yang ada; `aspect-ratio: 16/9` pada stage video.

Selesai bila: halaman `#/efek/fade` bisa berpindah tab, video diputar, source bisa disalin, dan efek tanpa video tidak berubah sama sekali.

## Fase 4: Beranda (± 2 jam) · F7

- [x] **T4.1** Badge "▶" di kartu (dengan teks `sr-only` "ada video").
- [x] **T4.2** Chip filter "Ada video" di grup "Lainnya" (nama grup yang sudah ada), digabung dengan logika filter yang ada; masuk ke `reset()`.
- [x] **T4.3** Statistik hero: tambah jumlah video.

## Fase 5: Konten 11 efek lainnya (± 16 jam)

Urutan dari yang paling mudah. Tiap efek: tulis komposisi, preview, `npm run video -- --only <id>`, cek di situs.

- [x] **T5.1** `flip-3d`
- [x] **T5.2** `number-count-up`
- [x] **T5.3** `kinetic-typography`
- [x] **T5.4** `text-scramble` (pakai `seeded`; cek tidak berkedip > 3 kali/detik)
- [x] **T5.5** `card-fan`
- [x] **T5.6** `page-transition-curtain`
- [x] **T5.7** `magnetic-button` (`fakeCursor`)
- [x] **T5.8** `image-trail` (`fakeCursor`, gambar lokal)
- [x] **T5.9** `stacking-cards` (`fakeScroll`, bingkai browser)
- [x] **T5.10** `horizontal-scroll-pinned` (`fakeScroll`)
- [x] **T5.11** `particle-burst` (`driver` + `seeded`)

Selesai bila: 12 video ada, total `public/videos` ≤ 25 MB, tiap video ≤ 4 MB.

## Fase 6: P1 (± 8 jam) · F9 – F12

- [x] **T6.1** `useInViewPlayback` (IntersectionObserver, maksimal 4 video aktif).
- [x] **T6.2** Route `/video` + `VideoGallery.jsx`; tautan di header `Katalog · Video (n)`.
- [x] **T6.3** `buildVideoPrompt(e)` di `src/lib.js` + blok prompt kedua di halaman efek.
- [x] **T6.4** Default tab Video untuk efek "Desktop only" di `(hover: none)`.
- [x] **T6.5** Showreel `video/index.html` (± 30 detik, potongan dari 12 efek) dan penempatannya di beranda sesuai keputusan T0.4.

## Fase 7: QA dan rilis (± 4 jam)

- [x] **T7.1** Uji browser: Chrome, Firefox, Safari iOS (autoplay muted, `playsInline`, unduh). Hasil: Chromium, Firefox, dan WebKit (Playwright, Windows) memutar video, atribut unduh benar, galeri memutar maksimal 4, tanpa error console. Emulasi HP (Chromium, `isMobile`) lolos. **Belum diuji di Safari iOS asli.**
- [x] **T7.2** Uji `prefers-reduced-motion` di beranda, halaman efek, dan galeri. Hasil: tidak ada autoplay di ketiganya; showreel menampilkan kontrol; halaman efek menampilkan tombol putar tanpa loop.
- [x] **T7.3** Lighthouse beranda sebelum dan sesudah: LCP dan ukuran JS awal tidak naik lebih dari 5 KB gzip. Patokan sebelum fitur video: `index-*.js` 394,31 KB, gzip 127,17 KB. Hasil (Playwright Chromium, jaringan 1,6 Mbps + latency 150 ms, CPU 4x, median 3 run; bukan Lighthouse): JS awal 131,41 KB gzip (+4,24 KB). LCP desktop `main` 1324 ms vs fitur 1380 ms; HP 1612 vs 1648 ms. Temuan: poster showreel sempat menjadi elemen LCP (1920 ms); diperbaiki dengan placeholder sampai interaksi pertama.
- [x] **T7.4** Uji jaringan lambat (Fast 3G): tidak ada request video sebelum tab Video dibuka. Hasil (1,6 Mbps + 150 ms): beranda dan tab Demo hidup tanpa request media; tab Video memuat 1 poster + 1 MP4; galeri memuat poster semua kartu dan MP4 hanya untuk kartu yang terlihat (maksimal 4, ditambah kartu yang di-hover).
- [x] **T7.5** Uji keyboard: tab, panel source, tombol unduh, kartu galeri. Hasil: urutan Tab wajar dengan fokus terlihat, panah/Home/End di tab berfungsi, panel source terbuka dengan Enter. Temuan: dua tombol bernama "Salin prompt" (sudah diperbaiki).
- [x] **T7.6** Perbarui `README.md`: bagian "Video" (cara menambah komposisi, `npm run video`, kebutuhan Node/FFmpeg).
- [x] **T7.7** Merge ke `main`; pastikan workflow Pages sukses dan video bisa diputar di URL produksi. Hasil: merge 6eaf24b, workflow Pages (build + deploy) sukses; di produksi video efek dan galeri diputar di Chromium dan Firefox tanpa error, showreel.mp4 tersaji sebagai `video/mp4`.

## Ringkasan estimasi

| Fase | Jam |
| --- | --- |
| 0 Persiapan | 2 |
| 1 Fondasi video | 6 |
| 2 Pipeline | 5 |
| 3 UI halaman efek | 6 |
| 4 Beranda | 2 |
| 5 Konten | 16 |
| 6 P1 | 8 |
| 7 QA | 4 |
| **Total** | **± 49** |

MVP yang sudah bisa di-deploy = Fase 0–4 + 1 video (`fade`), sekitar 21 jam.

## Nanti (P2)

- Render di GitHub Actions dengan cache per hash komposisi.
- Varian 9:16 untuk Reels/TikTok.
- Pindahkan video ke GitHub Releases bila total > 150 MB.
- Tambah video untuk efek lain secara bertahap.
