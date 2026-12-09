<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * GET /api/developers — daftar developer untuk pilihan penugasan.
     * Khusus admin: mobile admin perlu daftar ini saat menyetujui permintaan.
     */
    public function index(Request $request)
    {
        if (! $request->user()->isAdmin()) {
            return ApiResponse::error('Hanya admin yang boleh mengakses data developer.', 403);
        }

        $data = User::where('peran', 'developer')
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'nama' => $u->name,
                'username' => $u->username,
            ])
            ->all();

        return ApiResponse::success($data, 'Data developer berhasil diambil');
    }
}
