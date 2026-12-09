@extends('layouts.app')

@section('title', 'Perangkat Daerah')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Perangkat daerah</h1>
        <p class="page-sub">Data master pemilik permintaan.</p>
    </div>
    <button type="button" class="btn-dark"
            data-form-action="{{ route('master.pd.store') }}" data-form-method="POST"
            data-form-title="Tambah perangkat daerah"
            ><i class="bi bi-plus-lg" aria-hidden="true"></i>Tambah</button>
</div>

<div class="card-soft">
    <div class="filter-row">
        <span class="search-wrap"><i class="bi bi-search" aria-hidden="true"></i><input type="search" class="search-box" data-cari="tabel-pd" placeholder="Cari perangkat daerah..."></span>
    </div>

    <p class="geser-keterangan"><i class="bi bi-arrow-left-right" aria-hidden="true"></i>Geser tabel ke samping untuk melihat kolom lainnya.</p>

    <table id="tabel-pd" class="table-clean tabel-data w-100">
        <thead><tr><th>Nama</th><th>Kode</th><th>Jenis</th><th>Permintaan</th><th>Aksi</th></tr></thead>
        <tbody>
            @foreach ($daftar as $item)
                <tr>
                    <td><span class="row-title">{{ $item->nama }}</span></td>
                    <td>{{ $item->kode }}</td>
                    <td>{{ ucfirst($item->jenis) }}</td>
                    <td>{{ $item->permintaan_count }}</td>
                    <td class="text-nowrap">
                        <button type="button" class="btn-outline-dark"
                                data-form-action="{{ route('master.pd.update', $item) }}" data-form-method="PUT"
                                data-form-title="Ubah perangkat daerah"
                                data-field-nama="{{ $item->nama }}" data-field-kode="{{ $item->kode }}"
                                data-field-jenis="{{ $item->jenis }}"
                                ><i class="bi bi-pencil" aria-hidden="true"></i>Ubah</button>
                        <form class="d-inline form-hapus" method="POST" action="{{ route('master.pd.destroy', $item) }}">
                            @csrf @method('DELETE')
                            <button class="btn-outline-dark" type="submit"><i class="bi bi-trash" aria-hidden="true"></i>Hapus</button>
                        </form>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>

@include('master.pd._modal')
@endsection
