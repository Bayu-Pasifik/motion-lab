# Motion Lab: Katalog Efek Animasi & Transisi Web

Daftar semua efek yang sudah dibahas di chat, ditambah efek lain yang belum dibahas. Dibuat sebagai bahan menyusun prompt untuk Claude Code.

**Keterangan status**

- **Demo**: sudah dicoba interaktif di chat
- **Kode**: sudah ada contoh kode di chat, belum didemokan
- **Baru**: belum dibahas sama sekali

**Keterangan performa**

- **Ringan**: hanya `transform` / `opacity`, aman di perangkat apa pun
- **Sedang**: memicu repaint, filter, atau banyak elemen; uji di perangkat menengah
- **Berat**: canvas besar, WebGL, video, atau ratusan elemen; wajib uji di mobile dan siapkan cadangan

**Keterangan mobile**

- **OK**: jalan normal di layar sentuh
- **Terbatas**: jalan, tapi perlu penyesuaian (kurangi layer, kecilkan resolusi, atau perilaku iOS berbeda)
- **Desktop only**: bergantung pada mouse / hover; di mobile ganti dengan versi statis atau sentuh

---

## 1. Transisi dasar

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Fade | Opacity transition, crossfade | CSS `opacity`, Framer Motion, GSAP | Ringan | OK | Demo |
| Slide | Translate transition | `translateX/Y`, Framer Motion `x` | Ringan | OK | Demo |
| Scale / zoom | Zoom in/out | `scale` + `opacity` | Ringan | OK | Demo |
| Blur | Blur-in, blur-out | CSS `filter: blur()` | Sedang | OK | Demo |
| Rotate + scale | Spin-in | `rotate` + `scale` | Ringan | OK | Demo |
| Skew slide | Skewed slide | `translateX` + `skewX` | Ringan | OK | Demo |
| Flip 3D | Card flip, rotateY transition | `rotateY` + `perspective` | Ringan | OK | Demo |
| Curtain / panel wipe | Panel transition, overlay wipe | Panel `fixed` menutup layar lalu terbuka | Ringan | OK | Demo |
| Mask gradient | Soft wipe, mask reveal | CSS `mask-image` + `mask-position` | Sedang | OK | Demo |
| Crossfade blend | Blend transition | CSS `mix-blend-mode` | Sedang | OK | Kode |
| Background color transition | Color shift | Animasi `backgroundColor` | Ringan | OK | Demo |
| Morph SVG path | Shape morph | Animasi atribut `d`, GSAP MorphSVG | Sedang | OK | Kode |
| Stagger | Cascade, muncul berurutan | GSAP `stagger`, Framer `staggerChildren` | Ringan | OK | Demo |
| Mosaic grid transition | Tile / pixel transition | GSAP `stagger: { grid, from: "center" }` | Sedang | OK | Demo |
| Image slice transition | Blinds, strip transition | Strip digeser berurutan | Sedang | OK | Demo |
| Dissolve noise | Pixel / noise dissolve | Canvas, atau shader WebGL dengan noise texture | Berat | Terbatas | Demo |
| Circle reveal | Expanding circle | Lingkaran di-`scale` sampai menutup layar | Ringan | OK | Demo |
| Split doors | Door reveal, panel reveal | Dua panel bergeser berlawanan | Ringan | OK | Demo |
| Scale-down reveal | Zoom-out + radius | `scale` turun + `borderRadius` naik | Ringan | OK | Demo |
| Page peel | Page curl, corner peel | Sudut CSS melipat; buku asli pakai `page-flip` / `turn.js` | Sedang | OK | Demo |
| Shared element | Hero, FLIP, `layoutId` | Framer Motion `layoutId`, GSAP Flip, View Transitions API | Sedang | OK | Demo |
| View Transitions API | Native browser transition | `document.startViewTransition()` + `::view-transition-*`; cek dukungan browser | Ringan | OK | Kode |

---

