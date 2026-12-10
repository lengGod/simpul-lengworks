# Sistem Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah

Sistem untuk mengelola permintaan pembuatan, pengembangan, dan perbaikan aplikasi
perangkat daerah — dari pengajuan oleh operator, verifikasi dan persetujuan admin,
penugasan developer, sampai pekerjaan selesai. Antarmuka web (Laravel) dan aplikasi
mobile Android (React Native/Expo) memakai satu backend dan satu database yang sama.

- **Peserta:** Galang Samudro
- **Backend:** Laravel 12 (PHP 8.2+) dengan REST API Sanctum
- **Web:** Blade + Bootstrap 5 + DataTables + Hotwire Turbo
- **Database:** MySQL 8 / MariaDB 10.6+
- **Mobile:** React Native 0.88 via Expo SDK 58 (Android 10+)

Seluruh data di repositori ini adalah data uji fiktif; tidak ada data pribadi
atau data pemerintah asli.

## Arsitektur

```
Operator / Admin / Developer
        │
        ├── Web (Blade, sesi login) ──┐
        │                             ├──> Laravel ──> MySQL/MariaDB
        └── Mobile (Bearer Sanctum) ──┘        └──> disk privat (lampiran)
```

- Web dan mobile tidak punya logika bisnis sendiri untuk status: semua
  perpindahan status melewati satu service (`PermintaanService`) dan semua
  hak akses ditegakkan Policy di server, sehingga aturan di kedua kanal
  selalu sama.
- Web memakai sesi Laravel + CSRF; API/mobile memakai token Sanctum yang
  disimpan di `expo-secure-store`.

## Cuplikan tampilan

Web — login, dashboard, dan daftar permintaan:

<p>
  <img src="docs/screenshots/web-login.png" alt="Login web" width="720">
</p>
<p>
  <img src="docs/screenshots/web-dashboard.png" alt="Dashboard web" width="720">
</p>
<p>
  <img src="docs/screenshots/web-permintaan.png" alt="Daftar permintaan web" width="720">
</p>

Mobile (mockup perangkat dari emulator Pixel 7):

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-login-mockup.png" alt="Login mobile" width="230"><br>Login</td>
    <td align="center"><img src="docs/screenshots/mobile-daftar-mockup.png" alt="Daftar permintaan mobile" width="230"><br>Daftar permintaan</td>
    <td align="center"><img src="docs/screenshots/mobile-detail-mockup.png" alt="Detail permintaan mobile" width="230"><br>Detail permintaan</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-ajukan.png" alt="Ajukan permintaan mobile" width="230"><br>Ajukan baru</td>
    <td align="center"><img src="docs/screenshots/mobile-akun.png" alt="Akun mobile" width="230"><br>Akun</td>
    <td align="center"><img src="docs/screenshots/web-dashboard-mobile.png" alt="Dashboard web di layar kecil" width="230"><br>Web di layar kecil</td>
  </tr>
</table>

Screenshot lain (detail web, modal pengguna) ada di folder `docs/screenshots/`.

## Menjalankan aplikasi

### Yang dibutuhkan

- **Docker** (cara tercepat), *atau*:
- PHP 8.2+ (ekstensi `pdo_mysql`, `mbstring`, `xml`, `gd`, `zip`, `intl`) dan Composer 2+
- MySQL 8+ atau MariaDB 10.6+
- Node.js 20+ dan npm (untuk mobile)
- Android SDK hanya bila ingin membangun APK sendiri dari source

### Cara 1 — Docker (disarankan)

```bash
docker compose up -d --build
docker compose logs -f app
```

Selesai — tidak ada perintah manual lain. Saat pertama kali jalan, container
otomatis membuat `.env`, membangkitkan `APP_KEY`, menjalankan migrasi, dan
mengisi data awal hanya bila database masih kosong.

- Web: <http://localhost:8000>
- Database: port `3307` di host (`permintaan_app`, user `appuser` / `appsecret`)
- Reset total: `docker compose down -v && docker compose up -d --build`

