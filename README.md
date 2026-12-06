# Mega Jaya — Sistem Informasi SDM & Penilaian Kinerja Karyawan (Next.js + Supabase)

Aplikasi web penilaian kinerja karyawan berbasis KPI untuk **PT Mega Jaya**, dibangun menggunakan **Next.js (App Router + TypeScript)**, **Supabase** (PostgreSQL + Auth + Row Level Security), **Chart.js**, **jsPDF**, dan **ExcelJS** — siap di-deploy ke **Vercel**.

## Fitur Utama

- **4 Role Pengguna**:
  - **Admin HRD**: Kelola data karyawan & akun (password sementara otomatis + wajib ganti saat login pertama), kelola departemen (1 supervisor aktif per departemen), kelola periode penilaian (`Draft` → `Terbuka` → `Ditutup`), pantau progres & rekap penilaian.
  - **Manager HRD**: Dashboard analitik dengan grafik batang rata-rata per departemen & grafik tren bulanan, detail tiap departemen, rekap penilaian, serta unduh laporan **PDF** dan **Excel (.xlsx)**.
  - **Supervisor**: Penilaian tim departemennya pada periode terbuka menggunakan 5 indikator KPI tetap (skala 1–5) dengan perhitungan nilai akhir otomatis (skala 0–100) dan kategori kinerja.
  - **Karyawan**: Melihat hasil penilaian & grafik perkembangan kinerja untuk periode yang telah ditutup beserta rincian per indikator KPI.
- **5 Indikator KPI Tetap (Total Bobot 100%)**:
  1. Produktivitas Kerja (30%)
  2. Kualitas Pekerjaan (25%)
  3. Kepatuhan terhadap SOP (20%)
  4. Ketepatan Waktu (15%)
  5. Kerja Sama Tim (10%)

---

## Persiapan Supabase

1. Buat project baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor**, salin seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql), lalu jalankan (**Run**).
   - File ini membuat seluruh tabel (`departments`, `profiles`, `kpi_indicators`, `assessment_periods`, `assessments`, `assessment_details`), index, trigger `updated_at`, kebijakan **Row Level Security (RLS)**, dan mengisi 5 indikator KPI awal.
3. Buka **Project Settings → API** dan catat:
   - `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`)
4. Untuk fitur **Lupa Password**, buka **Authentication → URL Configuration**:
   - **Site URL**: `https://domain-vercel-anda.vercel.app` (atau `http://localhost:3000` saat lokal)
   - **Redirect URLs**: tambahkan `https://domain-vercel-anda.vercel.app/auth/callback` dan `http://localhost:3000/auth/callback`

---

## Menjalankan di Lokal

1. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase:

```bash
cp .env.example .env.local
```

2. Install dependensi:

```bash
npm install
```

3. Seed akun Admin HRD awal & verifikasi indikator KPI:

```bash
npm run seed
```

Akun awal yang dibuat:
- **Email**: `admin@megajaya.co.id`
- **Password**: `password123`

4. Jalankan server development:

```bash
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## Deploy ke Vercel

1. Push repository ini ke GitHub/GitLab/Bitbucket.
2. Buka [Vercel Dashboard](https://vercel.com/new) dan import repository Anda (Framework Preset otomatis terdeteksi sebagai **Next.js**).
3. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` → isi dengan URL production Vercel Anda (contoh: `https://mega-jaya-kpi.vercel.app`)
4. Klik **Deploy**.
5. Pastikan Anda sudah menjalankan `supabase/schema.sql` di SQL Editor dan `npm run seed` (sekali saja dari lokal dengan `.env.local` mengarah ke project Supabase tersebut) agar akun `admin@megajaya.co.id` tersedia.
