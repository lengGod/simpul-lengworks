# Catatan Teknis & Bahan Wawancara

Dokumen ini sengaja ditulis dengan bahasa sehari-hari supaya mudah dihafal dan
dijelaskan ulang tanpa melihat kode. Baca ini sebelum sesi uji 11 Desember.

---

## 1. Keputusan utama dan alasannya

| Keputusan | Alasan singkat |
| --- | --- |
| Laravel 12 | Paling familiar, bawaan routing/validasi/ORM/migrasi, dan didukung Sanctum untuk token. |
| Satu `PermintaanService` untuk semua perubahan status | Web dan API memakai aturan yang sama. Kalau aturan diubah, cukup satu tempat. |
| `PermintaanPolicy` + middleware `role` | Hak akses ditegakkan di backend, bukan hanya menyembunyikan tombol (sesuai Bagian 3.1). |
| Tabel tanpa akhiran jamak | Eloquent akan mengira `perangkat_daerah` → `perangkat_daerahs`. Setiap model memakai `$table` eksplisit. |
| Topbar + modal keluar | Navigasi memakai topbar agar konten full-width; tombol Keluar membuka modal konfirmasi sebelum sesi diakhiri. Tampilan diuji pada lebar 360px: halaman tidak luber ke samping, tabel menggulir di dalam containernya, modal muat layar. Area yang bisa digeser diberi keterangan "Geser" (pil di nav mobile, teks di atas tabel), dan aplikasi memiliki footer dengan copyright nama peserta. |
| MySQL/MariaDB sejak awal | Sesuai Bagian 5.3. Migrasi dan indeks diuji langsung di MariaDB 11.8 lokal, bukan hanya SQLite. |
| `expo-secure-store` untuk token | Token tidak disimpan sebagai teks biasa di AsyncStorage (Bagian 4.3). |
| Alamat API di `mobile/config.js` | Panitia tinggal mengubah satu baris; tidak perlu membuka tiap layar. |
| Status disimpan huruf kecil (`diajukan`) | Contoh respons di dokumen memakai huruf kecil. Label di UI tetap "Diajukan". |

---

## 2. Potongan kode yang paling sering ditanya

### Aturan perpindahan status

`app/Services/PermintaanService.php`

```php
public function transisi(): array
{
    return [
        'diajukan'     => ['diverifikasi' => 'admin', 'ditolak' => 'admin'],
        'diverifikasi' => ['disetujui' => 'admin'],
        'disetujui'    => ['dikerjakan' => 'developer'],
        'dikerjakan'   => ['selesai' => 'developer'],
    ];
}
```

Cara menjelaskan:
- Array ini adalah **tabel Bagian 3.2** yang ditulis sebagai kode.
- Kuncinya adalah status asal; nilainya pasangan `status tujuan => peran yang boleh`.
- Status `ditolak` dan `selesai` tidak punya entri, jadi tidak bisa keluar lagi.
- `validasi()` mengecek: status tujuan dikenal → transisi ada → peran cocok →
  developer yang ditugaskan (kalau perannya developer) → syarat tambahan.
- `ubahStatus()` membungkus update + catatan riwayat dalam `DB::transaction()`,
  jadi kalau salah satu gagal, semuanya dibatalkan.

### Hak akses operator

`app/Policies/PermintaanPolicy.php`

```php
return $user->isOperator()
    && $permintaan->perangkat_daerah_id !== null
    && (int) $permintaan->perangkat_daerah_id === (int) $user->perangkat_daerah_id;
```

Cara menjelaskan:
- Developer hanya melihat permintaan yang `developer_id`-nya sama dengan `id` dirinya.
- Admin melihat semua.
- Operator **bisa melihat semua permintaan dalam PD-nya**, tapi **hanya bisa
  mengubah/menghapus permintaan yang ia buat sendiri dan masih berstatus Diajukan**.
- Ini sesuai kontradiksi yang ada di dokumen: "melihat permintaan perangkat
  daerahnya" vs "mengubah permintaan miliknya". Saya memisahkan hak lihat dan hak ubah.