### Cara 2 — Lokal tanpa Docker

Backend dan database:

```bash
cd backend
composer install
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
```

Atur `.env` sesuai database Anda (`DB_HOST`, `DB_PORT`, `DB_DATABASE`,
`DB_USERNAME`, `DB_PASSWORD`), buat database-nya, lalu:

```bash
mysql -u root -p -e "CREATE DATABASE permintaan_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

```bash
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```

Buka `http://localhost:8000` — halaman login akan muncul. Opsi
`--host=0.0.0.0` wajib agar aplikasi di HP/emulator bisa menjangkau server;
tanpa itu server hanya mendengarkan `localhost`.

Mobile, mode pengembangan (Expo Go):

```bash
cd mobile
npm install
npx expo start
```

Pindai QR dengan Expo Go dari HP yang berada di **Wi‑Fi yang sama** dengan PC.
Bila URL yang tercetak bukan IP PC Anda saat ini, ketik manual di Expo Go:
`exp://<IP-PC>:8081`.

Mobile, APK mandiri (tanpa Metro):

1. Pasang `release/simpul-release.apk` di HP Android.
2. Di layar login, ketuk tombol **Server** di kanan atas, isi alamat backend
   di jaringan lokal, contoh `http://192.168.1.10:8000/api`, lalu **Simpan server**.
   Alamat ini juga bisa diganti kapan saja dari tab **Akun**.
   Untuk emulator Android, alamat bawaannya sudah `http://10.0.2.2:8000/api`.
3. Login dengan akun uji di bawah.

> Bila HP tidak bisa terhubung: samakan Wi‑Fi (bukan mode guest), pastikan
> backend jalan dengan `--host=0.0.0.0`, dan izinkan `php.exe` lewat Windows
> Firewall untuk jaringan Private. Tes cepat dari browser HP:
> `http://<IP-PC>:8000/api/me` harus menjawab JSON 401.

## Akun uji

| Peran | Username | Password | Perangkat daerah |
| --- | --- | --- | --- |
| Admin | `admin` | `Admin#2026` | Diskominfo |
| Developer | `dev1` | `Dev#2026` | Diskominfo |
| Developer | `dev2` | `Dev#2026` | Diskominfo |
| Operator | `operator.dinas` | `Operator#2026` | Dinas Contoh A |
| Operator | `operator.kecamatan` | `Operator#2026` | Kecamatan Contoh B |

Seeder membuat 5 perangkat daerah dan 15 permintaan yang tersebar di semua
status dan prioritas, lengkap dengan riwayat statusnya.

## API

Semua respons berstruktur sama:

```json
{
  "success": true,
  "message": "Data permintaan berhasil diambil",
  "data": [],
  "meta": {}
}
```

`meta` berisi `page`, `per_page`, `total` untuk endpoint daftar; untuk respons
lain berupa objek kosong. Galat memakai `success: false`, dan untuk
validasi (422) menyertakan rincian di field `errors`.

| Metode | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| POST | `/api/login` | — | Login, mengembalikan token dan data pengguna |
| POST | `/api/logout` | Bearer | Mencabut token yang dipakai |
| GET | `/api/me` | Bearer | Data pengguna yang sedang login |
| GET | `/api/permintaan` | Bearer | Daftar sesuai hak akses; parameter `status`, `page`, `per_page` |
| GET | `/api/permintaan/{id}` | Bearer | Detail + riwayat + lampiran |
| POST | `/api/permintaan` | Bearer | Buat permintaan (operator) |
| PUT | `/api/permintaan/{id}` | Bearer | Koreksi isi permintaan pemilik saat masih Diajukan |
| DELETE | `/api/permintaan/{id}` | Bearer | Hapus permintaan pemilik saat masih Diajukan |
| POST | `/api/permintaan/{id}/status` | Bearer | Ubah status sesuai aturan peran |
| GET | `/api/developers` | Bearer (admin) | Daftar developer untuk penugasan |
| GET | `/api/lampiran/{lampiran}` | Tanda tangan URL | Berkas lampiran (URL dibuatkan respons detail, berlaku 60 menit) |

