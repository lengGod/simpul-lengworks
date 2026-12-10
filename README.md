# Sistem Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah

Prototipe tugas seleksi **Tenaga Ahli Full Stack Developer (Web & Mobile Application)**
Dinas Komunikasi dan Informatika Kabupaten Lampung Utara 2026.

- **Nama peserta:** _(isi nama Anda)_
- **Backend:** Laravel 12 (PHP 8.2+, di lingkungan pengembangan PHP 8.3)
- **Frontend web:** Blade + Bootstrap 5 + DataTables (CDN)
- **Database:** MySQL 8 / MariaDB 10.6+ (SQLite dipakai untuk uji lokal)
- **API:** Laravel Sanctum (Bearer token)
- **Mobile:** React Native via Expo SDK 58, target Android 10+

> Seluruh data yang dipakai adalah data uji fiktif. Tidak ada data pribadi atau data
> pemerintah asli dalam repositori ini.

---

## 1. Identitas dan versi

| Komponen | Versi |
| --- | --- |
| PHP | 8.2 atau lebih baru |
| Laravel | 12.x |
| Bootstrap | 5.3.3 (CDN) |
| DataTables | 1.13.8 (CDN) |
| MySQL / MariaDB | MySQL 8+ / MariaDB 10.6+ |
| React Native | 0.88.x |
| Expo SDK | 58.x |

Framework yang **tidak** dipilih (CodeIgniter/Yii dan Flutter) tetap dipelajari dan
dijelaskan saat wawancara, sesuai Ketentuan Umum dokumen tugas.

---

## 2. Gambaran arsitektur

```
Operator PD ──> Web (Blade) ──> Laravel ──> MySQL
Admin/Dev   ──> Web (Blade) ──> Laravel ──> MySQL
Mobile --------------------------------──> REST API (/api) ──> Laravel ──> MySQL
```

- **Web** memakai session login bawaan Laravel (`auth`) dan CSRF token.
- **Mobile** memakai token Sanctum (`Bearer <token>`), disimpan di `expo-secure-store`.
- **Aturan status** ada di satu tempat, `app/Services/PermintaanService.php`, dipakai
  baik oleh web maupun API. Ini mencegah aturan berbeda antar kanal.
- **Hak akses** ada di `app/Policies/PermintaanPolicy.php` dan middleware `role`.
  Tidak hanya menyembunyikan tombol di tampilan.

Struktur folder sesuai Bagian 6.2 dokumen:

```
/backend    kode web + API Laravel
/mobile     kode React Native (Expo)
/docs       ERD, Postman, pernyataan AI, catatan teknis, screenshot
/release    APK hasil build
README.md
```

---

## 3. Kebutuhan sistem dan instalasi dari awal

### Kebutuhan
- PHP 8.2+ dengan ekstensi `pdo_mysql`, `mbstring`, `xml`, `gd`, `zip`, `intl`
- Composer 2+
- MySQL 8+ atau MariaDB 10.6+
- Node.js 20+ dan npm (untuk mobile)
- Android SDK bila ingin build APK lokal (atau akun Expo/EAS untuk build cloud)

### Langkah instalasi backend

```bash
cd backend
composer install
cp .env.example .env          # Windows: copy .env.example .env
php artisan key:generate
```

Edit `.env` sesuai database Anda:

```dotenv
APP_TIMEZONE=Asia/Jakarta
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=permintaan_app
DB_USERNAME=root
DB_PASSWORD=
```

Buat database:

```sql
CREATE DATABASE permintaan_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Lalu jalankan migrasi, seeder, dan symlink storage:

```bash
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```

Buka `http://localhost:8000`. Halaman login akan muncul.

> **Catatan lingkungan uji:** gunakan PHP 8.2–8.3 agar `php artisan serve` berjalan
> normal. Bila terpaksa memakai PHP 8.5 yang mengalami kendala modul curl,
> alternatifnya adalah `php -S 0.0.0.0:8000 -t public`. Database lokal memakai
> MySQL 8.0 yang sama seperti lingkungan panitia.

### Instalasi mobile

```bash
cd mobile
npm install
npx expo start
```

Lihat Bab 4 untuk cara mengubah alamat API dan memasang APK.

### Instalasi dengan Docker (opsional)

```bash
docker compose up -d --build
docker compose logs -f app
```

