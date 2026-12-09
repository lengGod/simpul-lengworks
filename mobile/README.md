# Mobile — Simpul (React Native / Expo)

Aplikasi operator perangkat daerah untuk melihat status permintaan. Tujuan utamanya
sesuai Bagian 4.3 dokumen: login, daftar permintaan, detail permintaan, logout,
dan alamat API yang bisa diubah tanpa mengubah kode.

## Menjalankan

```bash
npm install
npx expo start
```

- Emulator Android: tekan `a`. Alamat API bawaan sudah `http://10.0.2.2:8000/api`.
- Ponsel fisik: scan QR dengan Expo Go. Ubah alamat API lewat tab **Akun**
  menjadi IP komputer/server di jaringan yang sama, mis. `http://192.168.1.10:8000/api`.

## Struktur

```
config.js                 alamat API default + kunci penyimpanan
services/api.js           pemanggilan endpoint, token Bearer, penanganan galat
context/AuthContext.js    state management auth (Context + hooks)
utils/status.js           label, warna, dan posisi jalur status
components/               StatusBadge dan ProgressLine
screens/                  Login, Daftar, Detail, Ajukan, Akun
App.js                    navigasi (stack + bottom tabs)
```

Pemisahan ini sengaja dibuat supaya mudah dijelaskan: layar hanya mengatur
tampilan, `services/api.js` satu-satunya tempat `fetch`, dan `AuthContext`
satu-satunya tempat status login disimpan.

## Fitur

- **Login:** memanggil `/api/login`, pesan galat ditampilkan, token disimpan di
  `expo-secure-store`. Saat dibuka ulang, token dicek lewat `/api/me`.
- **Daftar:** memanggil `/api/permintaan`; indikator loading, data kosong, galat
  jaringan + tombol coba lagi, dan tarik-untuk-muat-ulang tersedia. Filter chip
  Semua / Berjalan / Selesai dihitung dari data yang diterima API.
- **Detail:** memanggil `/api/permintaan/{id}` dan menampilkan riwayat status.
- **Ajukan baru:** endpoint tambahan `/api/permintaan` (nilai tambah).
- **Akun:** menampilkan profil, mengubah alamat API, dan logout (`/api/logout`)
  yang juga menghapus token lokal.

## Build APK

```bash
eas build -p android --profile preview
```

Letakkan APK hasil build di `../release/` sesuai Bagian 7.1 dokumen. Bila build
tidak selesai, cantumkan hal itu dengan jujur di README utama.

## Tampilan

Mengikuti referensi `UiProyek/Mobile Operator@1x.png`: header hijau tua, latar
krem, kartu berbatas hitam, badge status pastel, dan indikator jalur 5 titik
(hijau tua = selesai, kuning = posisi saat ini, putih = belum).