## 2. Efek berbasis scroll

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Layered parallax | Parallax scrolling | Layer bergerak berbeda kecepatan, GSAP / `useScroll` | Sedang | OK | Demo |
| Horizontal scroll (pinned) | Pin + scrub | ScrollTrigger `pin` + `scrub` | Sedang | OK | Demo |
| Zoom through | Infinite zoom | `scale` besar + layer berikutnya masuk | Sedang | OK | Demo |
| Z-axis fly-through | Depth tunnel, camera fly-through | `preserve-3d` + animasi `z`, atau Three.js | Berat | Terbatas | Demo |
| Stacking cards | Sticky card stack, section stacking | Kartu / section naik menumpuk, yang lama mengecil | Ringan | OK | Demo |
| Sticky scroll reveal | Sticky storytelling | Teks tetap, gambar berganti per langkah | Ringan | OK | Demo |
| Scrollytelling | Scroll narrative | Pin + langkah dipicu `onEnter` | Sedang | OK | Demo |
| Scroll snap | Fullpage sections | CSS `scroll-snap-type` atau ScrollTrigger `snap` | Ringan | OK | Demo |
| Smooth scroll | Inertia scroll | Lenis, atau GSAP ScrollSmoother; di layar sentuh biarkan scroll native | Ringan | OK | Demo |
| Scroll progress indicator | Reading progress | `useScroll`, atau ScrollTrigger `onUpdate` | Ringan | OK | Demo |
| Image sequence scrubbing | Frame sequence scroll | Frame (WebP) digambar ke `<canvas>`, indeks dari scroll; kecilkan resolusi dan jumlah frame untuk mobile | Berat | Terbatas | Demo |
| Video scrubbing + teks overlay | Scroll-driven video | `video.currentTime` dari scroll; video perlu keyframe rapat; iOS tidak andal | Berat | Terbatas | Demo |
| SVG path drawing | Line draw | `stroke-dashoffset` dari scroll | Ringan | OK | Demo |
| Text on path | Curved text | SVG `<textPath>` + `startOffset` | Ringan | OK | Demo |
| Curved wheel scroll | Wheel picker, cylinder scroll | `rotateX` + `translateY` per item | Sedang | OK | Demo |
| Kamera orbit 3D | Orbit camera scroll | CSS 3D `rotateY` atau Three.js | Sedang | Terbatas | Demo |
| Kubus / objek 3D mengikuti scroll | Scroll-driven 3D object | CSS 3D, atau R3F + Drei `ScrollControls` | Berat | Terbatas | Demo |
| Perspective tilt reveal | 3D tilt reveal | `rotateX` ke datar + `perspective` | Ringan | OK | Demo |
| Skew marquee | Velocity marquee | `skewX` dari `self.getVelocity()` | Ringan | OK | Demo |
| Counter | Number count-up | Objek proxy + `onUpdate` | Ringan | OK | Demo |

> Parallax berbasis mouse (parallax tilt) ada di bagian Cursor sebagai "Mouse parallax".

---

## 3. Teks

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Text reveal | Split text reveal | Per huruf / baris `y` + `overflow: hidden` | Ringan | OK | Demo |
| Word highlight on scroll | Text fill on scroll | Opacity per kata dengan scrub | Ringan | OK | Demo |
| Text mask reveal | Text window, background-clip text | CSS `background-clip: text` | Ringan | OK | Demo |
| Kinetic typography | Wave text, scroll-driven type | SplitText + scrub per huruf | Sedang | OK | Demo |
| Text scramble | Text decode, hacker text | GSAP ScrambleTextPlugin atau fungsi manual | Ringan | OK | Demo |
| Glitch RGB split | Chromatic aberration | `text-shadow` + animasi acak | Sedang | OK | Demo |
| Split-flap board | Flip board, Solari board | `scaleY` / `rotateX` per karakter | Sedang | OK | Demo |
| Odometer | Number roller | Kolom digit `translateY` | Ringan | OK | Demo |
| Infinite marquee | Looping ticker | GSAP `horizontalLoop`, atau ticker manual | Ringan | OK | Demo |
| Marquee dua arah | Direction-reverse marquee | Kecepatan berbalik saat hover / scroll | Ringan | OK | Demo |

---

## 4. Cursor & interaksi mouse

