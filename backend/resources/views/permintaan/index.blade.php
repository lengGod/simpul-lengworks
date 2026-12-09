@extends('layouts.app')

@section('title', 'Permintaan')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Daftar permintaan</h1>
        <p class="page-sub">Pencarian, pengurutan, paginasi, dan filter berjalan lewat AJAX.</p>
    </div>
    @if (auth()->user()->isOperator())
        <a href="{{ route('permintaan.create') }}" class="btn-dark"><i class="bi bi-plus-circle" aria-hidden="true"></i>Ajukan permintaan</a>
    @endif
</div>

<div class="card-soft">
    <div class="filter-row">
        <span class="search-wrap">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input type="search" id="cari" class="search-box" data-cari="tabel-permintaan" placeholder="Cari judul atau nomor...">
        </span>
        <button type="button" class="chip active" data-status=""><i class="bi bi-collection" aria-hidden="true"></i>Semua {{ $total }}</button>
        <button type="button" class="chip" data-status="diajukan"><i class="bi bi-hourglass-split" aria-hidden="true"></i>Perlu tindakan</button>
        <button type="button" class="chip" data-status="diverifikasi"><i class="bi bi-patch-check" aria-hidden="true"></i>Diverifikasi</button>
        <button type="button" class="chip" data-status="dikerjakan"><i class="bi bi-tools" aria-hidden="true"></i>Dikerjakan</button>
        <button type="button" class="chip" data-status="selesai"><i class="bi bi-check2-all" aria-hidden="true"></i>Selesai</button>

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

    <p class="geser-keterangan"><i class="bi bi-arrow-left-right" aria-hidden="true"></i>Geser tabel ke samping untuk melihat kolom lainnya.</p>

    <table id="tabel-permintaan" class="table-clean tabel-data w-100" data-data-url="{{ route('permintaan.data') }}">
        <thead>
            <tr>
                <th>Permintaan</th><th>Jalur</th><th>Status</th><th>Prioritas</th><th>Aksi</th>
            </tr>
        </thead>
        <tbody></tbody>
    </table>
</div>
@endsection
{{-- Inisialisasi DataTables kini ada di public/js/app.js (event turbo:load). --}}
