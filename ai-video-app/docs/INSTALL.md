# Panduan Instalasi untuk Pemula

Ikuti urutan ini persis dari atas ke bawah. Jangan loncat langkah meski
terasa familiar — di tiap tahap ada penjelasan singkat *kenapa* langkah
itu perlu, supaya kamu paham, bukan cuma copy-paste.

## 1. Install alat dasar di komputer

### a. Node.js
Node.js adalah "mesin" yang menjalankan kode JavaScript/TypeScript di
luar browser — tanpa ini, project Next.js tidak bisa jalan.
1. Buka https://nodejs.org
2. Download versi **LTS** (bukan "Current")
3. Install seperti aplikasi biasa (Next, Next, Finish)
4. Cek berhasil: buka Terminal (Mac) atau Command Prompt/PowerShell
   (Windows), ketik:
   ```bash
   node -v
   npm -v
   ```
   Kalau muncul nomor versi (misal `v20.11.0`), berarti berhasil.

### b. Git
Git mencatat riwayat perubahan kodemu — penting untuk melacak bug dan
untuk deploy ke Vercel.
1. Download di https://git-scm.com
2. Install dengan pengaturan default (Next terus)
3. Cek: `git --version` di terminal

### c. VS Code (editor kode)
1. Download di https://code.visualstudio.com
2. Install seperti biasa

### d. Claude Code
1. Buka terminal/Command Prompt
2. Jalankan:
   ```bash
   npm install -g @anthropic-ai/claude-code
   ```
3. Cek: `claude --version`

## 2. Siapkan folder project

1. Extract zip project ini ke lokasi yang mudah diingat, misal
   `Documents/ai-video-app`
2. Buka folder itu dengan VS Code (File → Open Folder)
3. Buka terminal DI DALAM VS Code (menu Terminal → New Terminal) —
   ini otomatis ada di folder project, tidak perlu `cd` manual

## 3. Install dependensi & jalankan

Project ini **sudah berisi Next.js** (di-scaffold lengkap dengan Tailwind
dan TypeScript), jadi tidak perlu `create-next-app` lagi:

```bash
npm install
npm run dev
```
Buka `http://localhost:3000`. Sebelum Supabase diisi, halaman akan error —
itu normal; lanjut ke langkah 4 dan 5. Tekan `Ctrl+C` untuk stop.

## 4. Buat akun & project Supabase

Supabase adalah database + sistem login kamu — gratis untuk tahap awal.

1. Daftar di https://supabase.com (bisa pakai akun GitHub)
2. Klik "New Project"
3. Isi nama project, buat password database (simpan baik-baik,
   JANGAN lupa)
4. Tunggu beberapa menit sampai project siap
5. Di dashboard project, buka menu **Settings → API**
6. Catat 3 nilai ini (akan dipakai di langkah 5):
   - `Project URL`
   - `anon public` key
   - `service_role` key (JANGAN pernah taruh ini di kode frontend/publik)

## 5. Hubungkan project ke Supabase

1. Library Supabase (`@supabase/supabase-js`, `@supabase/ssr`) dan `zod`
   sudah ada di `package.json` — tidak perlu install lagi.
2. Salin `.env.example` menjadi `.env.local` di root project (sejajar dengan `package.json`),
   isi dengan nilai dari langkah 4:
   ```
   NEXT_PUBLIC_SUPABASE_URL=isi_project_url_disini
   NEXT_PUBLIC_SUPABASE_ANON_KEY=isi_anon_key_disini
   SUPABASE_SERVICE_ROLE_KEY=isi_service_role_key_disini
   ```
   File `.env.local` ini TIDAK akan ter-upload ke GitHub (sudah
   otomatis di-ignore), jadi aman untuk simpan key rahasia.

### 5b. Siapkan ADMIN_EMAIL dan ENCRYPTION_SECRET_KEY

Tambahkan ke `.env.local`:
```
ADMIN_EMAIL=emailmu@contoh.com
ENCRYPTION_SECRET_KEY=
```
Isi `ENCRYPTION_SECRET_KEY` dengan 32 byte acak (hex), generate lewat:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
**Simpan salinannya di password manager.** Kalau key ini hilang atau
berubah, semua API key LLM milik user tidak bisa didekripsi lagi.

## 6. Simpan project ke GitHub

