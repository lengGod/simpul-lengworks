@extends('layouts.app')

@section('title', 'Data Perangkat Daerah')

@section('content')
<div class="d-flex justify-content-between align-items-center mb-4">
    <div><h1 class="h3 mb-1">Data Perangkat Daerah</h1><p class="text-muted mb-0">Data master digunakan sebagai pemilik permintaan.</p></div>
    <a href="{{ route('master.pd.create') }}" class="btn btn-primary">+ Tambah</a>
</div>

<div class="card p-3">
    <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
            <thead><tr><th>Nama</th><th>Kode</th><th>Jenis</th><th class="text-end">Permintaan</th><th>Aksi</th></tr></thead>
            <tbody>
                @forelse ($daftar as $item)
                    <tr>
                        <td>{{ $item->nama }}</td>
                        <td><code>{{ $item->kode }}</code></td>
                        <td>{{ ucfirst($item->jenis) }}</td>
                        <td class="text-end">{{ $item->permintaan_count }}</td>
                        <td class="text-nowrap">
                            <a href="{{ route('master.pd.edit', $item) }}" class="btn btn-sm btn-outline-secondary">Ubah</a>
                            <form class="d-inline" method="POST" action="{{ route('master.pd.destroy', $item) }}"
                                  onsubmit="return confirm('Hapus perangkat daerah ini?')">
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
