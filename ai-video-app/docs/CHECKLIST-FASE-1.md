# Checklist Fase 1 — Auth & Licensing

Kode Fase 1 sudah ditulis dan lolos `lint`, `tsc`, dan `build`. Alur
registrasi sudah dites dengan Supabase tiruan. **Belum pernah dijalankan
terhadap Supabase asli** — itulah gunanya checklist ini. Kerjakan dari atas
ke bawah, centang yang sudah selesai.

## A. Akun & alat (sekali saja)
- [ ] Node.js LTS terpasang (`node -v`)
- [ ] Akun **Supabase** (https://supabase.com)
- [ ] Akun **GitHub** (untuk deploy ke Vercel nanti)
- [ ] Akun **Vercel** (nanti, di bagian E)
- [ ] Akun layanan email SMTP gratis, mis. **Resend** atau **Brevo** (lihat C.4)

## B. Jalankan project di komputer
- [ ] Extract zip, buka foldernya di VS Code
- [ ] Terminal: `npm install`
- [ ] Salin `.env.example` menjadi `.env.local`
- [ ] Isi `.env.local` (nilai Supabase didapat di langkah C.1)
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY` (rahasia — jangan di-commit / dibagikan)
  - [ ] `ADMIN_EMAIL` = email yang kamu pakai sebagai admin
  - [ ] `ENCRYPTION_SECRET_KEY` (untuk Fase 2; buat sekarang dan **cadangkan**):
        `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- [ ] `git init` lalu commit pertama (cek `git status`: `.env.local` TIDAK boleh muncul)

## C. Konfigurasi Supabase
1. [ ] **Buat project** → Settings → API → salin Project URL, anon key, service_role key ke `.env.local`
2. [ ] **Jalankan SQL**: SQL Editor → New query → tempel isi
       `supabase/migrations/0001_activation_codes.sql` → Run
   - [ ] Table Editor: tabel `activation_codes` muncul dengan label **RLS enabled**
3. [ ] **Matikan pendaftaran publik** (PENTING): Authentication → Sign In / Providers
       → matikan **"Allow new users to sign up"**.
       Tanpa ini, siapa pun bisa membuat akun lewat API Supabase dengan anon key
       dan melewati kode aktivasi. (Backend kita tetap bisa membuat akun
       karena memakai service role.) Nama menu bisa sedikit berbeda di versi dashboard-nya.
4. [ ] **SMTP sendiri** (untuk email reset password): Authentication → Emails → SMTP Settings.
       SMTP bawaan Supabase sangat terbatas (hanya beberapa email per jam dan
       umumnya hanya ke anggota tim organisasi), jadi reset password untuk
       user biasa tidak akan sampai tanpa SMTP sendiri.
5. [ ] **URL redirect**: Authentication → URL Configuration
   - [ ] Site URL: `http://localhost:3000` (ganti ke URL produksi saat deploy)
   - [ ] Redirect URLs: tambahkan `http://localhost:3000/**`
6. [ ] **Buat akun admin** (manual, bukan lewat halaman daftar):
       Authentication → Users → Add user → isi email = `ADMIN_EMAIL`, buat password,
       centang **Auto Confirm User**.

## D. Uji alur (`npm run dev`, buka http://localhost:3000)
**Admin & kode**
- [ ] Login dengan akun admin → masuk ke `/dashboard`
- [ ] Ada link "Kode aktivasi (admin)" → buka, klik **Generate** 3 kode
- [ ] Kode muncul berformat `XXXX-XXXX-XXXX`, tombol Copy berfungsi
- [ ] Di Supabase Table Editor, kode yang sama ada dan `is_used = false`

**Registrasi**
- [ ] Logout, buka `/register`, daftar dengan email biasa + 1 kode → langsung masuk dashboard
- [ ] Di Table Editor: kode itu `is_used = true`, `used_by` terisi
- [ ] Daftar lagi memakai kode YANG SAMA → ditolak ("tidak valid atau sudah dipakai")
- [ ] Daftar dengan email yang sama + kode baru → "Email sudah terdaftar", dan kode baru itu **masih** `is_used = false`
- [ ] Daftar dengan `ADMIN_EMAIL` → ditolak
- [ ] Password < 10 karakter → ditolak

**Login / password**
- [ ] Login dengan password salah → pesan error umum
- [ ] `/account` → ganti password (password lama salah → ditolak; benar → berhasil), login ulang dengan password baru
- [ ] `/forgot-password` → email masuk → klik link (**di browser yang sama**) → set password baru → bisa login

**Proteksi**
- [ ] Belum login, buka `/dashboard`, `/account`, `/admin/codes` → diarahkan ke `/login`
- [ ] Login sebagai user biasa, buka `/admin/codes` → diarahkan ke `/dashboard`
- [ ] Sudah login, buka `/login` → diarahkan ke `/dashboard`
- [ ] Sudah login sebagai user biasa, panggil `/api/admin/codes` → 401
- [ ] Pastikan pendaftaran publik mati: di terminal
      `curl -X POST "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/signup" -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" -H "Content-Type: application/json" -d '{"email":"x@example.com","password":"passwordpanjang1"}'`
      → harus menolak (signup disabled)

## E. Deploy ke Vercel (opsional di fase ini)
- [ ] Push ke GitHub (`.env.local` tidak ikut)
- [ ] Import repo di Vercel
- [ ] Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
      `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `ENCRYPTION_SECRET_KEY`
- [ ] Setelah deploy: Supabase → URL Configuration → Site URL = URL Vercel, tambahkan `https://URL-VERCEL/**` ke Redirect URLs
- [ ] Ulangi tes D di URL produksi

## F. Selesai
- [ ] Semua kotak D lolos → centang "Fase 1" di `CLAUDE.md` (bagian Status Project)
- [ ] Commit: `git commit -m "Fase 1: auth & licensing"`
- [ ] Lanjut Fase 2 (API key LLM + enkripsi)

## Catatan keterbatasan yang diketahui
- Pembatas laju di `/api/auth/register` hanya di memori server (best-effort).
  Ganti dengan Upstash Redis sebelum rilis publik.
- Belum ada UI admin untuk melihat kode yang sudah terpakai / mencabut user.
- Landing page masih berupa redirect; versi Aceternity UI dikerjakan terpisah.
