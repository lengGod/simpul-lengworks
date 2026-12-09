@extends('layouts.app')

@section('title', 'Dashboard')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
    <div>
        <h1 class="h3 mb-1">Dashboard</h1>
        <p class="text-muted mb-0">Ringkasan permintaan pengembangan aplikasi perangkat daerah.</p>
    </div>
    @if (auth()->user()->isOperator())
        <a href="{{ route('permintaan.create') }}" class="btn btn-primary">+ Ajukan Permintaan</a>
    @endif
</div>

<div class="row g-3 mb-4">
    <div class="col-6 col-md-4 col-xl-2">
        <div class="card stat-card p-3 text-center">
            <div class="display-6">{{ $total }}</div>
            <div class="small text-muted">Total Permintaan</div>
        </div>
    </div>
    @foreach (App\Support\Konstanta::STATUS as $status)
        <div class="col-6 col-md-4 col-xl-2">
            <div class="card stat-card p-3 text-center">
                <div class="display-6">{{ $perStatus[$status] }}</div>
                <div class="small text-muted">{{ App\Support\Konstanta::label('status', $status) }}</div>
            </div>
        </div>
    @endforeach
</div>

<div class="row g-3">
    @if (auth()->user()->isAdmin())
        <div class="col-12 col-lg-6">
            <div class="card p-3">
                <h2 class="h6 mb-3">Permintaan per Perangkat Daerah</h2>
                <div class="table-responsive">
                    <table class="table table-sm mb-0">
                        <thead><tr><th>Perangkat Daerah</th><th class="text-end">Jumlah</th></tr></thead>
                        <tbody>
                            @foreach ($perPd as $pd)
                                <tr><td>{{ $pd->nama }}</td><td class="text-end">{{ $pd->permintaan_count }}</td></tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="col-12 col-lg-6">
            <div class="card p-3">
                <h2 class="h6 mb-3">Permintaan per Prioritas</h2>
                <div class="table-responsive">
                    <table class="table table-sm mb-0">
                        <thead><tr><th>Prioritas</th><th class="text-end">Jumlah</th></tr></thead>
                        <tbody>
                            @foreach ($perPrioritas as $prioritas => $jumlah)
                                <tr>
                                    <td><span class="badge text-bg-{{ App\Support\Konstanta::PRIORITAS_COLOR[$prioritas] }}">{{ App\Support\Konstanta::label('prioritas', $prioritas) }}</span></td>
                                    <td class="text-end">{{ $jumlah }}</td>
                                </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    @endif

    <div class="col-12">
        <div class="card p-3">
            <h2 class="h6 mb-3">Permintaan Terbaru</h2>
            <div class="table-responsive">
                <table class="table table-sm align-middle mb-0">
                    <thead>
                        <tr><th>Nomor</th><th>Judul</th><th>Perangkat Daerah</th><th>Status</th><th></th></tr>
                    </thead>
                    <tbody>
                        @forelse ($terbaru as $p)
                            <tr>
                                <td class="text-nowrap"><small>{{ $p->nomor }}</small></td>
                                <td>{{ $p->judul }}</td>
                                <td>{{ $p->perangkatDaerah?->nama ?? '-' }}</td>
                                <td><span class="badge text-bg-{{ $p->warnaStatus() }}">{{ $p->statusLabel() }}</span></td>
                                <td><a href="{{ route('permintaan.show', $p) }}" class="btn btn-sm btn-outline-primary">Lihat</a></td>
                            </tr>
                        @empty
                            <tr><td colspan="5" class="text-center text-muted py-3">Belum ada permintaan.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection
