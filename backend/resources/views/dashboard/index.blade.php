@extends('layouts.app')

@section('title', 'Beranda')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Ada {{ $menunggu }} permintaan menunggu Anda</h1>
        <p class="page-sub">Ringkasan seluruh permintaan pengembangan aplikasi perangkat daerah.</p>
    </div>
    @if (auth()->user()->isAdmin())
        <a href="{{ route('master.user.create') }}" class="btn-dark"><i class="bi bi-person-plus" aria-hidden="true"></i>Tambah pengguna</a>
    @elseif (auth()->user()->isOperator())
        <a href="{{ route('permintaan.create') }}" class="btn-dark"><i class="bi bi-plus-circle" aria-hidden="true"></i>Ajukan permintaan</a>
    @endif
</div>

<div class="stat-grid">
    @foreach (['diajukan', 'diverifikasi', 'disetujui', 'dikerjakan', 'selesai', 'ditolak'] as $status)
        <div class="stat {{ $status }}">
            <span class="stat-ico" aria-hidden="true"><i class="bi {{ [
                'diajukan' => 'bi-inbox',
                'diverifikasi' => 'bi-patch-check',
                'disetujui' => 'bi-check2-circle',
                'dikerjakan' => 'bi-gear',
                'selesai' => 'bi-flag',
                'ditolak' => 'bi-x-circle',
            ][$status] }}"></i></span>
            <div class="stat-label">{{ App\Support\Konstanta::label('status', $status) }}</div>
            <div class="stat-number">{{ $perStatus[$status] }}</div>
            <div class="stat-note">
                {{ [
                    'diajukan' => 'perlu diperiksa',
                    'diverifikasi' => 'perlu prioritas',
                    'disetujui' => 'menunggu dev',
                    'dikerjakan' => 'sedang jalan',
                    'selesai' => 'bulan ini',
                    'ditolak' => 'dengan alasan',
                ][$status] }}
            </div>
        </div>
    @endforeach
</div>

<div class="two-col">
    <div class="card-soft">
        <h2 class="card-title">Per perangkat daerah</h2>
        @php $maksPd = max(1, $perPd->max('permintaan_count')); @endphp
        @foreach ($perPd as $pd)
            <div class="bar-row">
                <span>{{ $pd->nama }}</span>
                <span class="bar-track"><span class="bar-fill" style="width: {{ round($pd->permintaan_count / $maksPd * 100) }}%"></span></span>
                <span class="text-end">{{ $pd->permintaan_count }}</span>
            </div>
        @endforeach
    </div>

    <div class="card-soft">
        <h2 class="card-title">Per prioritas</h2>
        @php
            $prioritasData = [
                'Tinggi' => $perPrioritas['tinggi'],
                'Sedang' => $perPrioritas['sedang'],
                'Rendah' => $perPrioritas['rendah'],
                'Belum ditetapkan' => $belumDitentapkan,
            ];
            $maksPrioritas = max(1, max($prioritasData));
        @endphp
        @foreach ($prioritasData as $label => $jumlah)
            <div class="bar-row">
                <span>{{ $label }}</span>
                <span class="bar-track">
                    <span class="bar-fill {{ $label === 'Belum ditetapkan' ? 'gold' : '' }}"
                          style="width: {{ round($jumlah / $maksPrioritas * 100) }}%"></span>
                </span>
                <span class="text-end">{{ $jumlah }}</span>
            </div>
        @endforeach
        <div class="bar-note">Prioritas ditetapkan admin saat verifikasi.</div>
    </div>
</div>

<div class="card-soft">
    <div class="page-head mb-3">
        <h2 class="card-title mb-0">Daftar permintaan</h2>
        <a href="{{ route('permintaan.index') }}" class="btn-outline-dark"><i class="bi bi-arrow-right" aria-hidden="true"></i>Lihat semua</a>
    </div>
    <p class="geser-keterangan"><i class="bi bi-arrow-left-right" aria-hidden="true"></i>Geser tabel ke samping untuk melihat kolom lainnya.</p>
    <div class="table-responsive">
        <table class="table-clean table-min">
            <thead>
                <tr>
                    <th>Permintaan</th><th>Jalur</th><th>Status</th><th>Prioritas</th><th></th>
                </tr>
            </thead>
            <tbody>
                @forelse ($terbaru as $p)
                    <tr>
                        <td>
                            <div class="row-title">{{ $p->judul }}</div>
                            <div class="row-meta">{{ $p->nomor }} · {{ $p->perangkatDaerah?->nama ?? '-' }}</div>
                        </td>
                        <td>@include('partials.jalur', ['status' => $p->status])</td>
                        <td><span class="badge-status {{ $p->status }}">{{ $p->statusLabel() }}</span></td>
                        <td>{{ $p->prioritas ? App\Support\Konstanta::label('prioritas', $p->prioritas) : '—' }}</td>
                        <td><a href="{{ route('permintaan.show', $p) }}" class="btn-outline-dark"><i class="bi bi-eye" aria-hidden="true"></i>Lihat</a></td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="text-muted py-4 text-center">Belum ada permintaan.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
    <div class="table-footer">
        <span>Menampilkan {{ $terbaru->count() }} permintaan terbaru dari {{ $total }} permintaan</span>
        <span>Lihat halaman Permintaan untuk pencarian dan pagination lengkap</span>
    </div>
</div>
@endsection
