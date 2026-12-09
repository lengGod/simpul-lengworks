@extends('layouts.app')

@section('title', 'Masuk')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-sm-10 col-md-7 col-lg-5">
        <div class="card-soft p-4">
            <div class="eyebrow" style="color:var(--gold)">Sistem pengelolaan permintaan</div>
            <h1 class="page-title" style="font-size:27px; margin-bottom:6px">Masuk ke Simpul</h1>
            <p class="page-sub">Gunakan akun uji fiktif di bawah ini.</p>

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
                    <input type="password" id="password" name="password" required autocomplete="current-password">
                    @error('password')<div class="field-error">{{ $message }}</div>@enderror
                </div>
                <div class="form-check mb-3">
                    <input class="form-check-input" type="checkbox" name="remember" id="remember">
                    <label class="form-check-label" for="remember" style="font-size:13px">Ingat saya</label>
                </div>
                <button type="submit" class="btn-gold w-100">Masuk</button>
            </form>

            <div class="divider" style="border-top:1px solid #d7d4cb; margin:22px 0"></div>
            <p class="small text-muted mb-2">Akun uji:</p>
            <div class="table-responsive">
                <table class="table-clean" style="font-size:12px">
                    <thead><tr><th>Peran</th><th>Username</th><th>Password</th></tr></thead>
                    <tbody>
                        <tr><td>Admin</td><td><code>admin</code></td><td><code>Admin#2026</code></td></tr>
                        <tr><td>Developer</td><td><code>dev1</code> / <code>dev2</code></td><td><code>Dev#2026</code></td></tr>
                        <tr><td>Operator</td><td><code>operator.dinas</code></td><td><code>Operator#2026</code></td></tr>
                        <tr><td>Operator</td><td><code>operator.kecamatan</code></td><td><code>Operator#2026</code></td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection
