<?php

namespace App\Support;

final class Konstanta
{
    public const STATUS = [
        'diajukan', 'diverifikasi', 'ditolak', 'disetujui', 'dikerjakan', 'selesai',
    ];

    public const STATUS_LABEL = [
        'diajukan' => 'Diajukan',
        'diverifikasi' => 'Diverifikasi',
        'ditolak' => 'Ditolak',
        'disetujui' => 'Disetujui',
        'dikerjakan' => 'Dikerjakan',
        'selesai' => 'Selesai',
    ];

    public const STATUS_COLOR = [
        'diajukan' => 'secondary',
        'diverifikasi' => 'info',
        'ditolak' => 'danger',
        'disetujui' => 'primary',
        'dikerjakan' => 'warning',
        'selesai' => 'success',
    ];

    public const JENIS = ['aplikasi_baru', 'pengembangan_fitur', 'perbaikan_bug'];

    public const JENIS_LABEL = [
        'aplikasi_baru' => 'Aplikasi Baru',
        'pengembangan_fitur' => 'Pengembangan Fitur',
        'perbaikan_bug' => 'Perbaikan Bug',
    ];

    public const PRIORITAS = ['rendah', 'sedang', 'tinggi'];

    public const PRIORITAS_LABEL = [
        'rendah' => 'Rendah',
        'sedang' => 'Sedang',
        'tinggi' => 'Tinggi',
    ];

    public const PRIORITAS_COLOR = [
        'rendah' => 'secondary',
        'sedang' => 'warning',
        'tinggi' => 'danger',
    ];

    public const PERAN = ['admin', 'developer', 'operator'];

    public const PERAN_LABEL = [
        'admin' => 'Admin Diskominfo',
        'developer' => 'Developer',
        'operator' => 'Operator Perangkat Daerah',
    ];

    public const JENIS_PD = ['dinas', 'badan', 'kecamatan'];

    public static function label(string $kategori, ?string $nilai): string
    {
        if ($nilai === null) {
            return '-';
        }

        return match ($kategori) {
            'status' => self::STATUS_LABEL[$nilai] ?? $nilai,
            'jenis' => self::JENIS_LABEL[$nilai] ?? $nilai,
            'prioritas' => self::PRIORITAS_LABEL[$nilai] ?? $nilai,
            'peran' => self::PERAN_LABEL[$nilai] ?? $nilai,
            default => $nilai,
        };
    }
}