Tanggal `target_tanggal` diterima dalam format `YYYY-MM-DD` maupun
`DD-MM-YYYY` dan selalu dikirim sebagai `YYYY-MM-DD`.

Contoh:

```bash
# Login
curl -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"Admin#2026"}'

# Daftar permintaan
curl "http://localhost:8000/api/permintaan?status=diverifikasi&per_page=5" \
  -H 'Authorization: Bearer <token>'
```

Koleksi Postman lengkap (termasuk skrip penyimpanan token otomatis dan kasus
galat) ada di [`docs/postman_collection.json`](docs/postman_collection.json).

Kode HTTP: `200` berhasil · `401` token tidak ada/salah/login gagal ·
`403` token sah tetapi tidak berhak · `404` data tidak ditemukan ·
`422` validasi gagal · `500` galat server tanpa stack trace.

## Fitur

- **Peran dan hak akses di server**: admin, developer, operator — ditegakkan
  Policy + middleware, bukan hanya menyembunyikan tombol.
- **Enam status** (`diajukan → diverifikasi → disetujui → dikerjakan → selesai`,
  plus `ditolak`) dengan aturan perpindahan satu tempat di
  `app/Services/PermintaanService.php`; setiap perpindahan tercatat di riwayat.
- **Prioritas** ditetapkan admin saat menyetujui (bersamaan dengan penugasan
  developer), bukan dipilih pemohon saat mengajukan.
- **Lampiran** PDF/JPG/PNG maks 2 MB: disimpan di disk privat, hanya dilayani
  lewat route terproteksi (unduh/pratinjau di web, URL bertanda tangan di API),
  bisa **diganti/dihapus** dari form ubah (web dan mobile).
- **Web**: dashboard statistik, tabel DataTables server-side (cari, urut,
  paginasi, filter), form dengan date picker berformat `DD-MM-YYYY`,
  perubahan status via Fetch tanpa reload, modal master data
  (pengguna & perangkat daerah, khusus admin).
- **Mobile**: login, daftar dengan cari/filter/sortir, detail + riwayat +
  aksi status sesuai peran, ajukan dan ubah permintaan (operator),
  lihat/unduh lampiran, ganti alamat API dari aplikasi, logout.
- **Keamanan**: password bcrypt, token mobile di `expo-secure-store`,
  throttle login, header keamanan (nosniff, frame, CSP), CSRF di web.
  Rinciannya di [`docs/laporan-pentest.md`](docs/laporan-pentest.md).

Belum termasuk: pengiriman notifikasi email/WhatsApp dan deployment ke
server publik — aplikasi dijalankan dari README ini di jaringan lokal.

## Struktur repositori

```
/backend     Kode web + API Laravel (app, database, routes, tests)
/mobile      Kode React Native (Expo): screens, components, services, context
/docker      Dockerfile, nginx.conf, supervisor.conf, entrypoint.sh
/docs        ERD, koleksi Postman, screenshot, laporan pentest, pernyataan AI
/release     APK Android hasil build (simpul-release.apk)
```

## Pustaka utama

| Pustaka | Kegunaan |
| --- | --- |
| Laravel 12 + Sanctum | Backend, routing, ORM, validasi, token API |
| Bootstrap 5, DataTables, Hotwire Turbo, Tom Select, SweetAlert2 | Antarmuka web |
| Expo SDK 58, React Navigation, expo-secure-store | Aplikasi mobile |
| expo-file-system, expo-web-browser, expo-sharing | Unggah/lihat/unduh lampiran mobile |
| MySQL 8 / MariaDB | Database relasional (skema di `docs/erd.md`) |

Seluruh kode aplikasi ditulis untuk proyek ini; tidak memakai starter kit
atau template admin.
