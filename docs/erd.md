# ERD (Entity Relationship Diagram)

Skema database yang saya pakai ada lima tabel. Nama tabel memakai bahasa
Indonesia dan **tanpa akhiran jamak** supaya tidak berubah jadi
`perangkat_daerahs` di Eloquent — karena itu tiap model mendeklarasikan
`protected $table` secara eksplisit. Gambar diagramnya ada di `erd.svg`.

```mermaid
erDiagram
    perangkat_daerah ||--o{ users : "memiliki"
    perangkat_daerah ||--o{ permintaan : "memiliki"
    users            ||--o{ permintaan : "pemohon"
    users            ||--o{ permintaan : "developer"
    permintaan       ||--o{ riwayat_status : "dicatat di"
    users            ||--o{ riwayat_status : "mencatat"
    permintaan       ||--o{ lampiran : "memiliki"

    perangkat_daerah {
        bigint id PK
        string nama
        string kode UK
        string jenis "dinas|badan|kecamatan"
    }
    users {
        bigint id PK
        string name
        string username UK
        string email UK
        string password "hash bcrypt"
        string peran "admin|developer|operator"
        bigint perangkat_daerah_id FK "nullable"
    }
    permintaan {
        bigint id PK
        string nomor UK "REQ-2026-0001"
        string judul
        string jenis
        text deskripsi
        date target_tanggal
        string prioritas "nullable"
        string status "default diajukan"
        bigint perangkat_daerah_id FK
        bigint pemohon_id FK
        bigint developer_id FK "nullable"
        text alasan_penolakan "nullable"
        text catatan_progres "nullable"
        text catatan_penyelesaian "nullable"
    }
    riwayat_status {
        bigint id PK
        bigint permintaan_id FK
        string status_dari "nullable"
        string status_ke
        bigint user_id FK
        text catatan "nullable"
        timestamp waktu
    }
    lampiran {
        bigint id PK
        bigint permintaan_id FK
        string nama_file
        string path
        int ukuran "byte"
        string tipe
    }
```

## Catatan desain

- **`users.perangkat_daerah_id`** hanya diisi untuk operator. Admin dan developer
  tetap boleh memiliki PD (Diskominfo), tetapi filter hak akses tidak menggunakannya.
- **`permintaan.nomor`** unik, dibuat oleh `PermintaanService::nomorBaru()` dengan
  `lockForUpdate()` agar tidak duplikat saat dua operator mengajukan bersamaan.
- **`prioritas`** kosong sampai admin menyetujui; **`developer_id`** kosong sampai
  admin menetapkan developer. Keduanya menjadi syarat transisi `Diverifikasi → Disetujui`.
- **`alasan_penolakan`, `catatan_progres`, `catatan_penyelesaian`** disimpan di
  tabel permintaan supaya mudah ditampilkan, dan **juga** dicatat di `riwayat_status`
  supaya jejaknya tidak hilang.
- **`riwayat_status.waktu`** dipakai sebagai `CREATED_AT` model Eloquent. Tidak ada
  `updated_at` karena riwayat bersifat append-only (tidak boleh diubah atau dihapus).
- **Foreign key:** semua relasi memakai `constrained()`. `riwayat_status.user_id`
  memakai `restrictOnDelete()` agar pengguna yang pernah mencatat tidak bisa dihapus
  sembarangan; `lampiran` dan `riwayat` mengikuti `cascadeOnDelete()` saat permintaan
  dihapus operator (hanya saat status masih `Diajukan`).
- **Indeks:** `status`, `prioritas`, `target_tanggal`, serta indeks komposit
  `(perangkat_daerah_id, status)`, `(developer_id, status)`, `(pemohon_id, status)`.

Gambar `docs/erd.svg` adalah versi gambar dari diagram ini (digambar ulang
manual per tabel agar konektornya terbaca jelas saat dicetak).