GitHub menyimpan backup kodemu online, dan jadi jembatan ke Vercel
untuk auto-deploy.

1. Buat akun di https://github.com kalau belum punya
2. Di GitHub, klik "New repository", beri nama (misal `ai-video-app`),
   jangan centang "Initialize with README" (karena project sudah ada isi)
3. Di terminal VS Code:
   ```bash
   git init
   git add .
   git commit -m "Setup awal project"
   git branch -M main
   git remote add origin https://github.com/USERNAME/ai-video-app.git
   git push -u origin main
   ```
   Ganti `USERNAME` dengan username GitHub-mu.

## 7. Deploy ke Vercel (biar bisa dipakai orang lain)

1. Daftar di https://vercel.com pakai akun GitHub
2. Klik "Add New Project", pilih repo `ai-video-app` yang baru di-push
3. Di bagian "Environment Variables", masukkan 3 variabel Supabase yang
   sama seperti di `.env.local` (langkah 5), plus `ADMIN_EMAIL` dan
   `ENCRYPTION_SECRET_KEY` (lihat langkah 5b)
4. Klik Deploy, tunggu beberapa menit
5. Setelah selesai, kamu dapat URL publik (misal
   `ai-video-app.vercel.app`) yang bisa diakses siapa saja

> **Catatan:** setelah langkah 8 dan 9 di bawah (setup R2 dan Redis),
> kembali ke Vercel → Project Settings → Environment Variables, lalu
> tambahkan variabel R2 dan Redis juga, supaya versi yang online
> (bukan cuma yang di komputermu) ikut berfungsi penuh.

## 8. Buat bucket Cloudflare R2 (storage video)

1. Daftar di https://dash.cloudflare.com (gratis)
2. Di sidebar, cari menu **R2 Object Storage** → klik "Create bucket"
3. Beri nama bucket (misal `ai-video-storage`)
4. Buka **R2 → Manage R2 API Tokens** → buat token baru dengan akses
   Read & Write ke bucket itu
5. Catat 4 nilai ini untuk ditambahkan ke `.env.local` (dan nanti ke
   Environment Variables di Vercel juga):
   ```
   R2_ACCOUNT_ID=
   R2_ACCESS_KEY_ID=
   R2_SECRET_ACCESS_KEY=
   R2_BUCKET_NAME=ai-video-storage
   ```
6. Install SDK yang kompatibel S3 untuk konek ke R2:
   ```bash
   npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
   ```

## 9. Buat Redis gratis (untuk antrian BullMQ)

Supaya tidak perlu install Redis sendiri, pakai layanan gratis:

1. Daftar di https://upstash.com (gratis, pakai akun GitHub)
2. Buat database Redis baru, pilih region terdekat
3. Copy "Redis URL" yang diberikan, masukkan ke `.env.local`:
   ```
   REDIS_URL=
   ```
4. Install library queue:
   ```bash
   npm install bullmq
   ```

## 10. Buat tabel kode aktivasi & akun admin

Ikuti `docs/CHECKLIST-FASE-1.md` bagian C — di sana ada langkah lengkap:
menjalankan `supabase/migrations/0001_activation_codes.sql`, mematikan
pendaftaran publik Supabase, mengatur SMTP, dan membuat akun admin.
Kode aktivasi **tidak** dibuat manual lagi: login sebagai admin lalu buka
`/admin/codes`.

## 11. Mulai development dengan Claude Code

Setiap mau mulai kerja:
```bash
claude
```
Lalu di dalam sesi Claude Code, minta ia baca `CLAUDE.md` dulu kalau
sesi baru:
> "Baca CLAUDE.md, lalu bantu saya lanjut ke Fase 2"

## Kebiasaan penting untuk pemula

- **Commit sering** — setiap satu fitur kecil selesai dan jalan:
  ```bash
  git add .
  git commit -m "deskripsi singkat perubahan"
  git push
  ```
  Ini membuat kamu punya "titik aman" untuk kembali kalau ada bug.
- **Baca error message pelan-pelan** — biasanya error menyebutkan nama
  file dan baris yang bermasalah. Kalau bingung, copy pesan error itu
  dan tanyakan ke Claude Code atau ke saya.
- **Jangan takut bertanya "jelaskan kode ini"** ke Claude Code sebelum
  menerima perubahan — supaya kamu paham, bukan cuma punya kode yang
  jalan tapi tidak dimengerti.
