<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'peran',
        'perangkat_daerah_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function perangkatDaerah()
    {
        return $this->belongsTo(PerangkatDaerah::class);
    }

    public function permintaanDiajukan()
    {
        return $this->hasMany(Permintaan::class, 'pemohon_id');
    }

    public function permintaanDitugaskan()
    {
        return $this->hasMany(Permintaan::class, 'developer_id');
    }

    public function riwayatStatus()
    {
        return $this->hasMany(RiwayatStatus::class);
    }

    public function isAdmin(): bool
    {
        return $this->peran === 'admin';
    }

    public function isDeveloper(): bool
    {
        return $this->peran === 'developer';
    }

    public function isOperator(): bool
    {
        return $this->peran === 'operator';
    }

    /**
     * Data pengguna untuk API. Tidak pernah menyertakan password/token.
     */
    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->name,
            'username' => $this->username,
            'email' => $this->email,
            'peran' => $this->peran,
            'perangkat_daerah_id' => $this->perangkat_daerah_id,
            'perangkat_daerah' => $this->perangkatDaerah?->nama,
        ];
    }
}
