<?php

namespace App\Services;

use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use App\Support\Konstanta;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Pusat aturan perpindahan status (Bagian 3.2 dokumen tugas).
 * Semua perubahan status, baik dari web maupun API, harus lewat sini.
 */
class PermintaanService
{
    /** @return array<string, array<string, string>> */
    public function transisi(): array
    {
        return [
            'diajukan' => [
                'diverifikasi' => 'admin',
                'ditolak' => 'admin',
            ],
            'diverifikasi' => [
                'disetujui' => 'admin',
            ],
            'disetujui' => [
                'dikerjakan' => 'developer',
            ],
            'dikerjakan' => [
                'selesai' => 'developer',
            ],
        ];
    }

    public function peranUntukTransisi(string $dari, string $ke): ?string
    {
        return $this->transisi()[$dari][$ke] ?? null;
    }

    public function transisiDiperbolehkan(string $dari, string $ke): bool
    {
        return $this->peranUntukTransisi($dari, $ke) !== null;
    }

    /**
     * Terima tanggal format Indonesia (DD-MM-YYYY atau DD/MM/YYYY) selain
     * ISO (YYYY-MM-DD), lalu normalisasi ke YYYY-MM-DD untuk validasi dan
     * penyimpanan. Nilai lain dibiarkan apa adanya agar validator yang
     * menolaknya dengan pesan yang jelas.
     */
    public static function normalisasiTanggalInput(mixed $nilai): mixed
    {
        if (! is_string($nilai)) {
            return $nilai;
        }

        $nilai = trim($nilai);

        if (preg_match('/^(\d{2})-(\d{2})-(\d{4})$/', $nilai, $m)
            || preg_match('#^(\d{2})/(\d{2})/(\d{4})$#', $nilai, $m)) {
            return "{$m[3]}-{$m[2]}-{$m[1]}";
        }

        return $nilai;
    }

    /**
     * Validasi aturan server-side. Melempar ValidationException dengan pesan jelas.
     */
    public function validasi(
        Permintaan $permintaan,
        string $ke,
        User $user,
        array $input = []
    ): void {
        $dari = $permintaan->status;

        if (! in_array($ke, Konstanta::STATUS, true)) {
            throw ValidationException::withMessages(['status' => 'Status tujuan tidak dikenal.']);
        }

        $peran = $this->peranUntukTransisi($dari, $ke);

        if ($peran === null) {
            throw ValidationException::withMessages([
                'status' => sprintf(
                    'Perpindahan status dari %s ke %s tidak diizinkan.',
                    Konstanta::label('status', $dari),
                    Konstanta::label('status', $ke)
                ),
            ]);
        }

        if ($user->peran !== $peran) {
            throw ValidationException::withMessages([
                'status' => 'Peran Anda tidak berhak melakukan perpindahan status ini.',
            ]);
        }

        if ($peran === 'developer' && (int) $permintaan->developer_id !== (int) $user->id) {
            throw ValidationException::withMessages([
                'status' => 'Anda bukan developer yang ditugaskan pada permintaan ini.',
            ]);
        }

        if ($ke === 'ditolak' && blank($input['alasan_penolakan'] ?? null)) {
            throw ValidationException::withMessages([
                'alasan_penolakan' => 'Alasan penolakan wajib diisi.',
            ]);
        }

        if ($ke === 'disetujui') {
            if (! in_array($input['prioritas'] ?? null, Konstanta::PRIORITAS, true)) {
                throw ValidationException::withMessages([
                    'prioritas' => 'Prioritas wajib dipilih (Rendah / Sedang / Tinggi).',
                ]);
            }

            if (empty($input['developer_id'])) {
                throw ValidationException::withMessages([
                    'developer_id' => 'Developer wajib ditetapkan.',
                ]);
            }

            $developer = User::find($input['developer_id']);

            if (! $developer || $developer->peran !== 'developer') {
                throw ValidationException::withMessages([
                    'developer_id' => 'Developer yang dipilih tidak valid.',
                ]);
            }
        }

        if ($ke === 'selesai' && blank($input['catatan_penyelesaian'] ?? null)) {
            throw ValidationException::withMessages([
                'catatan_penyelesaian' => 'Catatan penyelesaian wajib diisi.',
            ]);
        }
    }

    /**
     * Ubah status + catat riwayat secara otomatis dalam satu transaksi.
     */
    public function ubahStatus(
        Permintaan $permintaan,
        string $ke,
        User $user,
        array $input = []
    ): Permintaan {
        $this->validasi($permintaan, $ke, $user, $input);

        $dari = $permintaan->status;

        $permintaan = DB::transaction(function () use ($permintaan, $ke, $input, $dari, $user) {
            $permintaan->status = $ke;

            if ($ke === 'ditolak') {
                $permintaan->alasan_penolakan = trim($input['alasan_penolakan']);
            }

            if ($ke === 'disetujui') {
                $permintaan->prioritas = $input['prioritas'];
                $permintaan->developer_id = $input['developer_id'];
            }

            if ($ke === 'dikerjakan') {
                $permintaan->catatan_progres = $input['catatan_progres'] ?? null;
            }

            if ($ke === 'selesai') {
                $permintaan->catatan_penyelesaian = trim($input['catatan_penyelesaian']);
            }

            $permintaan->save();

            $catatan = match ($ke) {
                'ditolak' => 'Penolakan: '.$permintaan->alasan_penolakan,
                'disetujui' => 'Prioritas '.Konstanta::label('prioritas', $permintaan->prioritas)
                    .', ditugaskan ke '.(User::find($permintaan->developer_id)?->name ?? '-'),
                'dikerjakan' => $permintaan->catatan_progres ? 'Progres: '.$permintaan->catatan_progres : null,
                'selesai' => 'Penyelesaian: '.$permintaan->catatan_penyelesaian,
                default => null,
            };

            RiwayatStatus::create([
                'permintaan_id' => $permintaan->id,
                'status_dari' => $dari,
                'status_ke' => $ke,
                'user_id' => $user->id,
                'catatan' => $catatan,
                'waktu' => now(),
            ]);

            return $permintaan;
        });

        return $permintaan->load(['perangkatDaerah', 'pemohon', 'developer', 'riwayat', 'lampiran']);
    }

    /**
     * Nomor otomatis REQ-{tahun}-{4 digit}, aman terhadap konkurensi.
     */
    public function nomorBaru(): string
    {
        return DB::transaction(function () {
            $tahun = now()->year;
            $prefix = "REQ-{$tahun}-";

            $terakhir = Permintaan::query()
                ->where('nomor', 'like', $prefix.'%')
                ->lockForUpdate()
                ->max('nomor');

            $urutan = $terakhir ? (int) substr($terakhir, strlen($prefix)) + 1 : 1;

            return $prefix.str_pad((string) $urutan, 4, '0', STR_PAD_LEFT);
        });
    }
}
