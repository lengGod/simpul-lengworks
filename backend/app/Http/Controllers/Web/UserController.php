<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\PerangkatDaerah;
use App\Models\User;
use App\Support\Konstanta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        // Semua baris dikirim ke tampilan; pencarian & pagination ditangani
        // DataTables di sisi klien, sama persis dengan tabel permintaan.
        $daftar = User::with('perangkatDaerah')->orderBy('name')->get();

        return view('master.user.index', compact('daftar'));
    }

    public function create()
    {
        // Form tambah kini modal di halaman daftar; URL lama dialihkan ke sana.
        return redirect()->route('master.user.index', ['aksi' => 'tambah']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'username' => ['required', 'string', 'max:100', 'unique:users,username'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'peran' => ['required', 'in:'.implode(',', Konstanta::PERAN)],
            'perangkat_daerah_id' => ['nullable', 'exists:perangkat_daerah,id'],
        ], [], [
            'name' => 'Nama',
            'username' => 'Username',
            'email' => 'Email',
            'password' => 'Kata sandi',
            'peran' => 'Peran',
            'perangkat_daerah_id' => 'Perangkat daerah',
        ]);

        $data['password'] = Hash::make($data['password']);
        $data['perangkat_daerah_id'] = $data['peran'] === 'operator'
            ? $data['perangkat_daerah_id']
            : null;

        User::create($data);

        return redirect()->route('master.user.index')->with('success', 'Pengguna berhasil ditambahkan.');
    }

    public function edit(User $user)
    {
        // Form ubah kini modal di halaman daftar; URL lama dialihkan ke daftar.
        return redirect()->route('master.user.index');
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'username' => ['required', 'string', 'max:100', 'unique:users,username,'.$user->id],
            'email' => ['required', 'email', 'max:150', 'unique:users,email,'.$user->id],
            'password' => ['nullable', 'string', 'min:8'],
            'peran' => ['required', 'in:'.implode(',', Konstanta::PERAN)],
            'perangkat_daerah_id' => ['nullable', 'exists:perangkat_daerah,id'],
        ], [], [
            'name' => 'Nama',
            'username' => 'Username',
            'email' => 'Email',
            'password' => 'Kata sandi',
            'peran' => 'Peran',
            'perangkat_daerah_id' => 'Perangkat daerah',
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        } else {
            $data['password'] = Hash::make($data['password']);
        }

        $data['perangkat_daerah_id'] = $data['peran'] === 'operator'
            ? $data['perangkat_daerah_id']
            : null;

        $user->update($data);

        return redirect()->route('master.user.index')->with('success', 'Pengguna berhasil diperbarui.');
    }

    public function destroy(User $user)
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'Anda tidak dapat menghapus akun sendiri.');
        }

        if ($user->permintaanDiajukan()->exists() || $user->permintaanDitugaskan()->exists()) {
            return back()->with('error', 'Pengguna tidak dapat dihapus karena memiliki permintaan terkait.');
        }

        $user->delete();

        return back()->with('success', 'Pengguna berhasil dihapus.');
    }
}
