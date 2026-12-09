<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * POST /api/login — tanpa autentikasi.
     * Menerima username ATAU email.
     */
    public function login(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:100'],
            'password' => ['required', 'string'],
        ], [
            'required' => ':attribute wajib diisi.',
        ], [
            'username' => 'Username atau email',
            'password' => 'Password',
        ]);

        $login = $data['username'];
        $user = User::where('username', $login)
            ->orWhere('email', $login)
            ->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return ApiResponse::error('Username/email atau password salah.', 401);
        }

        // Token lama dicabut saat login ulang (opsional, menjaga keamanan)
        $user->tokens()->delete();
        $token = $user->createToken('mobile-app')->plainTextToken;

        return ApiResponse::success([
            'user' => $user->toApiArray(),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Login berhasil');
    }

    /**
     * POST /api/logout — Bearer token. Mencabut token yang sedang dipakai.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return ApiResponse::success(null, 'Logout berhasil. Token telah dicabut.');
    }

    /**
     * GET /api/me — Bearer token.
     */
    public function me(Request $request)
    {
        return ApiResponse::success($request->user()->toApiArray(), 'Data pengguna berhasil diambil');
    }
}