Tidak perlu perintah manual: entrypoint container otomatis membuat
`.env` dari `.env.example`, membangkitkan `APP_KEY`, menjalankan migrasi,
dan mengisi seed hanya saat database masih kosong. Aplikasi web tersedia
di `http://localhost:8000`, database di port `3307`. Untuk mulai ulang
dari nol (data hilang): `docker compose down -v && docker compose up -d --build`.

---

## 4. Alamat API dan APK

### Mengubah alamat API di mobile

Alamat server disimpan di **`mobile/config.js`**, bukan di kode layar:

```js
export const API_BASE_URL = 'http://192.168.1.10:8000/api';
```

Panitia juga bisa mengubah alamat langsung dari tab **Akun** di aplikasi;
nilainya disimpan di `expo-secure-store`. Ponsel dan komputer harus berada
dalam jaringan Wi-Fi yang sama. Untuk emulator Android, gunakan
`http://10.0.2.2:8000/api` (sudah menjadi nilai bawaan).

### Memasang APK

1. Ambil file `release/simpul-release.apk` (build release lokal, ±79 MB,
   paket `com.diskominfo.simpul`, dapat dipasang di Android 7.0+).
2. Salin ke ponsel Android 10+, buka file, izinkan instal dari sumber tidak dikenal.
3. Di aplikasi, tekan tombol pengaturan server bila alamat API perlu diganti.

> APK dibangun lokal dari source ini (`npx expo prebuild --platform android`
> lalu `gradlew assembleRelease`). Source Expo juga tetap dapat dijalankan
> lewat Expo Go untuk pengembangan.

---

## 5. Akun uji (data fiktif, Bagian 5.2 dokumen)

| Peran | Username / email | Password | Perangkat daerah |
| --- | --- | --- | --- |
| Admin Diskominfo | `admin` | `Admin#2026` | Diskominfo |
| Developer | `dev1` | `Dev#2026` | Diskominfo |
| Developer | `dev2` | `Dev#2026` | Diskominfo |
| Operator | `operator.dinas` | `Operator#2026` | Dinas Contoh A |
| Operator | `operator.kecamatan` | `Operator#2026` | Kecamatan Contoh B |

Seeder juga membuat 5 perangkat daerah dan 15 permintaan yang tersebar di semua
status dan prioritas, lengkap dengan riwayat statusnya.

---

## 6. Endpoint API

Semua respons memakai struktur:

```json
{
  "success": true,
  "message": "Data permintaan berhasil diambil",
  "data": [],
  "meta": {}
}
```

`meta` berisi `page`, `per_page`, `total` untuk endpoint daftar. Untuk respons lain
berupa objek kosong. Galat memakai `success: false` dan, untuk 422, field `errors`.

### Endpoint wajib

| Metode | Path | Auth | Fungsi |
| --- | --- | --- | --- |
| POST | `/api/login` | tidak | Login, returns token dan data user |
| POST | `/api/logout` | Bearer | Mencabut token aktif |
| GET | `/api/me` | Bearer | Data user yang login |
| GET | `/api/permintaan` | Bearer | Daftar sesuai hak akses; `status`, `page`, `per_page` |
| GET | `/api/permintaan/{id}` | Bearer | Detail + riwayat status |

### Endpoint tambahan

| Metode | Path | Keterangan |
| --- | --- | --- |
| POST | `/api/permintaan` | Operator membuat permintaan |
| POST | `/api/permintaan/{id}/status` | Ubah status lewat API |

### Contoh pemakaian

```bash
# Login
curl -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin#2026"}'

# Pakai token
curl http://localhost:8000/api/permintaan?status=diverifikasi&per_page=5 \
  -H 'Authorization: Bearer <token>'

# Detail
curl http://localhost:8000/api/permintaan/1 -H 'Authorization: Bearer <token>'

# Logout
curl -X POST http://localhost:8000/api/logout -H 'Authorization: Bearer <token>'
```

Koleksi Postman lengkap ada di `docs/postman_collection.json`.

### Kode HTTP

| Kode | Dipakai saat |
| --- | --- |
| 200 | Berhasil |
| 401 | Token tidak ada / salah / dicabut, atau login gagal |
| 403 | Token sah tetapi tidak berhak |
| 404 | Data tidak ditemukan |
| 422 | Validasi gagal (rincian di `errors`) |
| 500 | Galat server, tanpa stack trace |

Contoh respons galat 403:

```json
{
  "success": false,
  "message": "Anda tidak berhak mengakses permintaan ini.",
  "data": null,
  "meta": {}
}
```

---

## 7. Fitur selesai dan belum selesai

