@extends('layouts.app')

@section('title', 'Permintaan')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Daftar permintaan</h1>
        <p class="page-sub">Pencarian, pengurutan, paginasi, dan filter berjalan lewat AJAX.</p>
    </div>
    @if (auth()->user()->isOperator())
        <a href="{{ route('permintaan.create') }}" class="btn-dark">+ Ajukan permintaan</a>
    @endif
</div>

<div class="card-soft">
    <div class="filter-row">
        <input type="search" id="cari" class="search-box" placeholder="Cari judul atau nomor...">
        <button type="button" class="chip active" data-status="">Semua {{ $total }}</button>
        <button type="button" class="chip" data-status="diajukan">Perlu tindakan</button>
        <button type="button" class="chip" data-status="diverifikasi">Diverifikasi</button>
        <button type="button" class="chip" data-status="dikerjakan">Dikerjakan</button>
        <button type="button" class="chip" data-status="selesai">Selesai</button>

        <select id="filter-prioritas" class="search-box" style="max-width:190px">
            <option value="">Semua prioritas</option>
            @foreach (App\Support\Konstanta::PRIORITAS as $prioritas)
                <option value="{{ $prioritas }}">{{ App\Support\Konstanta::label('prioritas', $prioritas) }}</option>
            @endforeach
        </select>

        @if (auth()->user()->isAdmin())
            <select id="filter-pd" class="search-box" style="max-width:220px">
                <option value="">Semua perangkat daerah</option>
                @foreach (App\Models\PerangkatDaerah::orderBy('nama')->get() as $pd)
                    <option value="{{ $pd->id }}">{{ $pd->nama }}</option>
                @endforeach
            </select>
        @endif

        <input type="hidden" id="filter-status" value="">
    </div>

    <table id="tabel-permintaan" class="table-clean w-100">
        <thead>
            <tr>
                <th>Permintaan</th><th>Jalur</th><th>Status</th><th>Prioritas</th><th>Aksi</th>
            </tr>
        </thead>
        <tbody></tbody>
    </table>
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
            { data: 'permintaan', name: 'nomor' },
            { data: 'jalur', orderable: false, searchable: false },
            { data: 'status', name: 'status' },
            { data: 'prioritas', name: 'prioritas' },
            { data: 'aksi', orderable: false, searchable: false }
        ],
        order: [[0, 'desc']],
        pageLength: 5,
        dom: '<"table-responsive"t><"table-footer"ip>',
        language: {
            url: 'https://cdn.datatables.net/plug-ins/1.13.8/i18n/id.json',
            info: 'Menampilkan _START_–_END_ dari _TOTAL_ permintaan',
            paginate: { previous: '‹', next: '›' }
        }
    });

    let jeda;
    $('#cari').on('input', function () {
        clearTimeout(jeda);
        jeda = setTimeout(function () { tabel.search($('#cari').val()).draw(); }, 250);
    });

    $('.chip').on('click', function () {
        $('.chip').removeClass('active');
        $(this).addClass('active');
        $('#filter-status').val($(this).data('status'));
        tabel.ajax.reload();
    });

    $('#filter-prioritas, #filter-pd').on('change', function () { tabel.ajax.reload(); });
});
</script>
@endpush
