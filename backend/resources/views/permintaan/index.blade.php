@extends('layouts.app')

@section('title', 'Daftar Permintaan')

@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
    <div>
        <h1 class="h3 mb-1">Daftar Permintaan</h1>
        <p class="text-muted mb-0">Pencarian, pengurutan, paginasi, dan filter status berjalan lewat AJAX.</p>
    </div>
    @if (auth()->user()->isOperator())
        <a href="{{ route('permintaan.create') }}" class="btn btn-primary">+ Ajukan Permintaan</a>
    @endif
</div>

<div class="card p-3">
    <div class="row g-2 mb-3">
        <div class="col-12 col-md-3">
            <label class="form-label small" for="filter-status">Filter Status</label>
            <select id="filter-status" class="form-select form-select-sm">
                <option value="">Semua status</option>
                @foreach (App\Support\Konstanta::STATUS as $status)
                    <option value="{{ $status }}">{{ App\Support\Konstanta::label('status', $status) }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-12 col-md-3">
            <label class="form-label small" for="filter-prioritas">Filter Prioritas</label>
            <select id="filter-prioritas" class="form-select form-select-sm">
                <option value="">Semua prioritas</option>
                @foreach (App\Support\Konstanta::PRIORITAS as $prioritas)
                    <option value="{{ $prioritas }}">{{ App\Support\Konstanta::label('prioritas', $prioritas) }}</option>
                @endforeach
            </select>
        </div>
        @if (auth()->user()->isAdmin())
            <div class="col-12 col-md-4">
                <label class="form-label small" for="filter-pd">Perangkat Daerah</label>
                <select id="filter-pd" class="form-select form-select-sm">
                    <option value="">Semua perangkat daerah</option>
                    @foreach (App\Models\PerangkatDaerah::orderBy('nama')->get() as $pd)
                        <option value="{{ $pd->id }}">{{ $pd->nama }}</option>
                    @endforeach
                </select>
            </div>
        @endif
    </div>

    <div class="table-responsive">
        <table id="tabel-permintaan" class="table table-striped table-hover align-middle w-100">
            <thead>
                <tr>
                    <th>Nomor</th><th>Judul</th><th>Jenis</th><th>Status</th>
                    <th>Prioritas</th><th>Target</th><th>Diperbarui</th><th>Aksi</th>
                </tr>
            </thead>
            <tbody></tbody>
        </table>
    </div>
</div>
@endsection

@push('scripts')
<script>
$(function () {
    const tabel = $('#tabel-permintaan').DataTable({
        processing: true,
        serverSide: true,
        ajax: {
            url: '{{ route('permintaan.data') }}',
            data: function (d) {
                d.status = $('#filter-status').val();
                d.prioritas = $('#filter-prioritas').val();
                d.perangkat_daerah_id = $('#filter-pd').val() || '';
            }
        },
        columns: [
            { data: 'nomor', name: 'nomor' },
            { data: 'judul', name: 'judul' },
            { data: 'jenis', name: 'jenis' },
            { data: 'status', name: 'status' },
            { data: 'prioritas', name: 'prioritas' },
            { data: 'target_tanggal', name: 'target_tanggal' },
            { data: 'updated_at', name: 'updated_at' },
            { data: 'aksi', orderable: false, searchable: false }
        ],
        order: [[6, 'desc']],
        pageLength: 10,
        language: { url: 'https://cdn.datatables.net/plug-ins/1.13.8/i18n/id.json' }
    });

    $('#filter-status, #filter-prioritas, #filter-pd').on('change', function () {
        tabel.ajax.reload();
    });
});
</script>
@endpush
