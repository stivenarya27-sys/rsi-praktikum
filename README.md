# Review Kantin

Aplikasi web untuk melihat dan mengelola warung kantin, menu, ulasan, dan akun pengguna. Repository ini berisi frontend React dan REST API backend yang terhubung ke SQL Server.

## Teknologi

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express 5, TypeScript, Drizzle ORM, Zod, JWT
- **Database:** Microsoft SQL Server
- **Dokumentasi API:** Swagger UI (`swagger-autogen` dan `swagger-ui-express`)

## Prasyarat

- Node.js **22.18 atau lebih baru** dan npm
- SQL Server yang dapat diakses dari backend
- SQL Server dan database aplikasi sudah disiapkan

## Instalasi

Jalankan perintah berikut dari root repository. Instalasi dependency dilakukan terpisah karena frontend dan backend memiliki `package.json` masing-masing.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Di terminal lain:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
```

## Konfigurasi environment

Isi `backend/.env` dengan kredensial SQL Server dan secret JWT:

```dotenv
DB_SERVER=localhost
DB_PORT=1433
DB_USER=nama_pengguna_database
DB_PASSWORD=password_database
DB_NAME=review_kantin
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true
JWT_SECRET=ganti_dengan_secret_acak_yang_panjang
```

Buat secret JWT acak menggunakan Node.js:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

`CORS_ORIGIN` bersifat opsional. Gunakan jika frontend diakses dari origin lain; beberapa origin dapat dipisahkan dengan koma. Origin lokal `http://localhost:5173` dan `http://localhost:5174` sudah diizinkan secara default.

`frontend/.env` menyediakan konfigurasi berikut:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Saat menggunakan server development Vite, request `/api` otomatis diteruskan ke backend lokal. `VITE_API_BASE_URL` digunakan oleh frontend di luar mode development, misalnya saat preview atau deployment. Jangan commit file `.env` atau memasukkan kredensial asli ke repository.

## Database

Script SQL ada di folder `db/`. Jalankan sesuai urutan kebutuhan:

1. `00-setup-mixed-mode.sql` hanya jika SQL Server perlu mengaktifkan SQL Authentication.
2. `01-create-database-and-user.sql` membuat database dan user. Ganti placeholder password hanya pada salinan lokal sebelum membuat login baru.
3. `02-schema.sql` membuat tabel aplikasi, termasuk ORDERS dan ORDER_ITEMS.
4. `03-seed.sql` mengisi data contoh.
5. `04-trigger.sql` memasang proteksi append-only AUDIT_LOGS.
6. `05-audit-permissions.sql` membatasi permission user aplikasi pada AUDIT_LOGS.

Gunakan akun SQL Server yang memiliki hak yang diperlukan untuk menjalankan script setup. Script permission audit harus dijalankan setelah tabel AUDIT_LOGS dan user database tersedia.

## Menjalankan aplikasi

Jalankan backend dan frontend di terminal terpisah.

**Backend API:**

```powershell
cd backend
npm run dev
```

API berjalan di `http://localhost:3000`. Perintah development juga membuat dokumentasi Swagger sebelum server dijalankan.

**Frontend:**

```powershell
cd frontend
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

## Verifikasi dan dokumentasi API

- `http://localhost:3000/health` — memeriksa koneksi backend dan database
- `http://localhost:3000/docs` — dokumentasi interaktif Swagger
- `http://localhost:3000/api/v1` — prefix untuk endpoint API

Health check mengembalikan error jika SQL Server atau database belum tersedia.

## Perintah proyek

Jalankan perintah frontend dari `frontend/`:

```powershell
npm run build
npm run lint
npm run preview
```

Jalankan generator dokumentasi backend dari `backend/`:

```powershell
npm run docs:gen
```

Backend menyediakan skrip `dev` dan `start`; belum ada skrip test atau build yang didefinisikan di `backend/package.json`.
