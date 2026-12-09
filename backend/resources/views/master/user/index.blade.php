@extends('layouts.app')

@section('title', 'Pengguna')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Pengguna</h1>
        <p class="page-sub">Kelola akun admin, developer, dan operator.</p>
    </div>
    <a href="{{ route('master.user.create') }}" class="btn-dark">+ Tambah</a>
</div>

<div class="card-soft">
    <div class="table-responsive">
        <table class="table-clean">
            <thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Perangkat daerah</th><th>Aksi</th></tr></thead>
            <tbody>
                @forelse ($daftar as $item)
                    <tr>
                        <td class="row-title">{{ $item->name }}</td>
                        <td>{{ $item->username }}</td>
                        <td><span class="badge-status diverifikasi">{{ App\Support\Konstanta::label('peran', $item->peran) }}</span></td>
                        <td>{{ $item->perangkatDaerah?->nama ?? '-' }}</td>
                        <td class="text-nowrap">
                            <a href="{{ route('master.user.edit', $item) }}" class="btn-outline-dark">Ubah</a>
                            <form class="d-inline" method="POST" action="{{ route('master.user.destroy', $item) }}" onsubmit="return confirm('Hapus pengguna ini?')">
                                @csrf @method('DELETE')
                                <button class="btn-outline-dark" type="submit">Hapus</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="text-center text-muted py-4">Belum ada data.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
    <div class="table-footer"><span>{{ $daftar->links() }}</span></div>
</div>
@endsection
