<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RiwayatStatus extends Model
{
    use HasFactory;

    protected $table = 'riwayat_status';

    public const CREATED_AT = 'waktu';
    public const UPDATED_AT = null;

    protected $fillable = [
        'permintaan_id',
        'status_dari',
        'status_ke',
        'user_id',
        'catatan',
    ];

    protected $casts = [
        'waktu' => 'datetime',
    ];

    public function permintaan()
    {
        return $this->belongsTo(Permintaan::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'status_dari' => $this->status_dari,
            'status_ke' => $this->status_ke,
            'user' => $this->user?->name,
            'catatan' => $this->catatan,
            'waktu' => $this->waktu?->copy()->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i:sP'),
        ];
    }
}
