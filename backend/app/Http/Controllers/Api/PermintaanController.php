<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lampiran;
use App\Models\Permintaan;
use App\Models\RiwayatStatus;
use App\Services\PermintaanService;
use App\Support\ApiResponse;
use App\Support\Konstanta;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class PermintaanController extends Controller
{
    public function __construct(private PermintaanService $service)
    {
    }

    /**
     * GET /api/permintaan — daftar sesuai hak akses.
     * Parameter opsional: status, page, per_page.
     */
    public function index(Request $request)
    {
        $validator = Validator($request->all(), [
            'status' => ['sometimes', 'in:'.implode(',', Konstanta::STATUS)],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ], [], [
            'status' => 'Status',
            'page' => 'Halaman',
            'per_page' => 'Data per halaman',
        ]);

        if ($validator->fails()) {
            return ApiResponse::error('Parameter tidak valid.', 422, $validator->errors()->toArray());
        }

        $user = $request->user();
        $query = Permintaan::query()->with(['perangkatDaerah', 'pemohon', 'developer']);

        if ($user->isOperator()) {
            $query->where('perangkat_daerah_id', $user->perangkat_daerah_id);
        } elseif ($user->isDeveloper()) {
            $query->where('developer_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $perHalaman = (int) $request->input('per_page', 10);
        $halaman = (int) $request->input('page', 1);

        $result = $query->orderByDesc('id')->paginate($perHalaman, ['*'], 'page', $halaman);

        return ApiResponse::success(
            $result->items() ? array_map(fn ($p) => $p->toApiArray(), $result->items()) : [],
            'Data permintaan berhasil diambil',
            [
                'page' => $result->currentPage(),
                'per_page' => $result->perPage(),
                'total' => $result->total(),
            ]
        );
    }

    /**
     * GET /api/permintaan/{id} — detail beserta riwayat status.
     * Operator yang mengakses permintaan PD lain mendapat 403 lewat policy.
     */
    public function show(Request $request, int $id)
    {
        $permintaan = Permintaan::with(['perangkatDaerah', 'pemohon', 'developer', 'riwayat.user', 'lampiran'])
            ->find($id);

        if (! $permintaan) {
            return ApiResponse::error('Data permintaan tidak ditemukan.', 404);
        }

        if (! $request->user()->can('view', $permintaan)) {
            return ApiResponse::error('Anda tidak berhak mengakses permintaan ini.', 403);
        }

        return ApiResponse::success($permintaan->toApiArray(true), 'Detail permintaan berhasil diambil');
    }

    /**
     * POST /api/permintaan — endpoint tambahan (nilai tambah).
     */
    public function store(Request $request)
    {
        if (! $request->user()->isOperator()) {
            return ApiResponse::error('Hanya operator yang boleh membuat permintaan.', 403);
        }

        // Terima juga format Indonesia DD-MM-YYYY dari klien.
        $request->merge([
            'target_tanggal' => PermintaanService::normalisasiTanggalInput($request->input('target_tanggal')),
        ]);

        $validator = Validator($request->all(), [
            'judul' => ['required', 'string', 'max:150'],
            'jenis' => ['required', 'in:'.implode(',', Konstanta::JENIS)],
            'deskripsi' => ['required', 'string', 'min:10', 'max:5000'],
            'target_tanggal' => ['required', 'date', 'after_or_equal:today'],
            // Lampiran opsional dari mobile, aturan sama dengan form web.
            'lampiran' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ], [], [
            'judul' => 'Judul',
            'jenis' => 'Jenis',
            'deskripsi' => 'Deskripsi',
            'target_tanggal' => 'Target waktu',
            'lampiran' => 'Lampiran',
        ]);

        if ($validator->fails()) {
            return ApiResponse::error('Validasi input gagal.', 422, $validator->errors()->toArray());
        }

        $user = $request->user();
        $permintaan = DB::transaction(function () use ($validator, $user, $request) {
            $data = $validator->validated();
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
                'catatan' => 'Permintaan diajukan melalui API.',
                'waktu' => now(),
            ]);

            return $p;
        });

        return ApiResponse::success(
            $permintaan->toApiArray(true),
            'Permintaan berhasil dibuat.',
            null,
            201
        );
    }

    /**
     * PUT /api/permintaan/{id} — koreksi isi permintaan oleh operator pemilik
     * selama masih berstatus Diajukan (policy yang sama dengan web).
     */
    public function update(Request $request, int $id)
    {
        $permintaan = Permintaan::find($id);

        if (! $permintaan) {
            return ApiResponse::error('Data permintaan tidak ditemukan.', 404);
        }

        if (! $request->user()->can('update', $permintaan)) {
            return ApiResponse::error('Anda tidak berhak mengubah permintaan ini.', 403);
        }

        $request->merge([
            'target_tanggal' => PermintaanService::normalisasiTanggalInput($request->input('target_tanggal')),
        ]);

        $validator = Validator($request->all(), [
            'judul' => ['required', 'string', 'max:150'],
            'jenis' => ['required', 'in:'.implode(',', Konstanta::JENIS)],
            'deskripsi' => ['required', 'string', 'min:10', 'max:5000'],
            'target_tanggal' => ['required', 'date', 'after_or_equal:today'],
            'lampiran' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
            // ID lampiran yang ingin dihapus saat mengganti berkas.
            // Dari JSON berupa array; dari multipart berupa string "1,2".
            'hapus_lampiran_ids' => ['nullable'],
        ], [], [
            'judul' => 'Judul',
            'jenis' => 'Jenis',
            'deskripsi' => 'Deskripsi',
            'target_tanggal' => 'Target waktu',
            'lampiran' => 'Lampiran',
        ]);

        if ($validator->fails()) {
            return ApiResponse::error('Validasi input gagal.', 422, $validator->errors()->toArray());
        }

        DB::transaction(function () use ($validator, $request, $permintaan) {
            $data = $validator->validated();
            $idsHapus = $data['hapus_lampiran_ids'] ?? null;
            unset($data['lampiran'], $data['hapus_lampiran_ids']);
            $permintaan->update($data);

            // Hapus berkas lama yang ditandai (hanya milik permintaan ini),
            // lalu simpan berkas pengganti bila ada — bukan menumpuk.
            $daftarId = is_array($idsHapus)
                ? array_map('intval', $idsHapus)
                : array_map('intval', explode(',', (string) $idsHapus));
            $daftarId = array_values(array_filter($daftarId, fn ($id) => $id > 0));

            if ($daftarId !== []) {
                $lampiranHapus = Lampiran::where('permintaan_id', $permintaan->id)
                    ->whereIn('id', $daftarId)
                    ->get();

                foreach ($lampiranHapus as $l) {
                    Storage::disk('privat')->delete($l->path);
                    $l->delete();
                }
            }

            $this->simpanLampiran($request, $permintaan);
        });

        $permintaan->load(['perangkatDaerah', 'pemohon', 'developer', 'riwayat', 'lampiran']);

        return ApiResponse::success($permintaan->toApiArray(true), 'Permintaan berhasil diperbarui.');
    }

    /**
     * DELETE /api/permintaan/{id} — hapus oleh operator pemilik
     * selama masih berstatus Diajukan (policy yang sama dengan web).
     */
    public function destroy(Request $request, int $id)
    {
        $permintaan = Permintaan::find($id);

        if (! $permintaan) {
            return ApiResponse::error('Data permintaan tidak ditemukan.', 404);
        }

        if (! $request->user()->can('delete', $permintaan)) {
            return ApiResponse::error('Anda tidak berhak menghapus permintaan ini.', 403);
        }

        $permintaan->delete();

        return ApiResponse::success(null, 'Permintaan berhasil dihapus.');
    }

    /**
     * Berkas lampiran untuk mobile lewat URL bertanda tangan kedaluwarsa.
     * Tanda tangan hanya dibuatkan pada respons detail yang sudah lolos
     * policy; middleware `signed` menolak akses tanpa/kedaluwarsa.
     */
    public function berkas(Lampiran $lampiran)
    {
        if (! Storage::disk('privat')->exists($lampiran->path)) {
            return ApiResponse::error('Berkas lampiran tidak ditemukan.', 404);
        }

        return Storage::disk('privat')->response($lampiran->path, $lampiran->nama_file, [
            'Content-Type' => $lampiran->tipe,
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "default-src 'none'; sandbox",
        ]);
    }

    private function simpanLampiran(Request $request, Permintaan $p): void
    {
        if (! $request->hasFile('lampiran')) {
            return;
        }

        $file = $request->file('lampiran');

        Lampiran::create([
            'permintaan_id' => $p->id,
            'nama_file' => $file->getClientOriginalName(),
            'path' => $file->store('lampiran', 'privat'),
            'ukuran' => $file->getSize(),
            'tipe' => $file->getMimeType(),
        ]);
    }

    /**
     * POST /api/permintaan/{id}/status — endpoint tambahan (nilai tambah).
     */
    public function ubahStatus(Request $request, int $id)
    {
        $permintaan = Permintaan::find($id);

        if (! $permintaan) {
            return ApiResponse::error('Data permintaan tidak ditemukan.', 404);
        }

        $validator = Validator($request->all(), [
            'status' => ['required', 'in:'.implode(',', Konstanta::STATUS)],
            'alasan_penolakan' => ['required_if:status,ditolak', 'nullable', 'string'],
            'prioritas' => ['required_if:status,disetujui', 'nullable', 'in:'.implode(',', Konstanta::PRIORITAS)],
            'developer_id' => ['required_if:status,disetujui', 'nullable', 'exists:users,id'],
            'catatan_progres' => ['nullable', 'string'],
            'catatan_penyelesaian' => ['required_if:status,selesai', 'nullable', 'string'],
        ], [], [
            'status' => 'Status',
            'alasan_penolakan' => 'Alasan penolakan',
            'prioritas' => 'Prioritas',
            'developer_id' => 'Developer',
            'catatan_progres' => 'Catatan progres',
            'catatan_penyelesaian' => 'Catatan penyelesaian',
        ]);

        if ($validator->fails()) {
            return ApiResponse::error('Validasi input gagal.', 422, $validator->errors()->toArray());
        }

        if (! $request->user()->can('ubahStatus', [$permintaan, $request->input('status')])) {
            return ApiResponse::error('Anda tidak berhak mengubah status permintaan ini.', 403);
        }

        try {
            $permintaan = $this->service->ubahStatus(
                $permintaan,
                $request->input('status'),
                $request->user(),
                $validator->validated()
            );
        } catch (ValidationException $e) {
            return ApiResponse::error('Perubahan status ditolak.', 422, $e->errors());
        }

        return ApiResponse::success($permintaan->toApiArray(true), 'Status berhasil diubah.');
    }
}