### Selesai
- Login/logout web (session) dan API (Sanctum Bearer token), password di-hash `bcrypt`.
- Tiga peran dengan pembatasan di backend: admin, developer, operator.
- Enam status dengan aturan perpindahan ditegakkan di `PermintaanService`.
- Riwayat status otomatis (siapa, kapan, dari ke status apa, catatan).
- CRUD permintaan sesuai hak akses; validasi server-side tiap field.
- Unggah lampiran PDF/JPG/PNG maksimal 2 MB, disimpan di `storage/app/public/lampiran`.
- Dashboard jumlah per status; admin juga melihat per perangkat daerah dan prioritas.
- Tabel DataTables server-side: pencarian, pengurutan, paginasi, filter status/prioritas/PD.
- Form request dengan validasi client-side + server-side dan pesan per field.
- Detail permintaan dengan riwayat, lampiran, dan tombol aksi sesuai peran.
- Satu aksi memakai Fetch API tanpa reload halaman (perubahan status).
- Navigasi web memakai **Hotwire Turbo**; flash message memakai **SweetAlert2**
  bertema sama dengan aplikasi; tipografi memakai Plus Jakarta Sans.
- Mobile: login, daftar + filter, detail + riwayat, ajukan baru, ganti alamat API, logout.
- Data master pengguna dan perangkat daerah (admin).
- Migration + seeder, ERD, Postman collection, `.env.example`.
- Web dan mobile memakai tema UI `UiProyek` (hijau tua, krem, kartu pastel).

### Belum selesai / dicatat jujur
- APK release sudah termasuk di `release/simpul-release.apk` (build lokal,
  bukan EAS cloud); source Expo dapat dibangun ulang lewat prebuild + Gradle.
- Pengiriman notifikasi email/WA tidak dibuat karena tidak diminta dokumen.
- Fitur kamera/GPS tidak dibuat (opsional sesuai dokumen).
- Endpoint API untuk menghapus permintaan tidak dibuat; penghapusan tersedia di web.

---

## 8. Pustaka dan template pihak ketiga

| Pustaka | Kegunaan | Lisensi |
| --- | --- | --- |
| Laravel 12 | Backend, routing, ORM, validasi, migrasi | MIT |
| Laravel Sanctum | Token API | MIT |
| Bootstrap 5.3.3 | Tampilan responsif web | MIT |
| Bootstrap Icons 1.11.3 | Ikon antarmuka web (navigasi, tombol, kartu status) | MIT |
| @expo/vector-icons (Ionicons) | Ikon tabBar aplikasi mobile | MIT |
| Hotwire Turbo 8.0.5 | Navigasi web tanpa reload; progress bar digayakan emas | MIT |
| Tom Select 2.4.3 | Dropdown pintar yang bisa dicari (form & modal master) | MIT |
| DataTables 1.13.8 | Tabel interaktif | MIT |
| jQuery 3.7.1 | Dependency DataTables | MIT |
| AdminLTE / template admin | **Tidak dipakai** — seluruh UI ditulis sendiri | - |
| Expo SDK 58 | Runtime React Native | MIT |
| React Navigation | Navigasi layar mobile | MIT |
| expo-secure-store | Penyimpanan token aman | MIT |

Seluruh kode aplikasi ditulis untuk tugas ini dalam rentang 51 jam. Tidak ada
starter kit atau template admin yang dipakai.

---

## 9. Pengumpulan

```bash
# Di akar repositori
git add .
git commit -m "dokumentasi akhir dan snapshot"
git tag snapshot-10des
git push origin main --tags
```

Kirim tautan repositori, hash commit terakhir, dan tautan APK melalui
`https://s.id/UjiKompetensi-FullstackDeveloper` sebelum 10 Desember 2026 23.59 WIB.

---

## 10. Asumsi yang perlu dikonfirmasi ke panitia

Dokumen tugas belum mencontohkan respons `/api/login`, bentuk `errors` pada 422,
dan tanggal sesi praktik (tertulis 11–12 Desember di Bagian 6.3, 14 Desember di
Bagian 1). Asumsi yang dipakai di implementasi ini:

1. Token dikirim di `data.token`, dengan `data.user` berisi data pengguna.
2. `meta` selalu ada; berisi objek kosong bila tidak relevan.
3. `errors` berupa objek `{ field: ["pesan"] }`.
4. Sesi praktik mengikuti Bagian 8.1, yaitu 11 Desember 2026.

Asumsi ini sengaja dicantumkan supaya bisa dikoreksi tanpa mengubah arsitektur.
