@extends('layouts.app')

@section('title', 'Perangkat Daerah')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Perangkat daerah</h1>
        <p class="page-sub">Data master pemilik permintaan.</p>
    </div>
    <a href="{{ route('master.pd.create') }}" class="btn-dark">+ Tambah</a>
</div>

<div class="card-soft">
    <div class="table-responsive">
        <table class="table-clean">
            <thead><tr><th>Nama</th><th>Kode</th><th>Jenis</th><th class="text-end">Permintaan</th><th>Aksi</th></tr></thead>
            <tbody>
                @forelse ($daftar as $item)
                    <tr>
                        <td class="row-title">{{ $item->nama }}</td>
                        <td>{{ $item->kode }}</td>
                        <td>{{ ucfirst($item->jenis) }}</td>
                        <td class="text-end">{{ $item->permintaan_count }}</td>
                        <td class="text-nowrap">
                            <a href="{{ route('master.pd.edit', $item) }}" class="btn-outline-dark">Ubah</a>
                            <form class="d-inline" method="POST" action="{{ route('master.pd.destroy', $item) }}" onsubmit="return confirm('Hapus perangkat daerah ini?')">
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
