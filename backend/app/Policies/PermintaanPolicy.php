<?php

namespace App\Policies;

use App\Models\Permintaan;
use App\Models\User;
use App\Services\PermintaanService;

class PermintaanPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->peran, ['admin', 'developer', 'operator'], true);
    }

    /**
     * Admin melihat semua; developer hanya tugasnya; operator hanya
     * permintaan milik perangkat daerahnya (Bagian 3.1).
     */
    public function view(User $user, Permintaan $permintaan): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($user->isDeveloper()) {
            return (int) $permintaan->developer_id === (int) $user->id;
        }

        return $user->isOperator()
            && $permintaan->perangkat_daerah_id !== null
            && (int) $permintaan->perangkat_daerah_id === (int) $user->perangkat_daerah_id;
    }

    public function create(User $user): bool
    {
        return $user->isOperator();
    }

    /**
     * Operator hanya dapat mengubah menghapus permintaan miliknya,
     * dan hanya selama berstatus Diajukan.
     */
    public function update(User $user, Permintaan $permintaan): bool
    {
        return $user->isOperator()
            && (int) $permintaan->pemohon_id === (int) $user->id
            && $permintaan->status === 'diajukan';
    }

    public function delete(User $user, Permintaan $permintaan): bool
    {
        return $this->update($user, $permintaan);
    }

    /**
     * Hak melakukan perpindahan status. Syarat lanjutan (alasan, prioritas,
     * developer, catatan) divalidasi ulang oleh PermintaanService.
     */
    public function ubahStatus(User $user, Permintaan $permintaan, string $ke): bool
    {
        $service = new PermintaanService();
        $peran = $service->peranUntukTransisi($permintaan->status, $ke);

        if ($peran === null || $user->peran !== $peran) {
            return false;
        }

        if ($peran === 'developer' && (int) $permintaan->developer_id !== (int) $user->id) {
            return false;
        }

        return true;
    }
}
