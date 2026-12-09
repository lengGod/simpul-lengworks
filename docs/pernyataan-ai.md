# Pernyataan Penggunaan AI

Nama peserta: ................................................

Alat AI yang dipakai: OpenCode (asisten berbasis LLM), untuk membantu menulis,
menjelaskan, dan meninjau kode selama masa pengerjaan 51 jam.

| Bagian / berkas | Bentuk bantuan AI | Cara saya memverifikasi |
| --- | --- | --- |
| `backend/database/migrations/` | Membuat kerangka migrasi dan indeks | Menjalankan `migrate:fresh --seed` dari database kosong, memeriksa foreign key dan hasil query |
| `backend/app/Services/PermintaanService.php` | Menyusun tabel transisi valid + validasi syarat | Menguji setiap transisi lewat web dan API; memastikan transisi di luar tabel ditolak |
| `backend/app/Policies/PermintaanPolicy.php` | Menjabarkan hak akses per peran | Login dengan kelima akun uji, mencoba membuka data perangkat daerah lain (harus 403) |
| `backend/app/Http/Controllers/Api/` | Menyesuaikan format respons `success/message/data/meta` | Menguji dengan Node.js `fetch` dan Postman: 200, 401, 403, 404, 422 |
| `backend/resources/views/` | Menyusun markup Bootstrap 5 mengikuti referensi `UiProyek` | Membuka pada lebar 360 px, tablet, dan desktop; memeriksa CSRF dan XSS |
| `mobile/` | Membuat layar login, daftar, detail, dan konfigurasi API | Menjalankan Expo, login ke API lokal, memeriksa token tersimpan dan pull-to-refresh |
| `README.md`, `docs/` | Merapikan dokumentasi instalasi dan daftar endpoint | Mengikuti README dari clone baru dan mencoba setiap perintah |

Saya menyatakan memahami seluruh kode yang saya serahkan dan
sanggup menjelaskan serta mengubahnya tanpa bantuan AI.

Tanggal: ........  Tanda tangan / nama: ................................
