<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\PerangkatDaerah;
use App\Support\Konstanta;
use Illuminate\Http\Request;

class PerangkatDaerahController extends Controller
{
    public function index()
    {
        // Semua baris dikirim ke tampilan; pencarian & pagination ditangani
        // DataTables di sisi klien, sama persis dengan tabel permintaan.
        $daftar = PerangkatDaerah::withCount('permintaan')->orderBy('nama')->get();

        return view('master.pd.index', compact('daftar'));
    }

    public function create()
    {
        return view('master.pd.form', ['item' => new PerangkatDaerah(), 'jenis' => Konstanta::JENIS_PD]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:150'],
            'kode' => ['required', 'string', 'max:30', 'unique:perangkat_daerah,kode'],
            'jenis' => ['required', 'in:'.implode(',', Konstanta::JENIS_PD)],
        ], [], ['nama' => 'Nama', 'kode' => 'Kode', 'jenis' => 'Jenis']);

        PerangkatDaerah::create($data);

        return redirect()->route('master.pd.index')->with('success', 'Perangkat daerah berhasil ditambahkan.');
    }

    public function edit(PerangkatDaerah $perangkatDaerah)
    {
        return view('master.pd.form', [
            'item' => $perangkatDaerah,
            'jenis' => Konstanta::JENIS_PD,
        ]);
    }

    public function update(Request $request, PerangkatDaerah $perangkatDaerah)
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:150'],
            'kode' => ['required', 'string', 'max:30', 'unique:perangkat_daerah,kode,'.$perangkatDaerah->id],
            'jenis' => ['required', 'in:'.implode(',', Konstanta::JENIS_PD)],
        ]);

        $perangkatDaerah->update($data);

        return redirect()->route('master.pd.index')->with('success', 'Perangkat daerah berhasil diperbarui.');
    }

    public function destroy(PerangkatDaerah $perangkatDaerah)
    {
        if ($perangkatDaerah->permintaan()->exists() || $perangkatDaerah->users()->exists()) {
            return back()->with('error', 'Perangkat daerah tidak dapat dihapus karena masih memiliki data terkait.');
        }

        $perangkatDaerah->delete();

        return back()->with('success', 'Perangkat daerah berhasil dihapus.');
    }
}