### Respons API seragam

`app/Support/ApiResponse.php`

```php
return response()->json([
    'success' => true,
    'message' => $message,
    'data' => $data,
    'meta' => $meta ?? (object) [],
], $status);
```

Cara menjelaskan:
- `meta` sengaja selalu ada supaya strukturnya seragam. Untuk endpoint bukan daftar,
  nilainya objek kosong `{}`, bukan `[]`, supaya tetap terbaca sebagai objek.
- Error 422 menambahkan key `errors` berisi `{ field: ["pesan"] }`.

---

## 3. Kalau disuruh membuat perubahan kecil di sesi praktik

Contoh: **tambah status baru `Ditunda` yang hanya bisa dilakukan admin dari `Diverifikasi`.**

1. `app/Support/Konstanta.php` — tambah `'ditunda'` ke `STATUS`, `STATUS_LABEL`, `STATUS_COLOR`.
2. `app/Services/PermintaanService.php` — tambah di `transisi()`:
   `'diverifikasi' => ['disetujui' => 'admin', 'ditunda' => 'admin']`.
3. `database/migrations/...` — **tidak perlu** mengubah kolom, karena `status` bertipe
   string, bukan ENUM. Ini keputusan sengaja supaya perubahan status mudah.
4. `resources/views/permintaan/show.blade.php` — tombol aksi muncul otomatis karena
   sudah di-loop dari `$transisi`.
5. Mobile — warna status ditambahkan di `utils/status.js`.
6. Jalankan ulang: `php artisan migrate:fresh --seed` bila ingin data bersih.

Contoh lain: **mengubah batas lampiran 2 MB → 5 MB**:
- `StorePermintaanRequest.php` dan `UpdatePermintaanRequest.php`: `max:5120`.
- `config/filesystems.php` tidak diubah; validasi sudah di server.
- README dan teks form ikut diperbarui.

---

## 4. Pertanyaan yang mungkin muncul dan jawaban singkat

**Q: Kenapa tidak pakai template admin?**
A: Supaya penilaian fokus pada kode yang saya tulis sendiri. UI dibuat manual dengan
Bootstrap 5 mengikuti referensi `UiProyek`.

**Q: Bagaimana kalau operator mengetik URL detail permintaan PD lain?**
A: `PermintaanController::show()` memanggil `$this->authorize('view', $permintaan)`.
Policy mengembalikan false → 403. Di API, `show()` juga mengembalikan 403 sebelum
data dikirim. Ini sudah diuji dengan akun `operator.kecamatan` mengakses permintaan
milik `Dinas Contoh A`.

**Q: Kenapa 403, bukan 404, untuk kasus itu?**
A: Dokumen Bagian 4.2 eksplisit meminta 403. Untuk ID yang benar-benar tidak ada,
kode mengembalikan 404. Urutannya: cek data ada → baru cek hak.

**Q: Bagaimana mencegah SQL injection dan XSS?**
A: Query memakai Eloquent/query builder berparameter. Di Blade semua nilai dibootstrap
dengan `{{ }}` (auto-escape). Di DataTables, HTML aksi dirakit dengan `e()` untuk
setiap nilai yang berasal dari database.

**Q: Di mana CSRF?**
A: Semua form web memakai `@csrf`. Middleware `ValidateCsrfTokens` dikecualikan
hanya untuk `api/*`, karena API memakai Bearer token.

**Q: Kenapa password seeder pakai `bcrypt()` langsung?**
A: Seeder hanya dijalankan sekali saat menyiapkan data uji. Model `User` juga punya
cast `'password' => 'hashed'`, jadi password yang dibuat lewat form/master data tetap
ter-hash otomatis. Tidak ada password plaintext di kode atau di API response.

**Q: Apakah token bisa dipakai setelah logout?**
A: Tidak. `/api/logout` memanggil `currentAccessToken()->delete()`. Sudah diuji:
request `/api/me` setelah logout mengembalikan 401.

