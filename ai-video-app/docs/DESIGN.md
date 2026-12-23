# Sistem Desain — "Ascend"

Landing page & shell auth project ini memakai desain premium bertema
"planet WebGL" (lihat referensi asli: landing SaaS fiktif bernama Ascend).
Dokumen ini menjelaskan bagian-bagiannya supaya mudah dirawat/diperluas.

## Token desain

Semua ada di `src/app/globals.css`, bagian `:root`:
- Warna: `--bg` (hampir hitam/navy), `--accent`/`--accent-2` (mint-green),
  `--ink`/`--muted`/`--muted-2` (teks), `--glass`/`--glass-2` (panel kaca).
- Ukuran: `--radius`/`--radius-lg`, `--maxw` (lebar maksimum konten).
- Font: Inter (Google Fonts, via `next/font`), lihat `src/app/layout.tsx`.

Class siap pakai: `.btn .btn-primary|btn-outline|btn-ghost`, `.card`,
`.glass-panel`, `.field-input`, `.eyebrow`, `.section`, `.section-head`.

## Scene planet WebGL (`src/components/planet/`)

- `scene.ts` — port **1:1** dari shader & parameter referensi desain
  (simplex noise, shader planet/awan/bintang/marker, komposer bloom 3-lapis,
  choreography scroll). Jangan ubah angka CONFIG kecuali memang ingin
  tampilan berubah — nilai-nilai itu sudah dikalibrasi di referensi asli.
- `PlanetBackground.tsx` — komponen client yang dipasang sekali di
  `layout.tsx`. Mode per halaman:
  - `/` → planet mengikuti scroll (zoom out + swing kiri-kanan).
  - `/login`, `/register`, `/forgot-password`, `/reset-password` → planet
    diam di posisi tetap, jadi latar untuk kartu kaca.
  - Halaman lain (`/dashboard`, `/account`, `/admin/*`) → **tanpa** canvas
    WebGL sama sekali (hemat GPU/baterai; tidak perlu kesan "wow" di sana).
- **Aset** (planet.glb, planet-lights.glb, planet-clouds.png) di-load dari
  URL eksternal (`DEFAULT_ASSET_BASE` di `scene.ts`). Untuk pakai aset
  sendiri, set env `NEXT_PUBLIC_PLANET_ASSET_BASE` ke base URL bucket-mu
  (3 file dengan nama sama harus ada di sana).
- Kalau WebGL gagal (device lama / GPU diblokir), komponen menangkap error
  dan menyembunyikan canvas — halaman tetap bisa dipakai, hanya tanpa planet.
- Menghormati `prefers-reduced-motion`: entrance planet & Lenis dimatikan.

## Landing page (`src/components/landing/`)

Empat section, dipasang di `src/app/page.tsx`:
1. `Hero.tsx` — nav + judul + CTA + logo barisan.
2. `Features.tsx` — grid 6 kartu fitur.
3. `Showcase.tsx` — mock dashboard (bar chart + progress) + 4 angka statistik.
4. `CtaFooter.tsx` — CTA akhir + footer.

`Reveal.tsx` membungkus elemen yang fade-up saat masuk viewport
(IntersectionObserver + delay `--rd` per elemen, persis seperti referensi).
`SmoothScroll.tsx` memasang Lenis hanya di halaman ini.

## Mengubah teks/merek

Edit `src/config/brand.ts` (nama produk, tagline, deskripsi) — dipakai di
`<title>`, nav, dan footer. Teks section (fitur, statistik, dll.) ada
langsung di tiap file `src/components/landing/*.tsx` karena sifatnya
spesifik konten, bukan konfigurasi.

## Keterbatasan yang diketahui

- Planet butuh akses jaringan ke host aset (lihat di atas). Kalau hosting-mu
  memblokir domain eksternal secara default (jarang terjadi, tapi cek kalau
  pakai CSP ketat), tambahkan domain itu ke `connect-src`/`img-src`.
- Scene dibuat sekali per sesi (tidak dibongkar saat pindah antara "/"
  dan halaman auth) — hanya `setActive` yang menyalakan/mematikan render
  loop, supaya transisi antar halaman tidak memuat ulang GLB.
