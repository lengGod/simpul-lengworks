@extends('layouts.app')

@section('title', ($item->exists ? 'Ubah' : 'Tambah').' Pengguna')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-6">
        <div class="card p-4">
            <h1 class="h4 mb-4">{{ $item->exists ? 'Ubah' : 'Tambah' }} Pengguna</h1>
            <form method="POST" action="{{ $item->exists ? route('master.user.update', $item) : route('master.user.store') }}">
                @csrf
                @if ($item->exists) @method('PUT') @endif

                <div class="mb-3">
                    <label for="name" class="form-label">Nama</label>
                    <input type="text" id="name" name="name" class="form-control @error('name') is-invalid @enderror"
                           value="{{ old('name', $item->name) }}" required>
                    @error('name')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="row g-3">
                    <div class="col-12 col-sm-6">
                        <label for="username" class="form-label">Username</label>
                        <input type="text" id="username" name="username" class="form-control @error('username') is-invalid @enderror"
                               value="{{ old('username', $item->username) }}" required>
                        @error('username')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    </div>
                    <div class="col-12 col-sm-6">
                        <label for="email" class="form-label">Email</label>
                        <input type="email" id="email" name="email" class="form-control @error('email') is-invalid @enderror"
                               value="{{ old('email', $item->email) }}" required>
                        @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    </div>
                </div>
                <div class="mb-3 mt-3">
                    <label for="password" class="form-label">Password {{ $item->exists ? '(kosongkan bila tidak diubah)' : '' }}</label>
                    <input type="password" id="password" name="password" class="form-control @error('password') is-invalid @enderror"
                           minlength="8" {{ $item->exists ? '' : 'required' }}>
                    @error('password')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="row g-3">
                    <div class="col-12 col-sm-6">
                        <label for="peran" class="form-label">Peran</label>
                        <select id="peran" name="peran" class="form-select @error('peran') is-invalid @enderror" required>
                            @foreach ($peran as $p)
                                <option value="{{ $p }}" {{ old('peran', $item->peran) === $p ? 'selected' : '' }}>
                                    {{ App\Support\Konstanta::label('peran', $p) }}
                                </option>
                            @endforeach
                        </select>
                        @error('peran')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    </div>
                    <div class="col-12 col-sm-6">
                        <label for="perangkat_daerah_id" class="form-label">Perangkat Daerah (untuk operator)</label>
                        <select id="perangkat_daerah_id" name="perangkat_daerah_id" class="form-select">
                            <option value="">-</option>
                            @foreach ($pd as $p)
                                <option value="{{ $p->id }}"
                                    {{ (string) old('perangkat_daerah_id', $item->perangkat_daerah_id) === (string) $p->id ? 'selected' : '' }}>
                                    {{ $p->nama }}
                                </option>
                            @endforeach
                        </select>
                    </div>
                </div>
                <div class="mt-4 d-flex gap-2">
                    <button class="btn btn-primary">Simpan</button>
                    <a href="{{ route('master.user.index') }}" class="btn btn-outline-secondary">Batal</a>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