Hampir semua efek di bagian ini bergantung pada mouse. Di layar sentuh, ganti dengan versi statis atau interaksi tap / drag.

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Magnetic button | Magnetic effect | `gsap.quickTo` menarik tombol ke kursor | Ringan | Desktop only | Demo |
| Cursor follower | Custom cursor | Elemen mengikuti mouse dengan jeda | Ringan | Desktop only | Demo |
| Cursor blend mode | Difference cursor | CSS `mix-blend-mode: difference` | Sedang | Desktop only | Demo |
| Spotlight reveal | Flashlight reveal | CSS `mask-image: radial-gradient` + posisi mouse | Sedang | Desktop only | Demo |
| Mouse parallax | Cursor parallax, parallax tilt | Layer bergerak berlawanan mouse; di mobile ganti gyroscope | Ringan | Desktop only | Demo |
| Tilt card 3D | Hover tilt | `rotateX/Y` dari posisi mouse | Ringan | Desktop only | Demo |
| Image trail | Cursor trail | Pool elemen muncul lalu memudar | Sedang | Desktop only | Demo |
| Hover preview list | Hover image reveal | Preview mengikuti kursor, berubah per item | Ringan | Desktop only | Demo |
| Cursor magnet grid | Attract particles | Canvas, titik tertarik ke kursor | Berat | Desktop only | Demo |
| Dot grid repel | Interactive dot grid | Canvas, titik menjauh dari kursor | Berat | Desktop only | Demo |
| Elastic string | Rubber band line | SVG path `Q` + GSAP `elastic` | Ringan | Terbatas | Demo |
| Before / after slider | Image comparison | Lebar layer atas diatur pointer | Ringan | OK | Demo |
| Draggable + inertia | Throw physics | GSAP Draggable + InertiaPlugin, Framer `drag` | Ringan | OK | Demo |

---

## 5. Cairan, partikel, dan fisika

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Gooey metaball | Liquid blob | SVG `feGaussianBlur` + `feColorMatrix` | Berat | Terbatas | Demo |
| Liquid fill wave | Wave progress | SVG path sinus yang dianimasikan | Ringan | OK | Demo |
| Distorsi SVG | Liquid / ripple distortion | `feTurbulence` + `feDisplacementMap` | Berat | Terbatas | Demo |
| Particle burst | Confetti, click burst | `canvas-confetti`, atau GSAP manual | Sedang | OK | Demo |
| Ripple klik | Ripple effect | Cincin membesar dan memudar | Ringan | OK | Demo |
| Spring physics | Elastic / spring | GSAP `elastic.out`, Framer / React Spring | Ringan | OK | Demo |

---

## 6. Layout dan komponen

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Card flip 3D | Flip card | `rotateY` + `backface-visibility` | Ringan | OK | Demo |
| Card fan | Fanned cards | Rotasi + offset dengan `transform-origin` di bawah | Ringan | OK | Demo |
| Carousel cincin 3D | Ring / cylinder carousel | `rotateY` + `translateZ` per item | Sedang | OK | Demo |
| Carousel fokus tengah | Center-focus / coverflow | Skala item berdasarkan jarak ke tengah, atau Swiper | Ringan | OK | Demo |
| Expanding panels | Accordion gallery | `flex-grow` dianimasikan (memicu layout), atau GSAP Flip | Sedang | OK | Demo |

---

## 7. Transisi halaman

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Page transition (curtain) | Route transition | Panel menutup, halaman berganti, panel terbuka | Ringan | OK | Demo |
| Route transition React | `AnimatePresence` | Framer Motion `AnimatePresence mode="wait"` | Ringan | OK | Kode |

---

## 8. Istilah teknik dasar

| Istilah | Arti |
|---|---|
| Scrub | Animasi mengikuti posisi scroll |
| Pin / pinning | Section ditahan di layar selama animasi berjalan |
| Timeline | Rangkaian animasi dalam satu urutan |
| Stagger | Elemen muncul berurutan dengan jeda |
| Easing | Kurva percepatan animasi |
| Snap | Scroll "mengunci" di titik tertentu |
| Batch | Animasi per kelompok elemen yang masuk layar |

---

