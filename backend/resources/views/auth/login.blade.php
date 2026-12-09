@extends('layouts.app')

@section('title', 'Masuk')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-sm-10 col-md-6 col-lg-4">
        <div class="card">
            <div class="card-body p-4">
                <h1 class="h4 mb-1">Masuk ke Sistem</h1>
                <p class="text-muted small mb-4">Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah</p>

                <form method="POST" action="{{ route('login.post') }}" novalidate>
                    @csrf
                    <div class="mb-3">
                        <label for="username" class="form-label">Username atau Email</label>
                        <input type="text" id="username" name="username" value="{{ old('username') }}"
                               class="form-control @error('username') is-invalid @enderror"
                               placeholder="contoh: admin" required autofocus autocomplete="username">
                        @error('username')
                            <div class="invalid-feedback">{{ $message }}</div>
                        @enderror
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label">Password</label>
                        <input type="password" id="password" name="password"
                               class="form-control @error('password') is-invalid @enderror"
                               required autocomplete="current-password">
                        @error('password')
                            <div class="invalid-feedback">{{ $message }}</div>
                        @enderror
                    </div>
                    <div class="form-check mb-3">
                        <input class="form-check-input" type="checkbox" name="remember" id="remember">
                        <label class="form-check-label" for="remember">Ingat saya</label>
                    </div>
                    <button type="submit" class="btn btn-primary w-100">Masuk</button>
                </form>

                <div class="mt-4 border-top pt-3">
                    <p class="small text-muted mb-2">Akun uji (data fiktif):</p>
                    <table class="table table-sm small mb-0">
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
</div>
@endsection
