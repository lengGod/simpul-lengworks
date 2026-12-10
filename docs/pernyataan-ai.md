# Pernyataan Penggunaan AI

Nama peserta: Galang Samudro

Alat AI yang dipakai: OpenCode (asisten berbasis LLM).

Saya menggunakan AI hanya sebagai bantuan **sebagian**, terutama untuk
menyusun kerangka awal (boilerplate), contoh tampilan antarmuka, dan membantu
menelusuri bug yang muncul saat pengujian. Saya tidak mengklaim seluruh kode
adalah tulisan tangan saya sendiri. Keputusan aturan bisnis (alur status,
hak akses tiap peran, format API) saya tentukan dan periksa sendiri, lalu
setiap bagian saya jalankan dan uji ulang sebelum dipakai.

Saya menyadari pemahaman saya masih perlu terus dilatih. Bila saat pengujian
ada potongan kode yang belum bisa saya jelaskan secara mendalam, saya akan
mengakuinya dengan jujur dan menjelaskan sebatas yang saya pahami, sambil
menunjukkan cara saya menelusuri serta mengujinya.

| Bagian / berkas | Bentuk bantuan AI | Cara saya memverifikasi |
| --- | --- | --- |
| `backend/database/migrations/`, `app/Services/PermintaanService.php`, `app/Policies/PermintaanPolicy.php` | Kerangka awal migrasi, tabel transisi status, dan policy | `migrate:fresh --seed` dari database kosong; menguji tiap perpindahan status dan mencoba akses lintas perangkat daerah (harus 403) |
| `backend/app/Http/Controllers/Api/`, `backend/resources/views/` | Contoh controller API dan markup tampilan awal | Menguji dengan Postman/curl (200, 401, 403, 404, 422) dan membuka web pada 360 px, tablet, desktop |
| `mobile/` | Kerangka layar login, daftar, detail, dan bantuan perbaikan bug jaringan/unggahan | Menjalankan aplikasi di emulator dan HP fisik (Realme 6), menguji login, ajukan dengan lampiran, serta ganti alamat server |
| `README.md`, `docs/` | Merapikan tulisan dokumentasi dan laporan pengujian | Mengikuti langkah README dari instalasi bersih dan menjalankan ulang koleksi Postman sampai lulus |

Saya menyatakan memahami seluruh kode yang saya serahkan dan
sanggup menjelaskan serta mengubahnya tanpa bantuan AI.

Tanggal: 10 Desember 2026  Tanda tangan / nama: Galang Samudro
