# FutsalBooking

FutsalBooking adalah aplikasi booking lapangan futsal berbasis React dan Supabase. Customer dapat mencari lapangan, memeriksa slot real-time, membuat booking, mengunggah bukti pembayaran manual, dan memantau status. Admin memiliki dashboard untuk mengelola lapangan, jadwal, booking, pembayaran, pengguna, pengaturan, dan laporan pendapatan.

## Teknologi

- React 19 + Vite 8 (JavaScript)
- Tailwind CSS 4
- React Router DOM
- Supabase Database, Auth, Storage, RPC, dan RLS
- Lucide React
- Recharts
- Vercel

## Persyaratan

- Node.js 20 atau lebih baru
- npm 10 atau lebih baru
- Akun dan project Supabase
- Akun Vercel untuk deployment

## Menjalankan secara lokal

```bash
npm install
copy .env.example .env.local
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

Build production:

```bash
npm run build
npm run preview
```

Pemeriksaan lint dan build sekaligus:

```bash
npm run check
```

## Konfigurasi Supabase

1. Buat project baru di Supabase.
2. Buka **Project Settings → API**.
3. Salin Project URL dan anon/public key ke `.env.local`:

```env
VITE_SUPABASE_URL=https://PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=ANON_KEY_ANDA
```

Jangan gunakan `service_role` key di frontend dan jangan commit `.env.local`.

4. Buka **SQL Editor** dan jalankan seluruh isi file berikut secara berurutan:

   - `supabase/migrations/202608020001_initial_schema.sql`
   - `supabase/seed.sql`

Migration membuat tabel, index, trigger, RPC, RLS, policy Storage, dan bucket berikut:

- `payment-proofs` — privat, maksimal 5 MB, JPG/JPEG/PNG/PDF
- `field-images` — publik untuk katalog, upload khusus admin
- `avatars` — publik, upload ke folder user sendiri

Seed membuat 8 fasilitas, 3 lapangan, dan jam operasional tujuh hari. Booking contoh ditambahkan jika sudah ada minimal satu profil customer.

## Authentication dan URL redirect

Di **Supabase → Authentication → URL Configuration**:

- Set Site URL lokal ke `http://localhost:5173`.
- Tambahkan `http://localhost:5173/reset-password` ke Redirect URLs.
- Setelah deploy, tambahkan `https://DOMAIN-VERCEL/reset-password`.

Registrasi otomatis membuat baris `profiles` melalui trigger `handle_new_user`.

## Membuat akun admin

Tidak ada password admin yang ditulis di repository. Langkah yang aman:

1. Daftar melalui aplikasi dengan email `admin@futsalbooking.id` dan password minimal 8 karakter.
2. Verifikasi email bila email confirmation aktif.
3. Jalankan `supabase/make_admin.sql` di SQL Editor.
4. Logout dan login ulang. Akun akan diarahkan ke dashboard sesuai role.

Jika menggunakan email lain, ubah hanya email pada `make_admin.sql` sebelum menjalankannya.

## Pencegahan double booking

Double booking dicegah pada dua lapisan:

- Frontend memuat booking aktif dan blok jadwal, lalu menerapkan kondisi overlap `new_start < existing_end` dan `new_end > existing_start`.
- Database memakai exclusion constraint GiST `bookings_no_active_overlap` untuk status `pending_payment`, `waiting_confirmation`, dan `confirmed`.
- RPC `create_booking` memvalidasi user, tanggal, harga server, jam operasional, blok admin, durasi, serta overlap sebelum insert.
- Trigger `validate_booking_insert` mencegah bypass RPC dengan payload harga atau jadwal yang dimanipulasi.

## Struktur utama

```text
src/
  assets/
  components/
    admin/
    booking/
    common/
    fields/
    layout/
    payment/
  constants/
  contexts/
  hooks/
  layouts/
  pages/
    admin/
    auth/
    customer/
    public/
  routes/
  services/
  utils/
  App.jsx
  main.jsx
  index.css
supabase/
  migrations/
  make_admin.sql
  seed.sql
```

## Konfigurasi pembayaran

Versi ini menggunakan pembayaran manual Transfer Bank dan QRIS. Login sebagai admin, lalu buka **Pengaturan** untuk mengisi:

- Nama bank
- Nomor rekening
- Nama pemilik rekening
- URL gambar QRIS
- Batas pembayaran
- Batas pembatalan

Bukti pembayaran disimpan pada path `user_id/booking_id/nama-file` dalam bucket privat `payment-proofs`. URL akses dibuat sebagai signed URL berdurasi singkat.

## Deploy ke Vercel

1. Push project ke repository GitHub/GitLab/Bitbucket.
2. Import repository di Vercel.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada Environment Variables Vercel.
7. Deploy, lalu tambahkan domain Vercel ke URL Configuration Supabase Auth.

File `vercel.json` sudah menyediakan SPA rewrite agar refresh pada route React Router tidak menghasilkan 404.

## Catatan produksi

- Atur SMTP custom di Supabase Auth untuk email verifikasi dan reset password.
- Isi rekening dan QRIS dari dashboard admin sebelum menerima pembayaran.
- Upload foto asli setiap lapangan dari menu admin.
- Sesuaikan alamat, nomor bantuan, kebijakan pembatalan, dan data badan usaha.
- Pertimbangkan job terjadwal untuk membatalkan booking `pending_payment` yang melewati `payment_deadline`.
- Tinjau policy dan lakukan uji penetrasi sebelum menerima transaksi riil.