**Q: Kenapa `nomor` perlu `lockForUpdate()`?**
A: Dua operator bisa mengajukan bersamaan. Tanpa lock, keduanya bisa mendapat
`REQ-2026-0016`. Dengan lock di dalam transaksi, nomor tetap unik.

**Q: Kenapa tidak pakai ENUM di database untuk status?**
A: Supaya perubahan aturan/status tidak butuh migrasi baru, dan SQLite yang dipakai
untuk uji lokal tetap kompatibel dengan MySQL. Validasi nilai ada di `Konstanta`.

---

**Q: Kenapa tabel web menampilkan 10 data per halaman?**
A: Mengikuti contoh format respons Bagian 4.2 dokumen (`"per_page": 10`).
Pengguna tetap bisa memilih 5/25/50 lewat menu di bawah tabel; API menerima
parameter yang sama (`per_page`, `page`). Saat tabel memuat data, overlay
"Memuat data..." dengan lingkaran berputar tampil di dalam container tabel
(`.table-wrap`), digerakkan event `processing.dt` DataTables; indikator
memuat bawaan DataTables dimatikan agar tidak dobel. Overlay dicari ulang
dari elemen tabel setiap gambar ulang karena DataTables mengganti elemen
pembungkusnya. Prefetch Turbo dimatikan (`turbo-prefetch=false`) karena di
server pengembangan satu-utas puluhan prefetch latar belakang terlihat
seperti aplikasi terus-menerus fetch dan menunda navigasi yang sebenarnya. Area isi tabel dibuat scroll sendiri
(`.table-scroll`, header `sticky`) supaya saat data digeser, filter dan
pagination di luar tabel tetap diam. Catatan bug: CSS bawaan DataTables
memberi `position: relative` pada kolom yang bisa diurutkan sehingga sticky
hanya bekerja pada kolom Jalur/Aksi; diperbaiki dengan menaikkan spesifisitas
selector header tabel. Pagination DataTables berbentuk
`<ul class="pagination"><li class="page-item"><a class="page-link">`, jadi
yang digayakan tema adalah `.page-link`-nya. Seluruh elemen DataTables lain
(ikon sortir, baris hover/selang-seling, keadaan kosong, indikator loading,
scrollbar) juga ditimpa CSS tema di `theme.css`, dan teks bahasa tabel diatur
di konfigurasi DataTables pada `app.js`. Tabel master (perangkat daerah &
pengguna) memakai pola tampilan yang sama persis dengan tabel permintaan,
tetapi client-side karena datanya kecil dan khusus admin; tabel permintaan
tetap server-side karena volumenya bisa besar dan difilter di server.
Form tambah/ubah kedua halaman master memakai satu modal yang dipakai ulang
(isi form diambil dari atribut data tombol pemicu, tujuan & metode form
dikirim sebagai input tersembunyi agar modal bisa dibuka kembali dengan
benar setelah validasi gagal). Dropdown isian memakai Tom Select yang bisa
dicari dan digayakan tema; instance-nya dihancurkan pada
`turbo:before-cache` agar snapshot halaman Turbo tetap bersih. Dropdown
ditempel ke `<body>` (`dropdownParent: 'body'`) agar tidak terpotong
overflow modal, dan posisinya disesuaikan saat event `dropdown_open`:
bila ruang bawah tidak cukup, dropdown dibalik ke atas field-nya dan
tinggi area opsi dibatasi agar isinya bisa di-scroll.

**Q: Semua pesan galatnya Bahasa Indonesia?**
A: Ya. Terjemahan validasi/auth/pagination dipasang di `lang/id`, halaman
galat 403/404/419/500 memakai tampilan sendiri berbahasa Indonesia, teks
dropdown Tom Select diatur di `render` pada `app.js` (kuncinya `no_results`),
dan form modal/status memakai `novalidate` agar tidak muncul balon galat
bawaan browser yang bahasanya tergantung locale browser.

