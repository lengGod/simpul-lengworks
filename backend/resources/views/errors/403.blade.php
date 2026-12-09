@extends('layouts.guest')

@section('title', '403 · Akses Ditolak')

@section('content')
<div class="text-center py-3">
    <div style="font-size:44px; color:var(--gold-dark)" aria-hidden="true"><i class="bi bi-shield-lock"></i></div>
    <h1 class="card-title mt-2">Akses ditolak</h1>
    <p class="text-muted mb-4">Anda tidak memiliki hak akses untuk membuka halaman atau data ini.</p>
    @auth
        <a href="{{ route('dashboard') }}" class="btn-gold"><i class="bi bi-house-door" aria-hidden="true"></i>Kembali ke Beranda</a>
    @else
        <a href="{{ route('login') }}" class="btn-gold"><i class="bi bi-box-arrow-in-right" aria-hidden="true"></i>Masuk</a>
    @endauth
</div>
@endsection
