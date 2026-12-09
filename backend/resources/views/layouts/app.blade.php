<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    {{-- Prefetch Turbo dimatikan: di server pengembangan satu-utas, puluhan
         prefetch latar belakang membuat log terlihat seperti fetch terus-menerus
         dan menunda navigasi yang sebenarnya. --}}
    <meta name="turbo-prefetch" content="false">
    <meta name="theme-color" content="#173A34">
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{ asset('favicon-32x32.png') }}">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}">
    <title>@yield('title', 'Sistem Permintaan Aplikasi') · Simpul</title>

    {{-- Tipografi lembut --}}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/sweetalert2@11.14.5/dist/sweetalert2.min.css" rel="stylesheet">
    <link href="https://cdn.datatables.net/1.13.8/css/dataTables.bootstrap5.min.css" rel="stylesheet">
    <link href="{{ asset('css/theme.css') }}?v={{ filemtime(public_path('css/theme.css')) }}" rel="stylesheet">

    {{-- Semua script di head + defer: tetap terpasang saat Hotwire Turbo
         mengganti halaman, jadi handler di js/app.js tidak hilang. --}}
    <script src="https://cdn.jsdelivr.net/npm/@hotwired/turbo@8.0.5/dist/turbo.es2017-umd.js" defer></script>
    <script src="https://code.jquery.com/jquery-3.7.1.min.js" defer></script>
    <script src="https://cdn.datatables.net/1.13.8/js/jquery.dataTables.min.js" defer></script>
    <script src="https://cdn.datatables.net/1.13.8/js/dataTables.bootstrap5.min.js" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11.14.5/dist/sweetalert2.all.min.js" defer></script>
    <script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}" defer></script>
    @stack('styles')
</head>
<body>
<div class="overlay" id="overlay"></div>

<div class="app-shell">
    <aside class="sidebar" id="sidebar">
        <div class="brand">
            <svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M2 20 L11 9 L17 16 L23 7 L30 20" stroke="#E9A200" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 25 H30" stroke="#E9A200" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <div>
                <div class="brand-name">Simpul</div>
                <div class="brand-sub">Diskominfo Kabupaten<br>Contoh</div>
            </div>
        </div>

        <nav class="side-nav">
            <a href="{{ route('dashboard') }}" class="{{ request()->routeIs('dashboard') ? 'active' : '' }}">Beranda</a>
            @auth
                <a href="{{ route('permintaan.index') }}" class="{{ request()->routeIs('permintaan.*') ? 'active' : '' }}">Permintaan</a>
                @if (auth()->user()->isAdmin())
                    <a href="{{ route('master.pd.index') }}" class="{{ request()->routeIs('master.pd.*') ? 'active' : '' }}">Perangkat Daerah</a>
                    <a href="{{ route('master.user.index') }}" class="{{ request()->routeIs('master.user.*') ? 'active' : '' }}">Pengguna</a>
                @endif
            @endauth
        </nav>

        @auth
            <div class="side-footer">
                <strong>{{ auth()->user()->name }}</strong>
                {{ auth()->user()->username }}
                <form method="POST" action="{{ route('logout') }}" class="d-inline">
                    @csrf
                    <button type="submit" class="btn btn-link p-0">Keluar</button>
                </form>
            </div>
        @endauth
    </aside>

    <main class="main">
        <div class="topbar">
            <button class="menu-button" id="menuButton" type="button" aria-label="Buka menu">☰</button>
            <div class="page-date">{{ now()->translatedFormat('l, d F Y') }}</div>
        </div>

        @include('partials.alerts')
        @yield('content')
    </main>
</div>

@stack('scripts')
</body>
</html>
