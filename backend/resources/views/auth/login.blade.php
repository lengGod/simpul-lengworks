@extends('layouts.guest')

@section('title', 'Masuk')

@section('content')
<h1 class="card-title">Masuk</h1>
<p class="page-sub" style="margin:-10px 0 20px">Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah</p>

<form method="POST" action="{{ route('login.post') }}" novalidate>
    @csrf
    <div class="field">
        <label for="username">Username atau email</label>
        <span class="input-ico">
            <i class="bi bi-person" aria-hidden="true"></i>
            <input type="text" id="username" name="username" value="{{ old('username') }}"
                   placeholder="contoh: admin" required autofocus autocomplete="username">
        </span>
        @error('username')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="field">
        <label for="password">Password</label>
        <span class="input-ico">
            <i class="bi bi-lock" aria-hidden="true"></i>
            <input type="password" id="password" name="password" required autocomplete="current-password">
        </span>
        @error('password')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="form-check mb-3">
        <input class="form-check-input" type="checkbox" name="remember" id="remember">
        <label class="form-check-label" for="remember" style="font-size:13px">Ingat saya</label>
    </div>

    <button type="submit" class="btn-gold w-100"><i class="bi bi-box-arrow-in-right" aria-hidden="true"></i>Masuk</button>
</form>
@endsection
