# PRD: Motion Lab Video (HyperFrames)

Status: Draft v1 · 2026-12-11
Project: `motion-lab` (perluasan, bukan project baru)

## 1. Ringkasan

Motion Lab saat ini adalah katalog 145 efek animasi web dengan demo hidup, catatan performa/mobile, dan prompt siap salin. Fitur ini menambahkan **versi video** untuk efek-efek tersebut. Video dibuat dari komposisi HTML + GSAP dengan HyperFrames, dirender di mesin lokal menjadi MP4, lalu disajikan sebagai file statis di GitHub Pages.

Setiap efek yang punya video akan menampilkan:

1. Video hasil render (bisa diputar, di-loop, diunduh).
2. Source komposisi HyperFrames-nya (HTML + GSAP) yang bisa disalin.
3. Prompt kedua: "buat versi video efek ini dengan HyperFrames".

## 2. Masalah

- Demo hidup tidak bisa dibagikan ke luar situs. Orang yang mau menunjukkan efek ke klien atau tim harus merekam layar sendiri.
- Efek interaktif (cursor, scroll) sulit dipahami tanpa mencoba. Di HP, efek "Desktop only" tidak bisa dicoba sama sekali.
- Demo berat (WebGL, partikel) patah-patah di perangkat lemah, sehingga kesan pertama buruk.
- Belum ada contoh konkret cara membuat video motion dari kode web.

## 3. Tujuan

| Tujuan | Ukuran keberhasilan |
| --- | --- |
| Efek bisa dipahami tanpa interaksi | 100% efek "Desktop only" yang punya video menampilkan simulasi cursor/scroll di videonya |
| Efek bisa dibagikan | Tiap video punya tombol unduh dan URL file yang stabil |
| Situs tetap ringan | Bundle JS awal tidak naik lebih dari 5 KB gzip; video dan source dimuat lazy |
| Tetap gratis dan statis | Deploy tetap GitHub Pages tanpa server; total `public/videos` di bawah 150 MB |
| Belajar HyperFrames | Tiap video menampilkan source komposisinya dan prompt HyperFrames |

## 4. Bukan tujuan (v1)

- Render video di browser atau di server. Semua render terjadi lokal oleh maintainer.
- Editor video atau kustomisasi video oleh pengunjung.
- Video untuk semua 145 efek. v1 menargetkan 12 efek pilihan.
- Audio. Semua video tanpa suara.
- Render otomatis di CI (dicatat sebagai pengembangan lanjutan).

## 5. Pengguna

- **Frontend developer** yang mencari referensi efek dan ingin menyalin prompt atau kode.
- **Desainer / motion designer** yang ingin melihat efek tanpa membuka devtools, dan mengunduh video untuk moodboard atau presentasi ke klien.
- **Pengunjung di HP** yang tidak bisa mencoba efek berbasis mouse.
- **Maintainer** (pemilik repo) yang menambah video baru secara berkala.

## 6. User stories

1. Sebagai pengunjung, saya melihat penanda "Video" di kartu efek, supaya tahu efek mana yang punya video.
2. Sebagai pengunjung, saya bisa menyaring katalog ke "Ada video".
3. Sebagai pengunjung di halaman efek, saya bisa beralih antara "Demo hidup" dan "Video".
4. Sebagai pengunjung di HP, tab "Video" terbuka lebih dulu untuk efek "Desktop only".
5. Sebagai pengunjung, saya bisa mengunduh MP4.
6. Sebagai developer, saya bisa melihat dan menyalin source komposisi HyperFrames.
7. Sebagai developer, saya bisa menyalin prompt "buat versi video" untuk Claude Code.
8. Sebagai pengunjung, saya bisa membuka halaman `/video` yang berisi semua video dalam satu galeri.
9. Sebagai pengguna yang mengaktifkan `prefers-reduced-motion`, video tidak autoplay; saya melihat poster dan tombol putar.
10. Sebagai maintainer, saya menambah video baru dengan membuat satu file komposisi lalu menjalankan satu perintah.

## 7. Kebutuhan fungsional

### P0 (wajib v1)

- **F1. Folder komposisi.** `video/compositions/<effect-id>.html`, satu file per efek. Nama file sama dengan id efek di `effects.json`.
- **F2. Template bersama.** Semua komposisi memakai token visual dan struktur waktu yang sama (lihat DESIGN.md §5).
- **F3. Script render.** `npm run video` merender semua komposisi yang berubah, lalu mengoptimasi hasilnya:
  - MP4 H.264 720p, 30 fps, `+faststart`, tanpa audio.
  - Poster JPG dari frame yang mewakili efek.
  - Output ke `public/videos/<id>.mp4` dan `public/videos/<id>.jpg`.
  - Opsi `--only <id>` dan `--draft`.
- **F4. Manifest.** `npm run data` juga menulis `src/data/videos.json` berisi `id`, `duration`, `bytes`, `width`, `height`, `poster`, `v` (potongan hash render untuk cache-busting). Script memberi peringatan untuk video yang id-nya tidak cocok dengan efek mana pun, dan untuk komposisi yang belum dirender.
- **F5. Halaman efek.** Panggung (stage) punya tab "Demo hidup" dan "Video" bila video tersedia. Ada tombol unduh MP4 dan ukurannya.
- **F6. Source viewer.** Panel "Source komposisi" yang bisa dibuka-tutup, dengan tombol salin. Source dimuat lazy (`import.meta.glob` + `?raw`).
- **F7. Penanda dan filter.** Badge "Video" di kartu; chip filter "Ada video" di beranda.
- **F8. Aksesibilitas dan hemat data.** Video `muted playsInline loop`, `preload="metadata"` di halaman efek, `preload="none"` di galeri. Tidak autoplay bila `prefers-reduced-motion` aktif.

