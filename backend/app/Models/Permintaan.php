<?php

namespace App\Models;

use App\Support\Konstanta;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Permintaan extends Model
{
    use HasFactory;

    protected $table = 'permintaan';

    protected $fillable = [
        'nomor',
        'judul',
        'jenis',
        'deskripsi',
        'target_tanggal',
        'prioritas',
        'status',
        'perangkat_daerah_id',
        'pemohon_id',
        'developer_id',
        'alasan_penolakan',
        'catatan_progres',
        'catatan_penyelesaian',
    ];

    protected function casts(): array
    {
        return [
            'target_tanggal' => 'date:Y-m-d',
        ];
    }

    public function perangkatDaerah()
    {
        return $this->belongsTo(PerangkatDaerah::class);
    }

    public function pemohon()
    {
        return $this->belongsTo(User::class, 'pemohon_id');
    }

    public function developer()
    {
        return $this->belongsTo(User::class, 'developer_id');
    }

    public function riwayat()
    {
        return $this->hasMany(RiwayatStatus::class)->orderBy('waktu');
    }

    public function lampiran()
    {
        return $this->hasMany(Lampiran::class);
    }

    public function statusLabel(): string
    {
        return Konstanta::label('status', $this->status);
    }

    public function warnaStatus(): string
    {
        return Konstanta::STATUS_COLOR[$this->status] ?? 'secondary';
    }

    /**
     * Representasi ringkas sesuai contoh Bagian 4.2, dengan tambahan
     * beberapa field yang dibutuhkan mobile/detail.
     */
    public function toApiArray(bool $lengkap = false): array
    {
        $data = [
            'id' => $this->id,
            'nomor' => $this->nomor,
            'judul' => $this->judul,
            'jenis' => $this->jenis,
            'status' => $this->status,
            'prioritas' => $this->prioritas,
            'perangkat_daerah' => $this->perangkatDaerah?->nama,
            'target_tanggal' => $this->target_tanggal?->format('Y-m-d'),
            'updated_at' => $this->updated_at?->copy()->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i:sP'),
        ];

        if ($lengkap) {
            $data += [
                'deskripsi' => $this->deskripsi,
                'pemohon' => $this->pemohon?->name,
                'pemohon_id' => $this->pemohon_id,
                'developer' => $this->developer?->name,
                'developer_id' => $this->developer_id,
                'perangkat_daerah_id' => $this->perangkat_daerah_id,
                'alasan_penolakan' => $this->alasan_penolakan,
                'catatan_progres' => $this->catatan_progres,
                'catatan_penyelesaian' => $this->catatan_penyelesaian,
                'created_at' => $this->created_at?->copy()->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i:sP'),
                'riwayat' => $this->riwayat->map(fn ($r) => $r->toApiArray())->all(),
                'lampiran' => $this->lampiran->map(fn ($l) => $l->toApiArray())->all(),
            ];
        }

        return $data;
    }
}