## 9. Efek yang belum dibahas

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Reveal saat masuk layar | Fade-up on scroll, AOS | IntersectionObserver, atau ScrollTrigger `batch` | Ringan | OK | Baru |
| CSS scroll-driven animations | `animation-timeline` | CSS native `animation-timeline: scroll()` / `view()`; cek dukungan browser, cadangan GSAP | Ringan | OK | Baru |
| Preloader counter + curtain | Custom loader | Angka 0–100 lalu panel terbuka | Ringan | OK | Baru |
| Menu fullscreen overlay | Hamburger overlay | Overlay + stagger link | Ringan | OK | Baru |
| Sliding nav indicator | Pill / underline nav | GSAP Flip, atau Framer `layoutId` | Ringan | OK | Baru |
| Custom cursor dengan label | "Drag" / "View" cursor | `quickTo` + state per elemen | Ringan | Desktop only | Baru |
| Parallax gambar dalam bingkai | Image parallax in mask | Gambar lebih tinggi dari bingkai `overflow: hidden`, `y` di-scrub | Ringan | OK | Baru |
| Split lines mask reveal | Line-by-line reveal | SplitText per baris + `overflow: hidden` | Ringan | OK | Baru |
| Typewriter | Typing effect | Manual atau Typed.js | Ringan | OK | Baru |
| Aurora / gradient mengikuti kursor | Cursor glow | Radial gradient dengan CSS variable dari mouse | Sedang | Desktop only | Baru |
| Morph SVG saat scroll | Shape morph on scroll | GSAP MorphSVGPlugin | Sedang | OK | Baru |
| Lottie scroll-driven | Lottie scrub | `lottie-web` + ScrollTrigger scrub frame | Sedang | OK | Baru |
| Rive interaktif | State machine animation | `@rive-app/react-canvas` | Sedang | OK | Baru |
| Kamera mengikuti jalur spline | Camera path | Three.js `CatmullRomCurve3` + progres scroll | Berat | Terbatas | Baru |
| Animasi GLTF mengikuti scroll | Scroll-driven model animation | Drei `useAnimations` + `ScrollControls` | Berat | Terbatas | Baru |
| Particle field 3D | Points field | R3F `Points`, bereaksi pada scroll / mouse | Berat | Terbatas | Baru |
| Distorsi gambar WebGL | Hover liquid distortion | Shader + displacement map (OGL, curtains.js, R3F) | Berat | Terbatas | Baru |
| RGB shift berdasarkan scroll | Velocity shader | Post-processing shader | Berat | Terbatas | Baru |
| Fluid cursor | WebGL fluid simulation | `webgl-fluid-simulation` | Berat | Desktop only | Baru |
| Parallax gyroscope | Device tilt | `DeviceOrientation` API (iOS butuh izin) | Ringan | Terbatas (hanya mobile) | Baru |
| Drag-to-reorder | Sortable list | `dnd-kit`, GSAP Draggable | Ringan | OK | Baru |
| Shuffle layout (filter grid) | Flip filter | GSAP Flip | Sedang | OK | Baru |
| Swipe kartu | Tinder-style swipe | Framer Motion `drag` + `rotate` | Ringan | OK | Baru |
| Skeleton shimmer | Loading placeholder | CSS animasi | Ringan | OK | Baru |
| Infinite drag carousel | Draggable marquee | GSAP Draggable + loop | Ringan | OK | Baru |
| Glass blur transition | Backdrop blur | CSS `backdrop-filter` dianimasikan | Berat | Terbatas | Baru |
| Cross-document View Transitions | MPA transition | CSS `@view-transition`; cek dukungan browser | Ringan | OK | Baru |

---

## 10. Teks & gerak CSS murni

Efek dari proyek Motion Lab awal: hanya CSS keyframes dan hook React kecil, tanpa library animasi. Semuanya jalan di hosting statis dan menghormati `prefers-reduced-motion`.

