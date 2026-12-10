<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;

class Lampiran extends Model
{
    use HasFactory;

    protected $table = 'lampiran';

    protected $fillable = [
        'permintaan_id',
        'nama_file',
        'path',
        'ukuran',
        'tipe',
    ];

    public function permintaan()
    {
        return $this->belongsTo(Permintaan::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'nama_file' => $this->nama_file,
            'ukuran' => $this->ukuran,
            'tipe' => $this->tipe,
            // URL bertanda tangan kedaluwarsa: berkas ada di disk privat
            // sehingga tidak bisa diakses publik lewat /storage.
            'url' => URL::temporarySignedRoute('lampiran.berkas', now()->addMinutes(60), ['lampiran' => $this->id]),
        ];
    }
}
