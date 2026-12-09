@extends('layouts.app')

@section('title', 'Detail '.$permintaan->nomor)

@section('content')
<div class="mb-3">
    <a href="{{ route('permintaan.index') }}" class="btn btn-sm btn-outline-secondary">← Kembali ke daftar</a>
</div>

<div class="row g-3">
    <div class="col-12 col-lg-8">
        <div class="card p-3 p-md-4 mb-3">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                    <h1 class="h5 mb-1">{{ $permintaan->judul }}</h1>
                    <small class="text-muted">{{ $permintaan->nomor }}</small>
                </div>
                <span id="status-badge" class="badge text-bg-{{ $permintaan->warnaStatus() }} fs-6">
                    {{ $permintaan->statusLabel() }}
                </span>
            </div>

            <dl class="row mb-0 small">
                <dt class="col-5 col-sm-3">Jenis</dt>
                <dd class="col-7 col-sm-9">{{ App\Support\Konstanta::label('jenis', $permintaan->jenis) }}</dd>
                <dt class="col-5 col-sm-3">Prioritas</dt>
                <dd class="col-7 col-sm-9">
                    @if ($permintaan->prioritas)
                        <span class="badge text-bg-{{ App\Support\Konstanta::PRIORITAS_COLOR[$permintaan->prioritas] }}">
                            {{ App\Support\Konstanta::label('prioritas', $permintaan->prioritas) }}
                        </span>
                    @else
                        <span class="text-muted">Belum ditetapkan</span>
                    @endif
                </dd>
                <dt class="col-5 col-sm-3">Perangkat Daerah</dt>
                <dd class="col-7 col-sm-9">{{ $permintaan->perangkatDaerah?->nama ?? '-' }}</dd>
                <dt class="col-5 col-sm-3">Pemohon</dt>
                <dd class="col-7 col-sm-9">{{ $permintaan->pemohon?->name ?? '-' }}</dd>
                <dt class="col-5 col-sm-3">Developer</dt>
                <dd class="col-7 col-sm-9">{{ $permintaan->developer?->name ?? 'Belum ditugaskan' }}</dd>
                <dt class="col-5 col-sm-3">Target Waktu</dt>
                <dd class="col-7 col-sm-9">{{ $permintaan->target_tanggal?->format('d F Y') ?? '-' }}</dd>
                <dt class="col-5 col-sm-3">Dibuat</dt>
                <dd class="col-7 col-sm-9">{{ $permintaan->created_at?->setTimezone('Asia/Jakarta')->format('d M Y H:i') }}</dd>
            </dl>

            <hr>
            <h2 class="h6">Deskripsi Kebutuhan</h2>
            <p class="mb-0" style="white-space: pre-line">{{ $permintaan->deskripsi }}</p>

            @if ($permintaan->alasan_penolakan)
                <div class="alert alert-danger mt-3 mb-0">
                    <strong>Alasan penolakan:</strong> {{ $permintaan->alasan_penolakan }}
                </div>
            @endif
            @if ($permintaan->catatan_progres)
                <div class="alert alert-info mt-3 mb-0">
                    <strong>Catatan progres:</strong> {{ $permintaan->catatan_progres }}
                </div>
            @endif
            @if ($permintaan->catatan_penyelesaian)
                <div class="alert alert-success mt-3 mb-0">
                    <strong>Catatan penyelesaian:</strong> {{ $permintaan->catatan_penyelesaian }}
                </div>
            @endif
        </div>

        @if (count($transisi) > 0)
            <div class="card p-3 p-md-4 mb-3" id="aksi-card">
                <h2 class="h6 mb-3">Aksi Perubahan Status</h2>
                @foreach ($transisi as $ke)
                    <form method="POST" action="{{ route('permintaan.status', $permintaan) }}" class="form-status">
                        @csrf
                        <input type="hidden" name="status" value="{{ $ke }}">

                        @if ($ke === 'ditolak')
                            <div class="mb-2">
                                <label class="form-label small">Alasan Penolakan <span class="text-danger">*</span></label>
                                <textarea name="alasan_penolakan" class="form-control form-control-sm" rows="2" required minlength="5"></textarea>
                            </div>
                        @elseif ($ke === 'disetujui')
                            <div class="row g-2 mb-2">
                                <div class="col-12 col-sm-6">
                                    <label class="form-label small">Prioritas <span class="text-danger">*</span></label>
                                    <select name="prioritas" class="form-select form-select-sm" required>
                                        <option value="">Pilih prioritas</option>
                                        @foreach (App\Support\Konstanta::PRIORITAS as $prioritas)
                                            <option value="{{ $prioritas }}">{{ App\Support\Konstanta::label('prioritas', $prioritas) }}</option>
                                        @endforeach
                                    </select>
                                </div>
                                <div class="col-12 col-sm-6">
                                    <label class="form-label small">Developer <span class="text-danger">*</span></label>
                                    <select name="developer_id" class="form-select form-select-sm" required>
                                        <option value="">Pilih developer</option>
                                        @foreach ($developer as $dev)
                                            <option value="{{ $dev->id }}">{{ $dev->name }}</option>
                                        @endforeach
                                    </select>
                                </div>
                            </div>
                        @elseif ($ke === 'dikerjakan')
                            <div class="mb-2">
                                <label class="form-label small">Catatan Progres (opsional)</label>
                                <textarea name="catatan_progres" class="form-control form-control-sm" rows="2"></textarea>
                            </div>
                        @elseif ($ke === 'selesai')
                            <div class="mb-2">
                                <label class="form-label small">Catatan Penyelesaian <span class="text-danger">*</span></label>
                                <textarea name="catatan_penyelesaian" class="form-control form-control-sm" rows="2" required minlength="5"></textarea>
                            </div>
                        @endif

                        <button type="submit" class="btn btn-sm btn-primary">
                            Ubah ke {{ App\Support\Konstanta::label('status', $ke) }}
                        </button>
                        @if (! $loop->last)<hr class="my-3">@endif
                    </form>
                @endforeach
                <small class="text-muted">Perubahan dikirim dengan Fetch API (AJAX) tanpa memuat ulang halaman.</small>
            </div>
        @endif

        @can('update', $permintaan)
            <a href="{{ route('permintaan.edit', $permintaan) }}" class="btn btn-outline-secondary">Ubah Data</a>
        @endcan
    </div>

    <div class="col-12 col-lg-4">
        <div class="card p-3 mb-3">
            <h2 class="h6 mb-3">Riwayat Status</h2>
            <ol class="list-group list-group-numbered list-group-flush small">
                @forelse ($permintaan->riwayat as $riwayat)
                    <li class="list-group-item d-flex justify-content-between align-items-start px-0">
                        <div class="ms-2 me-auto">
                            <div class="fw-semibold">
                                {{ $riwayat->status_dari ? App\Support\Konstanta::label('status', $riwayat->status_dari).' → ' : '' }}
                                {{ App\Support\Konstanta::label('status', $riwayat->status_ke) }}
                            </div>
                            <div class="text-muted">{{ $riwayat->user?->name ?? '-' }} ·
                                {{ $riwayat->waktu?->setTimezone('Asia/Jakarta')->format('d M Y H:i') }}</div>
                            @if ($riwayat->catatan)
                                <div class="mt-1">{{ $riwayat->catatan }}</div>
                            @endif
                        </div>
                    </li>
                @empty
                    <li class="list-group-item px-0 text-muted">Belum ada riwayat.</li>
                @endforelse
            </ol>
        </div>

        <div class="card p-3">
            <h2 class="h6 mb-3">Lampiran</h2>
            @forelse ($permintaan->lampiran as $lampiran)
                <a href="{{ route('permintaan.lampiran', $lampiran) }}" class="d-block small">
                    📎 {{ $lampiran->nama_file }}
                    <span class="text-muted">({{ number_format($lampiran->ukuran / 1024, 0) }} KB)</span>
                </a>
            @empty
                <p class="text-muted small mb-0">Tidak ada lampiran.</p>
            @endforelse
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
(function () {
    const warna = {
        diajukan: 'secondary', diverifikasi: 'info', ditolak: 'danger',
        disetujui: 'primary', dikerjakan: 'warning', selesai: 'success'
    };

    document.querySelectorAll('form.form-status').forEach(function (form) {
        form.addEventListener('submit', async function (event) {
            event.preventDefault();
            const tombol = form.querySelector('button[type="submit"]');
            tombol.disabled = true;

            try {
                const respons = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { 'Accept': 'application/json' }
                });
                const hasil = await respons.json();

                if (!respons.ok || !hasil.success) {
                    alert(hasil.message || 'Perubahan status gagal.');
                    tombol.disabled = false;
                    return;
                }

                const badge = document.getElementById('status-badge');
                badge.textContent = hasil.data.status_label;
                badge.className = 'badge text-bg-' + (warna[hasil.data.status] || 'secondary') + ' fs-6';
                document.getElementById('aksi-card').remove();
                alert(hasil.message);
            } catch (galat) {
                alert('Gagal terhubung ke server.');
                tombol.disabled = false;
            }
        });
    });
})();
</script>
@endpush
