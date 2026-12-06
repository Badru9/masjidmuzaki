# Website Masjid Muzaki

Aplikasi fullstack dalam satu repositori:

- **Tampilan:** React + Vite, komponen [Arc](https://uiarc.dev) (`src/`).
- **Server:** Node.js + [Hono](https://hono.dev) (`server/`): login, data, unggahan berkas, dan email.
- **Database:** MySQL atau MariaDB (paket Hostinger menyediakannya).

Satu proses Node melayani website dan API (`/api/...`), jadi cukup satu aplikasi di hosting.

## Menjalankan di komputer

Butuh Node.js 22 atau lebih baru dan sebuah database MySQL/MariaDB kosong.

```sh
npm install
cp .env.example .env     # isi DATABASE_URL, JWT_SECRET, dan ADMIN_EMAIL + ADMIN_PASSWORD
npm run dev              # website di http://localhost:3000, API di http://localhost:8787
```

Tabel dibuat otomatis saat server menyala. Admin pertama dibuat dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD`
bila belum ada admin. Untuk membuat admin lain atau mengatur ulang kata sandi admin:
`ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin`.

Tanpa SMTP, isi email (reset kata sandi, verifikasi) dicatat di terminal server.

## Uji otomatis

```sh
DATABASE_URL=mysql://pengguna:sandi@127.0.0.1:3306/db_uji npm test
```

Gunakan **database khusus uji**: pengujian menghapus semua tabel di database itu. Uji mencakup isolasi data
antar peserta, hak admin, tampilan publik, status tugas, kuota event, berkas terproteksi, dan percobaan injeksi filter.

## Deploy di Hostinger (Web Apps, dari GitHub)

1. **Database:** di hPanel buat database MySQL. Catat nama, pengguna, kata sandi, dan host. Bentuk URL-nya:
   `mysql://PENGGUNA:SANDI@HOST:3306/NAMA_DB` (karakter khusus pada kata sandi perlu di-URL-encode).
2. **Email (disarankan):** buat akun email di hPanel untuk pengirim, lalu isi `SMTP_*`
   (Hostinger: host `smtp.hostinger.com`, port `465`). Tanpa ini, reset kata sandi tidak mengirim email.
3. **Aplikasi:** Websites, Web Apps, Deploy dari Git, pilih repositori ini lalu isi:

   | Pengaturan | Isi |
   | --- | --- |
   | Node.js | 22 atau lebih baru |
   | Perintah build | `npm run build` |
   | Perintah start | `npm start` |
   | Variabel lingkungan | lihat `.env.example`: `DATABASE_URL`, `JWT_SECRET`, `SITE_ORIGIN`, `TRUST_PROXY=1`, `SMTP_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` |

   Buat `JWT_SECRET` dengan `openssl rand -base64 48`. Jangan pernah memasukkannya ke Git.
4. **Admin pertama:** setelah deploy pertama, masuk dengan `ADMIN_EMAIL` dan `ADMIN_PASSWORD`, lalu **hapus
   `ADMIN_PASSWORD` dari pengaturan** dan deploy ulang.
5. **Domain dan HTTPS:** arahkan domain ke aplikasi, dan pastikan `SITE_ORIGIN` sama dengan alamat itu.

Berkas unggahan (foto, bukti praktik) tersimpan di tabel `files` pada database, jadi ikut tercadangkan
bersama database dan tidak hilang saat deploy ulang.

## Cara kerja singkat

- `server/schema.ts`: semua tabel, field, dan **aturan akses** (siapa boleh membaca atau mengubah apa).
- `server/hooks/index.ts`: aturan bisnis (kuota event, alur status tugas, naik level, dan lainnya).
- `server/filter.ts`: menerjemahkan filter dari website ke SQL dengan nilai selalu terikat sebagai parameter.
- API sengaja berbentuk sama dengan PocketBase sehingga website memakai library klien `pocketbase` apa adanya.
  Isi `src/lib/pocketbase-client.ts` bila ingin menggantinya.
- Menambah field atau koleksi: ubah `server/schema.ts`. Kolom baru ditambahkan otomatis saat server menyala.
  Mengubah atau menghapus kolom lama perlu SQL manual.

## Jangan di-commit

`.env` (berisi rahasia). Sudah ada di `.gitignore`.