**Q: Kenapa handler JavaScript-nya memakai delegasi event?**
A: Hotwire Turbo mengganti isi `<body>` setiap pindah halaman. Listener yang
dipasang ke elemen akan ikut hilang. Karena itu semua handler (filter tabel,
tombol prioritas, ubah status, konfirmasi hapus) didelegasikan di `document`
pada `public/js/app.js`, dan DataTables diinisialisasi lewat event `turbo:load`.
Flash message dikirim sebagai JSON tersembunyi (`partials/alerts.blade.php`)
lalu ditampilkan SweetAlert2 oleh `app.js` — cara ini tetap terbawa setelah
navigasi Turbo. Tampilan SweetAlert2 sengaja dibiarkan bawaan, hanya warna
tombolnya diganti lewat parameter resmi (`confirmButtonColor` emas,
`cancelButtonColor` hijau tua): animasi popup kustom terbukti membuat popup
gagal menutup karena proses tutup SweetAlert2 digerakkan `animationend`. Form unggah lampiran sengaja memakai `data-turbo="false"`
supaya unggahan berkas stabil.

## 4b. Catatan mobile

- **Navigasi:** React Navigation (stack untuk Login/Detail, bottom tabs untuk
  Permintaan / Ajukan baru / Akun). Alasan: strukturnya jelas dan mudah dijelaskan.
- **`services/api.js` adalah satu-satunya tempat `fetch`.** Layar tidak pernah
  memanggil `fetch` langsung. Galat jaringan dan galat 401/403/422 dibedakan.
- **`AuthContext` adalah satu-satunya tempat status login.** Token disimpan di
  `expo-secure-store`, bukan AsyncStorage biasa.
- **Alamat API** bisa diganti di `config.js` ATAU lewat tab Akun. Nilai dari tab
  Akun disimpan di SecureStore dan dipakai `getApiUrl()` setiap kali request.
- **Filter chip** dihitung di sisi aplikasi dari data yang sudah difilter server
  sesuai peran. Tidak ada endpoint khusus untuk filter chip.

**Q: Kenapa tidak pakai Flutter?**
A: Tugas mengizinkan Flutter atau React Native. Saya memilih React Native karena
sudah akrab dengan JavaScript/TypeScript dan bisa memakai library React Navigation.
Keduanya tetap saya pelajari untuk wawancara.

**Q: Kenapa tidak ada ubah status di mobile?**
A: Dokumen Bagian 4.3 hanya mewajibkan Login, Daftar, Detail, dan (nilai tambah)
Logout. Tombol status sudah ada di web; mobile sengaja dibuat ringan dan sesuai
peran operator yang hanya melihat status.

## 5. Hasil uji yang sudah dijalankan

| Uji | Hasil |
| --- | --- |
| `migrate:fresh --seed` dari kosong | 5 PD, 5 user, 15 permintaan, riwayat sesuai status |
| Login API (admin, operator) | 200, token diterima |
| Login salah | 401 |
| `/api/me` tanpa token | 401 |
| `/api/permintaan?status=diverifikasi&per_page=2` | 200, `meta.page/per_page/total` benar |
| `/api/permintaan/9999` | 404 |
| Operator mengakses permintaan PD lain | 403 |
| Parameter `status=bootstrap` | 422 + `errors` |
| Logout lalu pakai token lama | 401 |
| Web login → dashboard → DataTables AJAX | 200 |
| Web ubah status `diajukan → diverifikasi` | 302, riwayat bertambah 1 |
| Web ubah status `diverifikasi → selesai` | ditolak, riwayat tidak bertambah |
| `php artisan test` | 8 test lulus (22 assertion) |
| `npx expo export --platform android` | bundle berhasil, 860 modul |

---

## 6. Yang masih perlu disiapkan manual sebelum pengumpulan

- Isi nama di `README.md` dan `docs/pernyataan-ai.md`.
- Konfirmasi ke panitia: format token login, bentuk `errors`, tanggal praktik
  (dokumen menyebut 11–12 dan 14 Desember).
- Tangkap screenshot ke `docs/screenshots/`.
- Build APK ke `release/`, atau tulis jujur di README bila belum selesai.
- Buat tag `snapshot-10des` dan push.
