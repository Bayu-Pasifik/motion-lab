# Design: Motion Lab Video

Status: Draft v1 · 2026-12-11
Pasangan dokumen: [PRD.md](PRD.md), [TASK.md](TASK.md)

## 1. Prinsip

1. **Video adalah demo kedua, bukan pengganti.** Demo hidup tetap utama di desktop. Video mengisi celah: HP, efek berat, dan kebutuhan berbagi.
2. **Satu bahasa visual.** Video memakai token yang sama dengan situs (latar `#0e0e10`, aksen `#e8ff59`, font sistem), jadi video terlihat seperti potongan dari situs.
3. **Kode terlihat.** Setiap video selalu bisa dibuka source-nya. Ini yang membedakan Motion Lab dari galeri video biasa.
4. **Hemat sampai diminta.** Tidak ada byte video yang diunduh sebelum pengguna membuka tab Video atau kartu galeri muncul di layar.

## 2. Arsitektur

```
motion-lab/
├─ video/                          # proyek HyperFrames (tidak ikut bundle Vite)
│  ├─ index.html                   # showreel (P1)
│  ├─ shared/
│  │  ├─ tokens.css                # warna, font, ukuran kanvas
│  │  ├─ frame.css                 # title card, end card, safe area
│  │  └─ helpers.js                # fakeCursor(), seededRandom(), card()
│  └─ compositions/
│     ├─ fade.html
│     ├─ magnetic-button.html
│     └─ ...                       # nama file = id efek
├─ scripts/
│  ├─ build-data.mjs               # + tulis src/data/videos.json
│  └─ render-videos.mjs            # baru: render + optimasi + poster
├─ public/videos/                  # hasil akhir, di-commit
│  ├─ fade.mp4
│  └─ fade.jpg
└─ src/
   ├─ data/videos.json             # manifest (dibuat script)
   ├─ video/
   │  ├─ index.js                  # hasVideo(), videoFor(), loadSource()
   │  ├─ VideoPlayer.jsx
   │  ├─ SourceViewer.jsx
   │  └─ useInViewPlayback.js
   └─ components/
      ├─ EffectPage.jsx            # + tab Demo/Video
      ├─ Home.jsx                  # + chip "Ada video", badge
      └─ VideoGallery.jsx          # route /video (P1)
```

### Alur data

```
video/compositions/<id>.html
        │  npm run video  (hyperframes render -c ... + ffmpeg)
        ▼
public/videos/<id>.mp4 + <id>.jpg
        │  npm run data   (atribut root komposisi + fs.stat)
        ▼
src/data/videos.json ──► hasVideo(id) ──► badge, filter, tab
video/compositions/*.html ──► import.meta.glob(?raw, lazy) ──► SourceViewer
```

### Keputusan teknis

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Tempat render | Lokal, hasil di-commit | GitHub Pages statis; CI render ditunda ke P2 |
| Format | MP4 H.264, 720p, 30 fps, CRF 28, `yuv420p`, `+faststart` | Bisa diputar di semua browser termasuk Safari; mulai diputar sebelum selesai diunduh |
| Resolusi render | Render default 1080p, lalu turunkan ke 720p dengan FFmpeg | Hasil downscale lebih tajam; file master 1080p bisa disimpan di luar repo |
| Deteksi "berubah" | Hash SHA-1 isi komposisi + `shared/*`, disimpan di `video/.render-cache.json` | Render ulang hanya yang berubah |
| Source viewer | `import.meta.glob('/video/compositions/*.html', { query: '?raw', import: 'default' })` | Tiap source jadi chunk lazy sendiri; tidak membebani bundle awal |
| Path video | Relatif: `videos/<id>.mp4` | Cocok dengan `base: './'` dan HashRouter (dokumen selalu di root) |

## 3. Desain UI

Semua komponen baru memakai class dan token yang sudah ada di `src/styles.css` (`.btn`, `.chip`, `.stage`, `.card`, `--panel`, `--line`, `--accent`, `--radius`).

### 3.1 Beranda: kartu dan filter