### P1

- **F9. Galeri `/video`.** Grid semua video. Video hanya diputar saat terlihat di layar (IntersectionObserver) dan maksimal 4 diputar bersamaan.
- **F10. Prompt HyperFrames.** Prompt kedua di halaman efek untuk membuat versi video efek tersebut.
- **F11. Default tab cerdas.** Untuk efek "Desktop only" di perangkat sentuh, tab Video terbuka lebih dulu.
- **F12. Showreel.** Satu video gabungan sekitar 30 detik di hero beranda, dirender dari `video/index.html`.

### P2 (nanti)

- Render di GitHub Actions (Node 22.19+, FFmpeg, Chrome headless) dengan cache per hash komposisi.
- Varian 9:16 untuk Reels/TikTok.
- Video disimpan di GitHub Releases bila total melewati 150 MB.

## 8. Kebutuhan non-fungsional

- **Ukuran:** target ≤ 1,5 MB per video 6 detik; batas keras 4 MB. Poster ≤ 60 KB.
- **Performa:** LCP beranda tidak berubah. Video tidak dimuat sebelum tab Video dibuka atau kartu galeri terlihat.
- **Kompatibilitas:** Chrome, Firefox, Safari (iOS 16+). H.264 baseline/main agar bisa diputar di Safari.
- **Deploy:** tetap `base: './'` dan HashRouter. Path video relatif (`videos/<id>.mp4`).
- **Determinisme:** komposisi tidak memakai `Math.random()` tanpa seed, `Date.now()`, atau fetch jaringan, supaya render ulang menghasilkan video yang sama.

## 9. Batasan teknis

- HyperFrames butuh Node.js 22.19+ dan FFmpeg (keduanya sudah ada di mesin dev: Node 22.22, FFmpeg 9.0).
- Komposisi wajib punya root `data-composition-id` dan `data-duration`, serta timeline GSAP yang `paused` dan didaftarkan ke `window.__timelines[<id>]`.
- Efek interaktif (cursor, scroll, drag) tidak bisa direkam langsung. Komposisi harus **mensimulasikan** input: cursor palsu yang digerakkan timeline, atau scroll yang diganti translate.
- Efek WebGL dan canvas harus bisa di-seek per frame (digambar sebagai fungsi waktu timeline, bukan `requestAnimationFrame` bebas).
- GitHub: maksimal 100 MB per file, situs Pages sebaiknya di bawah 1 GB.

## 10. Cakupan v1: 12 efek

Dipilih supaya mewakili semua kategori dan memprioritaskan efek yang sulit dicoba di HP.

| # | id | Kategori | Alasan |
| --- | --- | --- | --- |
| 1 | `fade` | Transisi dasar | Paling sederhana; jadi template acuan |
| 2 | `flip-3d` | Transisi dasar | Uji transform 3D di render |
| 3 | `stacking-cards` | Scroll | Scroll disimulasikan |
| 4 | `horizontal-scroll-pinned` | Scroll | Scroll disimulasikan |
| 5 | `text-scramble` | Teks | Uji randomness dengan seed |
| 6 | `kinetic-typography` | Teks | Contoh terbaik untuk video |
| 7 | `magnetic-button` | Cursor | Desktop only; cursor palsu |
| 8 | `image-trail` | Cursor | Desktop only; cursor palsu |
| 9 | `particle-burst` | Partikel | Canvas yang bisa di-seek |
| 10 | `card-fan` | Layout | Komponen |
| 11 | `page-transition-curtain` | Transisi halaman | Transisi penuh layar |
| 12 | `number-count-up` | CSS murni | Angka mengikuti timeline |

## 11. Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Repo membengkak karena MP4 | Clone lambat, mendekati batas | Batas ukuran per file di script; P2 pindah ke Releases |
| Simulasi cursor terlihat kaku | Video tidak meyakinkan | Path cursor dengan ease dan sedikit overshoot; satu helper bersama |
| Efek canvas tidak deterministik | Frame loncat atau berbeda tiap render | Gambar sebagai fungsi `progress`; pakai PRNG dengan seed |
| CLI HyperFrames berubah | Script render rusak | Kunci versi `hyperframes` di `devDependencies`; jalankan `npx hyperframes doctor` di awal script |
| Video autoplay menguras baterai di galeri | Keluhan pengguna HP | Putar hanya yang terlihat, maksimal 4 |

## 12. Keputusan (sebelumnya pertanyaan terbuka)

Diputuskan 2026-12-11 sebagai default; bisa diubah nanti.

1. **Watermark:** tidak ada watermark di pojok. Nama "Motion/Lab" cukup tampil di end card.
2. **Resolusi:** hanya 720p, baik untuk diputar maupun diunduh. Master 1080p disimpan lokal di `video/.renders/` dan tidak di-commit.
3. **Showreel:** ditaruh di bawah hero beranda. Animasi teks hero yang sekarang tetap dipakai.
