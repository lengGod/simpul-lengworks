<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePermintaanRequest;
use App\Http\Requests\UpdatePermintaanRequest;
use App\Http\Requests\UbahStatusRequest;
use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Models\User;
use App\Services\PermintaanService;
use App\Support\ApiResponse;
use App\Support\Konstanta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PermintaanController extends Controller
{
    public function __construct(private PermintaanService $service)
    {
    }

    public function index()
    {
        $user = auth()->user();

        $query = Permintaan::query();
        $this->batasi($query, $user);
        $total = (clone $query)->count();
        $perStatus = collect(Konstanta::STATUS)
            ->mapWithKeys(fn ($s) => [$s => (clone $query)->where('status', $s)->count()]);

        return view('permintaan.index', compact('total', 'perStatus'));
    }

    /**
     * Sumber data DataTables lewat AJAX/Fetch tanpa memuat ulang halaman.
     */
    public function data(Request $request)
    {
        $user = auth()->user();
        $query = Permintaan::query()
            ->with(['perangkatDaerah', 'pemohon', 'developer']);
        $this->batasi($query, $user);

        $recordsTotal = (clone $query)->count();

        $search = trim((string) $request->input('search.value', ''));
        if ($search !== '') {
            $query->where(function ($w) use ($search) {
                $w->where('nomor', 'like', "%{$search}%")
                    ->orWhere('judul', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        $status = $request->input('status');
        if (in_array($status, Konstanta::STATUS, true)) {
            $query->where('status', $status);
        }

        $prioritas = $request->input('prioritas');
        if (in_array($prioritas, Konstanta::PRIORITAS, true)) {
            $query->where('prioritas', $prioritas);
        }

        if ($user->isAdmin() && $request->filled('perangkat_daerah_id')) {
            $query->where('perangkat_daerah_id', $request->input('perangkat_daerah_id'));
        }

        $recordsFiltered = (clone $query)->count();

        $kolom = ['nomor', 'judul', 'status', 'prioritas', 'updated_at'];
        $index = (int) $request->input('order.0.column', 0);
        $arah = strtolower((string) $request->input('order.0.dir', 'desc')) === 'asc' ? 'asc' : 'desc';
        $query->orderBy($kolom[$index] ?? 'nomor', $arah);

        $panjang = min(max((int) $request->input('length', 10), 1), 100);
        $mulai = max((int) $request->input('start', 0), 0);

        $rows = $query->skip($mulai)->take($panjang)->get();

        $data = $rows->map(function (Permintaan $p) use ($user) {
            $bolehUbah = $user->can('update', $p);

            $aksi = '<a class="btn-outline-dark" href="'.route('permintaan.show', $p).'"><i class="bi bi-eye" aria-hidden="true"></i>Lihat</a>';
            if ($bolehUbah) {
                $aksi .= ' <form class="d-inline form-hapus" method="POST" action="'.route('permintaan.destroy', $p).'">'          
                    .csrf_field().method_field('DELETE')
                    .'<button class="btn-outline-dark" type="submit"><i class="bi bi-trash" aria-hidden="true"></i>Hapus</button></form>';
            }

            return [
                'permintaan' => '<div class="row-title">'.e($p->judul).'</div>'
                    .'<div class="row-meta">'.e($p->nomor).' · '.e($p->perangkatDaerah?->nama ?? '-').'</div>',
                'jalur' => view('partials.jalur', ['status' => $p->status])->render(),
                'status' => '<span class="badge-status '.e($p->status).'">'.e($p->statusLabel()).'</span>',
                'prioritas' => $p->prioritas
                    ? e(Konstanta::label('prioritas', $p->prioritas))
                    : '<span class="text-muted">—</span>',
                'aksi' => $aksi,
            ];
        });

        return response()->json([
            'draw' => (int) $request->input('draw', 1),
            'recordsTotal' => $recordsTotal,
            'recordsFiltered' => $recordsFiltered,
            'data' => $data,
        ]);
    }

    public function create()
    {
        $this->authorize('create', Permintaan::class);

        return view('permintaan.create');
    }

    public function store(StorePermintaanRequest $request)
    {
        $data = $request->validated();
        $user = auth()->user();

        $permintaan = DB::transaction(function () use ($data, $request, $user) {
            $p = new Permintaan([
                'nomor' => $this->service->nomorBaru(),
                'judul' => $data['judul'],
                'jenis' => $data['jenis'],
                'deskripsi' => $data['deskripsi'],
                'target_tanggal' => $data['target_tanggal'],
                'status' => 'diajukan',
                'perangkat_daerah_id' => $user->perangkat_daerah_id,
                'pemohon_id' => $user->id,
            ]);
            $p->save();

            $this->simpanLampiran($request, $p);

            RiwayatStatus::create([
                'permintaan_id' => $p->id,
                'status_dari' => null,
                'status_ke' => 'diajukan',
                'user_id' => $user->id,
                'catatan' => 'Permintaan diajukan.',
                'waktu' => now(),
            ]);

            return $p;
        });

        return redirect()->route('permintaan.show', $permintaan)
            ->with('success', 'Permintaan berhasil diajukan dengan nomor '.$permintaan->nomor.'.');
    }

    public function show(Permintaan $permintaan)
    {
        $this->authorize('view', $permintaan);

        $permintaan->load(['perangkatDaerah', 'pemohon', 'developer', 'riwayat.user', 'lampiran']);

        $transisi = collect($this->service->transisi()[$permintaan->status] ?? [])
            ->filter(fn ($peran, $ke) => auth()->user()->can('ubahStatus', [$permintaan, $ke]))
            ->map(fn ($peran, $ke) => $ke)
            ->values()
            ->all();

        $developer = User::where('peran', 'developer')->orderBy('name')->get();

        return view('permintaan.show', compact('permintaan', 'transisi', 'developer'));
    }

    public function edit(Permintaan $permintaan)
    {
        $this->authorize('update', $permintaan);

        return view('permintaan.edit', compact('permintaan'));
    }

    public function update(UpdatePermintaanRequest $request, Permintaan $permintaan)
    {
        $data = $request->validated();

        DB::transaction(function () use ($data, $request, $permintaan) {
            $permintaan->update([
                'judul' => $data['judul'],
                'jenis' => $data['jenis'],
                'deskripsi' => $data['deskripsi'],
                'target_tanggal' => $data['target_tanggal'],
            ]);
            $this->simpanLampiran($request, $permintaan);
        });

        return redirect()->route('permintaan.show', $permintaan)
            ->with('success', 'Permintaan berhasil diperbarui.');
    }

    public function destroy(Permintaan $permintaan)
    {
        $this->authorize('delete', $permintaan);
        $permintaan->delete();

        return redirect()->route('permintaan.index')
            ->with('success', 'Permintaan berhasil dihapus.');
    }

    public function ubahStatus(UbahStatusRequest $request, Permintaan $permintaan)
    {
        try {
            $this->service->ubahStatus(
                $permintaan,
                $request->input('status'),
                auth()->user(),
                $request->validated()
            );
        } catch (\Illuminate\Validation\ValidationException $e) {
            return back()->withErrors($e->errors())->withInput();
        }

        return back()->with('success', 'Status berhasil diubah menjadi '
            .Konstanta::label('status', $permintaan->status).'.');
    }

    /**
     * Versi AJAX untuk demonstrasi Fetch API tanpa reload halaman.
     */
    public function statusAjax(UbahStatusRequest $request, Permintaan $permintaan)
    {
        try {
            $this->service->ubahStatus(
                $permintaan,
                $request->input('status'),
                auth()->user(),
                $request->validated()
            );
        } catch (\Illuminate\Validation\ValidationException $e) {
            return ApiResponse::error('Perubahan status gagal.', 422, $e->errors());
        }

        return ApiResponse::success(
            [
                'id' => $permintaan->id,
                'nomor' => $permintaan->nomor,
                'status' => $permintaan->status,
                'status_label' => $permintaan->statusLabel(),
            ],
            'Status berhasil diubah menjadi '.$permintaan->statusLabel().'.'
        );
    }

    public function unduhLampiran(Lampiran $lampiran)
    {
        $permintaan = $lampiran->permintaan;
        $this->authorize('view', $permintaan);

        if (! Storage::disk('public')->exists($lampiran->path)) {
            abort(404, 'Berkas lampiran tidak ditemukan.');
        }

        return Storage::disk('public')->download(
            $lampiran->path,
            $lampiran->nama_file,
            ['Content-Type' => $lampiran->tipe]
        );
    }

    /**
     * Pratinjau lampiran di dalam halaman (gambar/PDF), tetap terproteksi
     * authorize view yang sama dengan unduhan. Disposisi inline + nosniff
     * + CSP sandbox agar berkas tidak bisa mengeksekusi apa pun dari
     * origin aplikasi.
     */
    public function pratinjauLampiran(Lampiran $lampiran)
    {
        $this->authorize('view', $lampiran->permintaan);

        $tipeBoleh = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

        if (! in_array($lampiran->tipe, $tipeBoleh, true)
            || ! Storage::disk('public')->exists($lampiran->path)) {
            abort(404, 'Berkas lampiran tidak ditemukan.');
        }

        return Storage::disk('public')->response($lampiran->path, $lampiran->nama_file, [
            'Content-Type' => $lampiran->tipe,
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox",
        ]);
    }

    private function simpanLampiran(Request $request, Permintaan $permintaan): void
    {
        if (! $request->hasFile('lampiran')) {
            return;
        }

        $file = $request->file('lampiran');
        $path = $file->store('lampiran', 'public');

        Lampiran::create([
            'permintaan_id' => $permintaan->id,
            'nama_file' => $file->getClientOriginalName(),
            'path' => $path,
            'ukuran' => $file->getSize(),
            'tipe' => $file->getMimeType(),
        ]);
    }

    private function batasi($query, $user): void
    {
        if ($user->isOperator()) {
            $query->where('perangkat_daerah_id', $user->perangkat_daerah_id);
        } elseif ($user->isDeveloper()) {
            $query->where('developer_id', $user->id);
        }
    }
}