```
┌───────────────────────────────┐
│ TEKS                 ● live ▶ │  ← "▶" = ada video (warna --accent)
│ Kinetic Typography            │
│ teks bergerak berirama        │
│ [Ringan] [OK]                 │
└───────────────────────────────┘

Filter:  KATEGORI  (…)
         PERFORMA  (…)
         MOBILE    (…)
         TAMPIL    [Ada demo] [Ada video]   ← chip baru, perilaku sama dengan "Ada demo"
```

- Penanda video: ikon segitiga kecil + teks tersembunyi untuk screen reader ("ada video").
- Header situs dapat tautan kedua: `Katalog · Video (12)`.

### 3.2 Halaman efek: stage dengan tab

```
← Semua efek
TEKS
Kinetic Typography
teks bergerak berirama

 [ Demo hidup ]  [ Video ]                 ← role="tablist"
┌─────────────────────────────────────────┐
│                                         │
│              (stage 16:9)               │
│                                         │
└─────────────────────────────────────────┘
 ↻ Putar ulang          ⤓ Unduh MP4 · 1,2 MB · 0:06

 ▸ Source komposisi HyperFrames            ← <details>, tertutup default
   ┌───────────────────────────────────┐
   │ <div data-composition-id=...      │  [Salin source]
   └───────────────────────────────────┘

 Cara membuat / Performa / Mobile          (tetap)
 Prompt untuk Claude Code                  (tetap)
 Prompt versi video (HyperFrames)          ← baru, P1
```

Perilaku:

- Tab hanya muncul bila efek punya video. Tanpa video, tampilan sama persis dengan sekarang.
- Tab default: "Demo hidup". Untuk efek "Desktop only" di perangkat `(hover: none)`, default "Video" (F11).
- Pilihan tab disimpan di query hash (`#/efek/fade?v=video`) supaya bisa dibagikan.
- Tombol "Putar ulang" di tab Video: `currentTime = 0; play()`.
- Stage video: rasio 16:9 tetap (`aspect-ratio: 16/9`) dengan poster sebagai latar, supaya tidak ada layout shift saat video dimuat.
- Navigasi keyboard tab: panah kiri/kanan, Home/End (pola ARIA tabs).

### 3.3 Galeri `/video` (P1)

```
Video                                    12 video · 14 MB total
Semua efek Motion Lab dalam bentuk video. Klik untuk detail.

┌──────────┐ ┌──────────┐ ┌──────────┐
│ ▶ video  │ │ ▶ video  │ │ ▶ video  │      grid auto-fill minmax(320px, 1fr)
│          │ │          │ │          │
├──────────┤ ├──────────┤ ├──────────┤
│ Fade     │ │ Flip 3D  │ │ Scramble │
│ 0:06     │ │ 0:06     │ │ 0:06     │
└──────────┘ └──────────┘ └──────────┘
```

- Kartu memakai poster sampai terlihat di layar; lalu `preload` berubah dan video diputar muted loop.
- Maksimal 4 video diputar bersamaan; yang keluar dari layar di-`pause()`.
- Hover (desktop): video diputar dari awal. Reduced motion: tidak ada autoplay, hanya tombol putar.
- Klik kartu menuju halaman efek dengan `?v=video`.

### 3.4 Status

| Keadaan | Tampilan |
| --- | --- |
| Video memuat | Poster + spinner kecil di pojok (bukan menutupi seluruh stage) |
| Video gagal | Poster + pesan "Video gagal dimuat." + tombol coba lagi |
| Source memuat | Teks "Memuat source…" di dalam panel |
| Reduced motion | Poster + tombol putar besar di tengah; tidak autoplay, tidak loop otomatis |
| Salin berhasil/gagal | Sama dengan `CopyButton` yang ada ("Tersalin ✓" / "Gagal menyalin") |

### 3.5 Komponen baru

| Komponen | Props | Catatan |
| --- | --- | --- |
| `VideoPlayer` | `id`, `autoPlay`, `controls` | Membaca manifest; poster; tangani reduced motion dan error |
| `SourceViewer` | `id` | `<details>`; memanggil `loadSource(id)` saat dibuka pertama kali; `CopyButton` dipakai ulang |
| `StageTabs` | `value`, `onChange`, `hasVideo` | ARIA tabs |
| `VideoGallery` | — | Route `/video` |
| `useInViewPlayback(ref, limit)` | — | IntersectionObserver + antrian maksimal 4 |

