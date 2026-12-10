@extends('layouts.guest')

@section('title', 'Masuk')

@section('content')
<h1 class="card-title">Masuk</h1>
<p class="text-muted" style="font-size:12px;margin-bottom:20px">Gunakan akun uji fiktif.</p>

<form method="POST" action="{{ route('login.post') }}" novalidate>
    @csrf
    <div class="field">
        <label for="username">Username atau email</label>
        <input type="text" id="username" name="username" value="{{ old('username') }}"
               placeholder="contoh: admin" required autofocus autocomplete="username">
        @error('username')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="field">
        <label for="password">Password</label>
        <span class="position-relative d-block">
            <input type="password" id="password" name="password" required autocomplete="current-password"
                   placeholder="Password" style="padding-right:2.75rem">
            <button type="button" class="btn-mata-login" data-toggle-password="password"
                    aria-label="Lihat password" title="Lihat password"><i class="bi bi-eye" aria-hidden="true"></i></button>
        </span>
        @error('password')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="form-check mb-3">
        <input class="form-check-input" type="checkbox" name="remember" id="remember">
        <label class="form-check-label" for="remember" style="font-size:13px">Ingat saya</label>
    </div>

    <button type="submit" class="btn-gold w-100" style="padding:13px 17px;font-size:15px">Masuk</button>

    <p class="text-center mb-0 mt-3" style="font-size:11px;color:var(--muted);line-height:1.6">
        Akun uji: admin / Admin#2026<br>dev1 / Dev#2026 · operator.dinas / Operator#2026
    </p>
</form>
@endsection
