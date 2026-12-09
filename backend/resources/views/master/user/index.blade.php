@extends('layouts.app')

@section('title', 'Data Pengguna')

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4">
    <div><h1 class="h3 mb-1">Data Pengguna</h1><p class="text-muted mb-0">Kelola akun admin, developer, dan operator.</p></div>
    <a href="{{ route('master.user.create') }}" class="btn btn-primary">+ Tambah</a>
</div>

<div class="card p-3">
    <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
            <thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Perangkat Daerah</th><th>Aksi</th></tr></thead>
            <tbody>
                @forelse ($daftar as $item)
                    <tr>
                        <td>{{ $item->name }}</td>
                        <td><code>{{ $item->username }}</code></td>
                        <td><span class="badge text-bg-secondary">{{ App\Support\Konstanta::label('peran', $item->peran) }}</span></td>
                        <td>{{ $item->perangkatDaerah?->nama ?? '-' }}</td>
                        <td class="text-nowrap">
                            <a href="{{ route('master.user.edit', $item) }}" class="btn btn-sm btn-outline-secondary">Ubah</a>
                            <form class="d-inline" method="POST" action="{{ route('master.user.destroy', $item) }}"
                                  onsubmit="return confirm('Hapus pengguna ini?')">
                                @csrf @method('DELETE')
                                <button class="btn btn-sm btn-outline-danger">Hapus</button>
                            </form>
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="5" class="text-center text-muted py-3">Belum ada data.</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
    <div class="mt-3">{{ $daftar->links() }}</div>
</div>
@endsection