| Efek | Nama lain | Cara membuat | Performa | Mobile | Status |
|---|---|---|---|---|---|
| Typewriter teks | Typing, mesin tik | CSS caret + state React per huruf | Ringan | OK | Demo |
| Fade Up | Fade-in naik | CSS keyframes `opacity` + `translateY` | Ringan | OK | Demo |
| Blur In | Fokus datang | CSS keyframes `filter: blur()` | Sedang | OK | Demo |
| Tracking Expand | Letter-spacing melebar | CSS keyframes `letter-spacing` | Sedang | OK | Demo |
| Marker Highlight | Stabilo | `background-size` gradien dianimasikan | Ringan | OK | Demo |
| Word Stagger | Kata demi kata | Span per kata + `animation-delay` dari `--i` | Ringan | OK | Demo |
| Number Count-up | Hitung naik teks | Hook React + `requestAnimationFrame` | Ringan | OK | Demo |
| Scramble Decode | Decode acak ke teks | Hook React mengganti huruf acak | Ringan | OK | Demo |
| RGB Glitch | Chromatic glitch | Pseudo-element `::before/::after` + clip-path | Sedang | OK | Demo |
| Letter Flip | Balik huruf | `rotateX` per huruf dengan delay | Ringan | OK | Demo |
| Sine Wave | Teks bergelombang | `translateY` per huruf dengan fase berbeda | Ringan | OK | Demo |
| Split Reveal | Teks terbelah | Dua salinan teks dengan `clip-path` berlawanan | Ringan | OK | Demo |
| 3D Extrude | Teks tebal 3D | `text-shadow` berlapis dianimasikan | Sedang | OK | Demo |
| Liquid Fill | Teks terisi | `background-clip: text` + `background-size` | Ringan | OK | Demo |
| Decode Marker | Stabilo + decode | Scramble digabung marker highlight | Ringan | OK | Demo |
| Blur Bounce | Memantul + blur | `translateY` bounce + `filter: blur()` per huruf | Sedang | OK | Demo |
| Zoom Shake | Zoom + getar | `scale` + `translate` keyframes beruntun | Ringan | OK | Demo |
| Strike Rotate | Coret lalu ganti | Dua teks bertukar dengan `rotateX` dan garis coret | Ringan | OK | Demo |
| Rise Squiggle | Naik + garis bergelombang | `translateY` + SVG / clip-path squiggle | Ringan | OK | Demo |
| Outline Extrude | Outline tebal 3D | `-webkit-text-stroke` + `text-shadow` berlapis | Sedang | OK | Demo |
| Zoom Through CSS | Zoom menembus | `scale` besar + `rotate` + `opacity` keyframes | Ringan | OK | Demo |
| Pop-in | Muncul memantul | `scale` dengan overshoot (cubic-bezier) | Ringan | OK | Demo |
| Liquid Transition | Blob cair naik | Filter SVG gooey + `translateY` / `scale` | Berat | Terbatas | Demo |
| Count-up | Statistik melingkar | SVG `stroke-dashoffset` + hook angka | Ringan | OK | Demo |
| Particles | Partikel mengikuti kursor | `<canvas>` 2D + posisi pointer | Sedang | Terbatas | Demo |
| Mask Transition | Circle mask reveal | `clip-path: circle()` dianimasikan | Ringan | OK | Demo |
| Kinetic Typography CSS | Teks kinetik | `transform` keyframes berbeda per kata | Ringan | OK | Demo |
| Shape Morph | Bentuk berubah | `clip-path: polygon()` diinterpolasi lewat variabel CSS | Ringan | OK | Demo |
| Parallax | Parallax kursor | Layer bergerak berbeda mengikuti pointer | Ringan | Terbatas | Demo |
| Glitch | Glitch + scanline | `filter: hue-rotate()` + garis pindai CSS | Sedang | OK | Demo |
| Burst | Ledakan klik | Elemen berputar radial + `scaleY` keyframes | Ringan | OK | Demo |
| Shape Transition | Grid bentuk | Tile `scale` + `rotate` bergiliran | Ringan | OK | Demo |
| Typewriter terminal | Terminal mengetik | Baris perintah muncul berurutan + caret | Ringan | OK | Demo |
| Motion Trail | Jejak gerak | `<canvas>` 2D, jejak memudar mengikuti pointer | Sedang | Terbatas | Demo |
| Flip | Kartu berputar | `rotateY` + `backface-visibility` | Ringan | OK | Demo |
| Liquid Motion | Blob bergerak | Filter SVG gooey + keyframes posisi | Berat | Terbatas | Demo |
| Line Draw | Garis digambar | SVG `stroke-dashoffset` keyframes | Ringan | OK | Demo |
| Overshoot | Melampaui lalu kembali | `cubic-bezier` overshoot pada `transform` | Ringan | OK | Demo |
| Light Sweep | Kilau menyapu | Pseudo-element miring digeser `translateX` | Ringan | OK | Demo |
| Impact Shake | Benturan + getar | Bola jatuh, gelombang kejut, getar layar | Ringan | OK | Demo |

---
## 11. Library yang dipakai

| Library | Untuk apa |
|---|---|
| GSAP + ScrollTrigger | Hampir semua efek scroll, pin, scrub, snap |
| GSAP Flip / Draggable / SplitText / ScrambleText / MorphSVG | Shared element, drag, teks, morph |
| Lenis | Smooth scroll (sinkronkan dengan ScrollTrigger lewat `lenis.on("scroll", ScrollTrigger.update)`) |
| Framer Motion | Transisi komponen React, `layoutId`, `AnimatePresence`, `drag` |
| Three.js + React Three Fiber + Drei | Model 3D, kamera, shader, `ScrollControls` |
| OGL / curtains.js | Efek WebGL ringan pada gambar |
| Swiper | Carousel (coverflow, centered) |
| canvas-confetti | Particle burst / confetti |
| `dnd-kit` | Drag-to-reorder |
| Lottie / Rive | Animasi vektor interaktif |

