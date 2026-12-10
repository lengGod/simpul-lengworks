<?php

namespace Database\Seeders;

use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\PerangkatDaerah;
use App\Models\RiwayatStatus;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class PermintaanSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $dev1 = User::where('username', 'dev1')->firstOrFail();
        $dev2 = User::where('username', 'dev2')->firstOrFail();
        $opDinas = User::where('username', 'operator.dinas')->firstOrFail();
        $opKec = User::where('username', 'operator.kecamatan')->firstOrFail();

        $pdDinas = PerangkatDaerah::where('kode', 'DINAS-A')->firstOrFail();
        $pdKec = PerangkatDaerah::where('kode', 'KEC-B')->firstOrFail();
        $pdBadan = PerangkatDaerah::where('kode', 'BADAN-C')->firstOrFail();
        $pdDinasD = PerangkatDaerah::where('kode', 'DINAS-D')->firstOrFail();

        // status, prioritas, urutan (untuk menentukan developer), dan pemohon
        $daftar = [
            ['Sistem antrean layanan kecamatan', 'aplikasi_baru', 'diajukan', null, 'kec'],
            ['Perbaikan tautan unduhan SK', 'perbaikan_bug', 'diajukan', null, 'dinas'],
            ['Penambahan fitur cetak laporan', 'pengembangan_fitur', 'diajukan', null, 'badan'],
            ['Aplikasi monitoring absensi pegawai', 'aplikasi_baru', 'diverifikasi', 'tinggi', 'dinas'],
            ['Portal pengaduan warga', 'aplikasi_baru', 'diverifikasi', 'sedang', 'kec'],
            ['Perbaikan validasi formulir', 'perbaikan_bug', 'diverifikasi', 'rendah', 'dinasd'],
            ['Sistem inventaris aset daerah', 'aplikasi_baru', 'ditolak', null, 'badan'],
            ['Integrasi API ke sistem provinsi', 'pengembangan_fitur', 'ditolak', null, 'dinas'],
            ['Aplikasi bantuan sosial', 'aplikasi_baru', 'disetujui', 'tinggi', 'kec'],
            ['Peningkatan kecepatan dashboard', 'pengembangan_fitur', 'disetujui', 'sedang', 'dinas'],
            ['Perbaikan notifikasi email', 'perbaikan_bug', 'disetujui', 'rendah', 'dinasd'],
            ['Sistem tiket layanan publik', 'aplikasi_baru', 'dikerjakan', 'tinggi', 'kec'],
            ['Ekspor laporan ke Excel', 'pengembangan_fitur', 'dikerjakan', 'sedang', 'dinas'],
            ['Aplikasi jadwal rapat pimpinan', 'aplikasi_baru', 'selesai', 'tinggi', 'badan'],
            ['Perbaikan tampilan mobile web', 'perbaikan_bug', 'selesai', 'rendah', 'dinasd'],
        ];

        $pemohon = [
            'dinas' => [$opDinas, $pdDinas],
            'kec' => [$opKec, $pdKec],
            'badan' => [$opDinas, $pdBadan], // operator dinas mengajukan atas nama badan contoh
            'dinasd' => [$opDinas, $pdDinasD],
        ];

        $waktu = Carbon::parse('2026-12-08 08:00:00');

        foreach ($daftar as $i => $item) {
            [$judul, $jenis, $status, $prioritas, $kodePemohon] = $item;
            [$user, $pd] = $pemohon[$kodePemohon];

            $nomor = sprintf('REQ-2026-%04d', $i + 1);

            $permintaan = Permintaan::firstOrCreate(
                ['nomor' => $nomor],
                [
                    'judul' => $judul,
                    'jenis' => $jenis,
                    'deskripsi' => 'Permintaan uji fiktif: '.$judul.'. Digunakan untuk pengujian alur kerja sistem.',
                    'target_tanggal' => $waktu->copy()->addDays(30 + $i)->format('Y-m-d'),
                    'prioritas' => in_array($status, ['disetujui', 'dikerjakan', 'selesai'], true) ? $prioritas : null,
                    'status' => $status,
                    'perangkat_daerah_id' => $pd->id,
                    'pemohon_id' => $user->id,
                    'developer_id' => in_array($status, ['disetujui', 'dikerjakan', 'selesai'], true)
                        ? ($i % 2 === 0 ? $dev1->id : $dev2->id)
                        : null,
                    'alasan_penolakan' => $status === 'ditolak'
                        ? 'Data pendukung tidak lengkap dan bukan merupakan prioritas rencana aplikasi tahun berjalan.'
                        : null,
                    'catatan_progres' => in_array($status, ['dikerjakan', 'selesai'], true)
                        ? 'Desain database dan kerangka antarmuka selesai.'
                        : null,
                    'catatan_penyelesaian' => $status === 'selesai'
                        ? 'Aplikasi telah diserahkan dan diterima oleh perangkat daerah.'
                        : null,
                    'created_at' => $waktu,
                    'updated_at' => $waktu->copy()->addHours(6),
                ]
            );

            $this->buatRiwayat($permintaan, $status, $user, $admin, $dev1, $dev2, $waktu);

            if ($i === 0) {
                Lampiran::firstOrCreate(
                    ['permintaan_id' => $permintaan->id, 'nama_file' => 'spesifikasi-contoh.pdf'],
                    [
                        'path' => 'contoh/spesifikasi-contoh.pdf',
                        'ukuran' => 245760,
                        'tipe' => 'application/pdf',
                    ]
                );

                // Tulis berkas fisiknya di disk privat agar pratinjau/unduh
                // lampiran contoh benar-benar bekerja di instalasi bersih.
                if (! Storage::disk('privat')->exists('contoh/spesifikasi-contoh.pdf')) {
                    Storage::disk('privat')->put(
                        'contoh/spesifikasi-contoh.pdf',
                        "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"
                        ."2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"
                        ."3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >>\nendobj\n"
                        ."trailer\n<< /Root 1 0 R >>\n%%EOF\n"
                    );
                }
            }
        }
    }

    private function buatRiwayat(
        Permintaan $p,
        string $status,
        User $pemohon,
        User $admin,
        User $dev1,
        User $dev2,
        Carbon $waktu
    ): void {
        $developer = (int) $p->developer_id === (int) $dev1->id ? $dev1 : $dev2;

        $this->tambahRiwayat($p, null, 'diajukan', $pemohon, 'Permintaan diajukan.', $waktu);

        if ($status === 'diajukan') {
            return;
        }

        if ($status === 'ditolak') {
            $this->tambahRiwayat($p, 'diajukan', 'ditolak', $admin, 'Penolakan: '.$p->alasan_penolakan, $waktu->copy()->addHour());

            return;
        }

        $this->tambahRiwayat($p, 'diajukan', 'diverifikasi', $admin, 'Berkas dan kebutuhan diverifikasi.', $waktu->copy()->addHour());

        if ($status === 'diverifikasi') {
            return;
        }

        $this->tambahRiwayat(
            $p,
            'diverifikasi',
            'disetujui',
            $admin,
            'Prioritas '.ucfirst($p->prioritas).', ditugaskan ke '.$developer->name.'.',
            $waktu->copy()->addHours(2)
        );

        if ($status === 'disetujui') {
            return;
        }

        $this->tambahRiwayat($p, 'disetujui', 'dikerjakan', $developer, 'Progres: '.$p->catatan_progres, $waktu->copy()->addHours(3));

        if ($status === 'dikerjakan') {
            return;
        }

        $this->tambahRiwayat($p, 'dikerjakan', 'selesai', $developer, 'Penyelesaian: '.$p->catatan_penyelesaian, $waktu->copy()->addHours(5));
    }

    private function tambahRiwayat(
        Permintaan $p,
        ?string $dari,
        string $ke,
        User $user,
        string $catatan,
        Carbon $waktu
    ): void {
        RiwayatStatus::firstOrCreate(
            [
                'permintaan_id' => $p->id,
                'status_dari' => $dari,
                'status_ke' => $ke,
                'waktu' => $waktu,
            ],
            ['user_id' => $user->id, 'catatan' => $catatan]
        );
    }
}
