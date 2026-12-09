@extends('layouts.app')

@section('title', 'Pengguna')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Pengguna</h1>
        <p class="page-sub">Kelola akun admin, developer, dan operator.</p>
    </div>
    <a href="{{ route('master.user.create') }}" class="btn-dark"><i class="bi bi-plus-lg" aria-hidden="true"></i>Tambah</a>
</div>

<div class="card-soft">
    <div class="filter-row">
        <span class="search-wrap"><i class="bi bi-search" aria-hidden="true"></i><input type="search" class="search-box" data-cari="tabel-user" placeholder="Cari pengguna..."></span>
    </div>

    <table id="tabel-user" class="table-clean tabel-data w-100">
        <thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Perangkat daerah</th><th>Aksi</th></tr></thead>
        <tbody>
            @foreach ($daftar as $item)
                <tr>
                    <td><span class="row-title">{{ $item->name }}</span></td>
                    <td>{{ $item->username }}</td>
                    <td><span class="badge-status diverifikasi">{{ App\Support\Konstanta::label('peran', $item->peran) }}</span></td>
                    <td>{{ $item->perangkatDaerah?->nama ?? '-' }}</td>
                    <td class="text-nowrap">
                        <a href="{{ route('master.user.edit', $item) }}" class="btn-outline-dark"><i class="bi bi-pencil" aria-hidden="true"></i>Ubah</a>
                        <form class="d-inline form-hapus" method="POST" action="{{ route('master.user.destroy', $item) }}">
                            @csrf @method('DELETE')
                            <button class="btn-outline-dark" type="submit"><i class="bi bi-trash" aria-hidden="true"></i>Hapus</button>
                        </form>
                    </td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
@endsection