---

## 12. Catatan teknis untuk prompt Claude Code

- **Lenis + ScrollTrigger:** sebut keduanya bersamaan dan minta disinkronkan; tanpa itu animasi scrub terasa tersendat.
- **Image sequence:** sebut jumlah frame dan resolusi; gunakan `<canvas>` dan preload frame (WebP).
- **Video scrub:** encode video dengan keyframe rapat (mis. `ffmpeg -g 1`), atau pakai image sequence.
- **Model 3D high-poly:** kompres dengan Draco (`gltf-transform`) dan ekspor `.glb`.
- **React:** bungkus GSAP dalam `gsap.context()` dan panggil `ctx.revert()` saat unmount.
- **Hosting statis:** semua efek di atas jalan di hosting statis; tidak butuh server.
- **Dukungan browser:** efek CSS baru (`animation-timeline`, cross-document view transitions) perlu dicek dukungannya dan diberi cadangan.
- **Versi library:** minta Claude Code cek dokumentasi terbaru (mis. lewat Context7) sebelum menulis kode GSAP, Framer Motion, atau R3F, karena API-nya sering berubah.
- **Budget:** tulis batas di prompt, mis. JS awal di bawah 200 KB gzip dan skor Lighthouse performa di atas 90. Muat efek berat (Three.js, WebGL) secara lazy.

---

## 13. Aksesibilitas dan fallback

Aturan wajib untuk semua efek di katalog ini.

- **`prefers-reduced-motion`:** jika aktif, matikan scrub, parallax, marquee, dan transisi besar. Ganti dengan fade singkat atau tampilan statis. Dengan GSAP, pakai `gsap.matchMedia()`.
- **Tanpa JavaScript / gagal muat:** konten harus tetap terbaca. Jangan sembunyikan teks dengan `opacity: 0` di CSS awal tanpa cadangan.
- **Teks yang dipecah (SplitText):** beri `aria-label` pada elemen induk agar pembaca layar tidak membaca huruf per huruf.
- **Fokus keyboard:** efek hover (preview, tilt, spotlight) harus punya padanan saat `:focus-visible`.
- **Kursor kustom:** jangan sembunyikan kursor asli pada elemen yang bisa diklik tanpa pengganti jelas; nonaktifkan di layar sentuh (`@media (hover: none)`).
- **Smooth scroll:** jangan matikan scroll native di mobile; pastikan anchor link dan `Tab` tetap menggulir ke posisi benar.
- **Berkedip:** hindari kilatan lebih dari 3 kali per detik (glitch, strobe); berisiko untuk pengguna epilepsi.
- **Mobile:** untuk efek berlabel "Desktop only", sediakan versi statis atau tap. Untuk "Terbatas", turunkan resolusi, jumlah partikel, atau jumlah layer.
- **Uji performa:** cek di perangkat menengah, bukan hanya laptop developer. Pantau CLS dan INP; hindari menganimasikan `width`, `height`, `top`, `left`.

---

## 14. Preset kombinasi

Pilih satu set per proyek. Jangan memakai semua efek sekaligus; satu gaya gerak dan satu easing yang konsisten lebih penting daripada jumlah efek.

| Preset | Efek yang dipakai |
|---|---|
| Portfolio | Smooth scroll, split text reveal, hover preview list, custom cursor berlabel, curtain page transition |
| Produk / landing | Pinned scrollytelling, image sequence scrubbing, counter, sticky scroll reveal |
| Agensi / kreatif | Infinite marquee, mosaic transition, kinetic typography, magnetic button |
| Editorial / blog | Scroll progress, reveal saat masuk layar, word highlight on scroll, parallax gambar dalam bingkai |
| Aplikasi / dashboard | Skeleton shimmer, shared element, shuffle layout, drag-to-reorder |

**Contoh kalimat prompt**

> Buat landing page React dengan GSAP + ScrollTrigger + Lenis. Gunakan pinned section dengan scrub untuk horizontal scroll, circle reveal untuk transisi antar-section, split text reveal per kata untuk judul, odometer untuk angka, dan z-axis fly-through untuk bagian akhir. Tampilan terang dan padat, scroll panjang, dengan custom loader dan tulisan "scroll to open". Hormati `prefers-reduced-motion`, nonaktifkan efek cursor di layar sentuh, dan jaga JS awal di bawah 200 KB gzip.
