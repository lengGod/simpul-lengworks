@extends('layouts.app')

@section('title', 'Pengguna')

@section('content')
<div class="page-head">
    <div><h1 class="page-title">{{ $item->exists ? 'Ubah' : 'Tambah' }} pengguna</h1></div>
</div>
<div class="card-soft" style="max-width:720px">
    <form method="POST" action="{{ $item->exists ? route('master.user.update', $item) : route('master.user.store') }}">
        @csrf
        @if ($item->exists) @method('PUT') @endif

        <div class="field">
            <label>Nama</label>
            <input type="text" name="name" value="{{ old('name', $item->name) }}" required>
            @error('name')<div class="field-error">{{ $message }}</div>@enderror
        </div>
        <div class="row g-3">
            <div class="col-12 col-md-6">
                <div class="field"><label>Username</label>
                    <input type="text" name="username" value="{{ old('username', $item->username) }}" required>
                    @error('username')<div class="field-error">{{ $message }}</div>@enderror
                </div>
            </div>
            <div class="col-12 col-md-6">
                <div class="field"><label>Email</label>
                    <input type="email" name="email" value="{{ old('email', $item->email) }}" required>
                    @error('email')<div class="field-error">{{ $message }}</div>@enderror
                </div>
            </div>
        </div>
        <div class="field">
            <label>Password {{ $item->exists ? '(kosongkan bila tidak diubah)' : '' }}</label>
            <input type="password" name="password" minlength="8" {{ $item->exists ? '' : 'required' }}>
            @error('password')<div class="field-error">{{ $message }}</div>@enderror
        </div>
        <div class="row g-3">
            <div class="col-12 col-md-6">
                <div class="field"><label>Peran</label>
                    <select name="peran" required>
                        @foreach ($peran as $p)
                            <option value="{{ $p }}" {{ old('peran', $item->peran) === $p ? 'selected' : '' }}>
                                {{ App\Support\Konstanta::label('peran', $p) }}
                            </option>
                        @endforeach
                    </select>
                    @error('peran')<div class="field-error">{{ $message }}</div>@enderror
                </div>
            </div>
            <div class="col-12 col-md-6">
                <div class="field"><label>Perangkat daerah (untuk operator)</label>
                    <select name="perangkat_daerah_id">
                        <option value="">-</option>
                        @foreach ($pd as $p)
                            <option value="{{ $p->id }}" {{ (string) old('perangkat_daerah_id', $item->perangkat_daerah_id) === (string) $p->id ? 'selected' : '' }}>{{ $p->nama }}</option>
                        @endforeach
                    </select>
                </div>
            </div>
        </div>
        <div class="d-flex gap-2 mt-4">
            <button class="btn-gold"><i class="bi bi-save" aria-hidden="true"></i>Simpan</button>
            <a href="{{ route('master.user.index') }}" class="btn-outline-dark"><i class="bi bi-x-lg" aria-hidden="true"></i>Batal</a>
        </div>
    </form>
</div>
@endsection
