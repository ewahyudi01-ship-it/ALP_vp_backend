# ALP Backend (Express + Prisma + PostgreSQL)

## Cara menjalankan (pertama kali)
1. Copy `.env.example` jadi `.env`, lalu ganti `PASSWORD_POSTGRES` dengan password postgres kalian.
2. Install library:
   ```
   npm install
   ```
3. Buat tabel di database (database `alp_db` otomatis dibuat kalau belum ada):
   ```
   npx prisma migrate dev --name init
   ```
4. Isi data dummy:
   ```
   npm run seed
   ```
5. Nyalakan server:
   ```
   npm run dev
   ```
   Cek di browser: http://localhost:3000/courses

## Struktur
```
prisma/schema.prisma   definisi tabel (User, Course, Topik, Page)
prisma/seed.js         data dummy
src/index.js           nyalain server Express + daftar middleware & routes
src/prisma.js          PrismaClient (dipakai semua controller)
src/routes/            alamat endpoint -> diarahkan ke controller
src/controllers/       isi logika, ambil data lewat Prisma
uploads/               tempat simpan foto (bisa dibuka lewat /uploads/namafile.jpg)
```

## Endpoint
| Method | Alamat | Keterangan |
|---|---|---|
| GET | `/courses` | semua course (Menu Utama) |

## Catatan untuk Android
- Emulator: pakai `http://10.0.2.2:3000/` (sudah jadi default).
- HP asli: tambahkan di `local.properties` project Android, misalnya
  `BASE_URL=http://192.168.1.5:3000/` (IP laptop), lalu Sync Gradle.
