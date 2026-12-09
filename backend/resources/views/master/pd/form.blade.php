@extends('layouts.app')

@section('title', 'Perangkat Daerah')

@section('content')
<div class="page-head">
    <div><h1 class="page-title">{{ $item->exists ? 'Ubah' : 'Tambah' }} perangkat daerah</h1></div>
</div>
<div class="card-soft" style="max-width:620px">
    <form method="POST" action="{{ $item->exists ? route('master.pd.update', $item) : route('master.pd.store') }}">
        @csrf
        @if ($item->exists) @method('PUT') @endif
        <div class="field">
            <label>Nama</label>
            <input type="text" name="nama" value="{{ old('nama', $item->nama) }}" required>
            @error('nama')<div class="field-error">{{ $message }}</div>@enderror
        </div>
        <div class="field">
            <label>Kode</label>
            <input type="text" name="kode" value="{{ old('kode', $item->kode) }}" required>
            @error('kode')<div class="field-error">{{ $message }}</div>@enderror
        </div>
        <div class="field">
            <label>Jenis</label>
            <select name="jenis" required>
                @foreach ($jenis as $j)
                    <option value="{{ $j }}" {{ old('jenis', $item->jenis) === $j ? 'selected' : '' }}>{{ ucfirst($j) }}</option>
                @endforeach
            </select>
            @error('jenis')<div class="field-error">{{ $message }}</div>@enderror
        </div>
        <div class="d-flex gap-2 mt-4">
            <button class="btn-gold"><i class="bi bi-save" aria-hidden="true"></i>Simpan</button>
            <a href="{{ route('master.pd.index') }}" class="btn-outline-dark"><i class="bi bi-x-lg" aria-hidden="true"></i>Batal</a>
        </div>
    </form>
</div>
@endsection
