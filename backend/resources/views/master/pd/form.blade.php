@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah').' Perangkat Daerah')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-6">
        <div class="card p-4">
            <h1 class="h4 mb-4">{{ $item->exists ? 'Ubah' : 'Tambah' }} Perangkat Daerah</h1>
            <form method="POST" action="{{ $item->exists ? route('master.pd.update', $item) : route('master.pd.store') }}">
                @csrf
                @if ($item->exists) @method('PUT') @endif

                <div class="mb-3">
                    <label for="nama" class="form-label">Nama</label>
                    <input type="text" id="nama" name="nama" class="form-control @error('nama') is-invalid @enderror"
                           value="{{ old('nama', $item->nama) }}" required>
                    @error('nama')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="mb-3">
                    <label for="kode" class="form-label">Kode</label>
                    <input type="text" id="kode" name="kode" class="form-control @error('kode') is-invalid @enderror"
                           value="{{ old('kode', $item->kode) }}" required>
                    @error('kode')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="mb-4">
                    <label for="jenis" class="form-label">Jenis</label>
                    <select id="jenis" name="jenis" class="form-select @error('jenis') is-invalid @enderror" required>
                        @foreach ($jenis as $j)
                            <option value="{{ $j }}" {{ old('jenis', $item->jenis) === $j ? 'selected' : '' }}>{{ ucfirst($j) }}</option>
                        @endforeach
                    </select>
                    @error('jenis')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-primary">Simpan</button>
                    <a href="{{ route('master.pd.index') }}" class="btn btn-outline-secondary">Batal</a>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