`CopyButton` dipindah dari `EffectPage.jsx` ke `src/components/CopyButton.jsx` agar bisa dipakai bersama.

## 4. Aksesibilitas

- Video selalu `muted`; tidak ada informasi yang hanya disampaikan lewat suara.
- `<video>` diberi `aria-label="Video efek <nama>"`. Kontrol bawaan browser tetap aktif di halaman efek.
- Tidak ada konten berkedip lebih dari 3 kali per detik (penting untuk `glitch` dan `text-scramble`).
- `prefers-reduced-motion`: tidak ada autoplay di mana pun.
- Fokus terlihat (`:focus-visible` yang sudah ada) pada tab, tombol unduh, dan kartu galeri.

## 5. Desain video (komposisi HyperFrames)

### 5.1 Kanvas

- 1920×1080, 30 fps (default HyperFrames), diturunkan ke 1280×720 untuk web.
- Safe area: 96 px dari tiap tepi; tidak ada teks penting di luar area ini.
- Latar `#0e0e10`, panel `#17171a`, garis `#2a2a30`, teks `#f1f1f3`, aksen `#e8ff59`.
- Font: `system-ui` tidak konsisten antar mesin render, jadi komposisi memakai **Inter** dan **JetBrains Mono** (file `woff2` lokal di `video/shared/fonts/`) supaya render deterministik.

### 5.2 Struktur waktu (6 detik)

```
0.0 ─ 0.8 s   Title card   : nama efek + kategori, masuk dari bawah (power4.out)
0.8 ─ 5.2 s   Efek         : demonstrasi efek itu sendiri, idealnya diulang 2 kali
5.2 ─ 6.0 s   End card     : "Motion/Lab" + id efek, fade out ke latar
```

- Frame pertama dan terakhir sama-sama latar kosong, supaya loop di web terlihat mulus.
- Poster diambil di detik 2,5 (di tengah efek, bukan title card). Bila detik itu jatuh di frame transisi, komposisi bisa menentukan waktu lain dengan `<meta name="ml-poster" content="1.9" />`.
- Efek panjang (scroll, page transition) boleh 8 detik; `data-duration` mengikuti.

### 5.3 Kerangka komposisi

```html
<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="../shared/tokens.css" />
  <link rel="stylesheet" href="../shared/frame.css" />
  <script src="../shared/gsap.min.js"></script>
  <script src="../shared/helpers.js"></script>
</head>
<body>
  <div id="root" data-composition-id="magnetic-button" data-duration="6">
    <header class="title-card">
      <p class="cat">Cursor &amp; interaksi mouse</p>
      <h1>Magnetic Button</h1>
    </header>
    <main class="scene">
      <button class="demo-btn">Hubungi kami</button>
      <div class="fake-cursor"></div>
    </main>
    <footer class="end-card">Motion<span>/</span>Lab</footer>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    ML.titleCard(tl, 0);
    // ... animasi efek, posisi absolut di timeline (detik 0.8 - 5.2)
    ML.endCard(tl, 5.2);
    window.__timelines = window.__timelines || {};
    window.__timelines['magnetic-button'] = tl;
  </script>
</body>
</html>
```

Aturan:

- Timeline wajib `paused` dan didaftarkan dengan key yang sama dengan `data-composition-id` dan nama file.
- Animasikan hanya properti visual (`transform`, `opacity`, warna, `clip-path`).
- Untuk elemen yang muncul di tengah video, pakai `tl.set(...)` lalu `tl.to(...)`, bukan `fromTo` dengan `immediateRender: false`: saat timeline di-seek mundur melewati awal tween, `fromTo` menampilkan nilai `from`, sedangkan `set` mengembalikan keadaan sebelumnya.
- Keadaan awal (posisi kursor, ring klik, posisi elemen) di-set saat build dengan `gsap.set`, bukan `tl.set(..., 0)`: seek pertama ke 0 tidak menjalankan `set` di t=0.
- Teks yang berganti (URL, label) diubah lewat setter properti objek proxy (`tl.set(ui, { step: 1 })`), bukan `textContent` langsung, supaya ikut kembali saat di-seek mundur.
- Dilarang: `Math.random()` tanpa seed, `Date.now()`, `setTimeout`, `requestAnimationFrame` bebas, fetch jaringan, font atau gambar dari CDN.
- GSAP disalin ke `video/shared/` (bukan dari CDN) supaya render tetap jalan offline.

