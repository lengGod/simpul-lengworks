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
    {{-- Preview dari cache dimatikan: hindari tabel mentah sempat terlihat
         sebelum DataTables selesai digambar pada navigasi Turbo. --}}
    <meta name="turbo-cache-control" content="no-preview">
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
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/tom-select@2.4.3/dist/css/tom-select.bootstrap5.min.css" rel="stylesheet">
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
    <script src="https://cdn.jsdelivr.net/npm/tom-select@2.4.3/dist/js/tom-select.complete.min.js" defer></script>
    <script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}" defer></script>
    @stack('styles')
</head>
<body>
<header class="topbar-app">
    <div class="topbar-inner">
        <a class="brand-top" href="{{ route('dashboard') }}">
            <svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M2 20 L11 9 L17 16 L23 7 L30 20" stroke="#E9A200" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 25 H30" stroke="#E9A200" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <div>
                <div class="brand-name">Simpul</div>
                <div class="brand-sub">Diskominfo Kabupaten Contoh</div>
            </div>
        </a>

        <nav class="topnav" aria-label="Navigasi utama">
            <a href="{{ route('dashboard') }}" class="{{ request()->routeIs('dashboard') ? 'active' : '' }}"><i class="bi bi-house-door" aria-hidden="true"></i>Beranda</a>
            @auth
                <a href="{{ route('permintaan.index') }}" class="{{ request()->routeIs('permintaan.*') ? 'active' : '' }}"><i class="bi bi-folder2-open" aria-hidden="true"></i>Permintaan</a>
                @if (auth()->user()->isAdmin())
                    <a href="{{ route('master.pd.index') }}" class="{{ request()->routeIs('master.pd.*') ? 'active' : '' }}"><i class="bi bi-buildings" aria-hidden="true"></i>Perangkat Daerah</a>
                    <a href="{{ route('master.user.index') }}" class="{{ request()->routeIs('master.user.*') ? 'active' : '' }}"><i class="bi bi-people" aria-hidden="true"></i>Pengguna</a>
                @endif
            @endauth
        </nav>

        @auth
            @php
                $labelPeran = App\Support\Konstanta::label('peran', auth()->user()->peran);
                $namaPd = auth()->user()->perangkatDaerah?->nama;
                $subProfil = $namaPd && ! str_contains($labelPeran, $namaPd)
                    ? $labelPeran.' · '.$namaPd
                    : $labelPeran;
                // Akun admin seed bernama sama dengan label perannya; hindari dobel.
                if ($subProfil === auth()->user()->name) {
                    $subProfil = auth()->user()->username.($namaPd ? ' · '.$namaPd : '');
                }
                $inisial = collect(explode(' ', auth()->user()->name))->filter()->take(2)
                    ->map(fn ($kata) => strtoupper(mb_substr($kata, 0, 1)))->implode('');
            @endphp
            <div class="profile-chip">
                <div class="profile-meta">
                    <div class="profile-name" title="{{ auth()->user()->name }}">{{ auth()->user()->name }}</div>
                    <div class="profile-sub" title="{{ $subProfil }}">{{ $subProfil }}</div>
                </div>
                <div class="avatar" aria-hidden="true">{{ $inisial }}</div>
                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <button type="submit" class="btn-outline-light"><i class="bi bi-box-arrow-right" aria-hidden="true"></i>Keluar</button>
                </form>
            </div>
        @endauth
    </div>
</header>

<main class="main">
    <div class="page-date">{{ now()->translatedFormat('l, d F Y') }}</div>

    @include('partials.alerts')
    @yield('content')
</main>

@stack('scripts')
</body>
</html>