### 5.4 Helper bersama (`video/shared/helpers.js`)

| Helper | Fungsi |
| --- | --- |
| `ML.titleCard(tl, at)` / `ML.endCard(tl, at)` | Animasi pembuka dan penutup standar |
| `ML.fakeCursor(tl, el, points, at)` | Menggerakkan cursor palsu melalui titik-titik dengan ease `power2.inOut` dan sedikit overshoot; mengembalikan posisi per waktu agar efek bisa bereaksi |
| `ML.fakeScroll(tl, el, distance, at, dur)` | Mengganti scroll dengan `translateY`, lalu memanggil update efek dari `progress` |
| `ML.seeded(seed)` | PRNG (mulberry32) untuk scramble dan partikel |
| `ML.driver(tl, draw, at, dur)` | Memanggil `draw(progress)` setelah setiap render/seek timeline root selesai (bukan sebagai tween), supaya nilai yang dibaca (posisi kursor, angka) sudah final ke arah seek mana pun. Satu driver per elemen |
| `ML.track(tl, cursor, fn, at, dur)` | Memanggil `fn(x, y, progress)` dari posisi cursor palsu, untuk efek yang bereaksi ke cursor |
| `ML.click(tl, cursor, at)` | Umpan balik klik: cursor mengecil dan cincin aksen membesar |
| `ML.timeline(id)` | Membuat timeline root `paused` dan mendaftarkannya di `window.__timelines` |

### 5.5 Pola per jenis efek

| Jenis | Cara di video |
| --- | --- |
| Transisi / teks | Langsung dengan GSAP; tampilkan 2 kali dengan jeda 0,4 detik |
| Cursor / hover | `fakeCursor` mendekati target, berhenti, menjauh; efek membaca posisi cursor dari helper |
| Scroll | `fakeScroll` pada kontainer di dalam bingkai "browser" sederhana (bar atas 40 px) supaya penonton paham itu halaman yang di-scroll |
| Canvas / partikel | `driver` + `seeded` |
| Transisi halaman | Dua "halaman" mock penuh layar, transisi di tengah video |

## 6. Script render (`scripts/render-videos.mjs`)

```
npm run video                 # render yang berubah saja
npm run video -- --only fade  # satu efek
npm run video -- --draft      # cepat, kualitas rendah, tidak menulis ke public/
npm run video -- --force      # render ulang semua
```

Langkah per komposisi:

1. `npx hyperframes lint` sekali di awal; berhenti bila ada error.
2. `npx hyperframes render -c compositions/<id>.html -o .renders/<id>.mp4` dari folder `video/`.
3. FFmpeg: `-vf scale=1280:-2 -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart -an` ke `public/videos/<id>.mp4`.
4. FFmpeg: ambil frame detik 2,5, `scale=1280:-2`, kualitas JPG `-q:v 5` ke `public/videos/<id>.jpg`.
5. Cek ukuran: > 1,5 MB peringatan, > 4 MB gagal.
6. Simpan hash ke `video/.render-cache.json`.

`.renders/` (master 1080p) masuk `.gitignore`.

## 7. Prompt versi video (P1)

Dibangun oleh `buildVideoPrompt(e)` di `src/lib.js`, berdampingan dengan `buildPrompt(e)`:

```
Buat video 6 detik efek "<nama>" (<alias>) dengan HyperFrames.
Kanvas 1920x1080, 30 fps, latar #0e0e10, aksen #e8ff59.
Struktur: title card 0-0.8 s, efek 0.8-5.2 s, end card 5.2-6 s.
Root: data-composition-id="<id>" data-duration="6".
Timeline GSAP paused, daftarkan di window.__timelines["<id>"].
<untuk Desktop only>  Simulasikan cursor dengan elemen cursor palsu.
<untuk efek scroll>   Ganti scroll dengan translateY yang dikendalikan timeline.
Jangan pakai Math.random tanpa seed, Date.now, atau aset dari CDN.
Cek dokumentasi HyperFrames terbaru (Context7) sebelum menulis kode.
```
