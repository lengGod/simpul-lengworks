<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#173A34">
    <link rel="icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{ asset('favicon-32x32.png') }}">
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('apple-touch-icon.png') }}">
    <title>@yield('title', 'Masuk') · Simpul</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/sweetalert2@11.14.5/dist/sweetalert2.min.css" rel="stylesheet">
    <link href="{{ asset('css/theme.css') }}?v={{ filemtime(public_path('css/theme.css')) }}" rel="stylesheet">

    {{-- Halaman login sengaja TANPA Turbo: form masuk memakai submit biasa,
         setelah login pengguna diarahkan penuh ke dashboard. --}}
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11.14.5/dist/sweetalert2.all.min.js" defer></script>
    <script src="{{ asset('js/app.js') }}?v={{ filemtime(public_path('js/app.js')) }}" defer></script>

    <style>
        body { background: var(--cream); min-height: 100vh; }
        .guest-wrap {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
        }
        .guest-box { width: 100%; max-width: 400px; }
        .guest-brand {
            display: flex; align-items: center; gap: 10px;
            justify-content: center; margin-bottom: 18px;
        }
        .guest-brand .brand-name { color: var(--ink); }
        .guest-brand .brand-sub { color: var(--muted); text-align: left; margin-top: 2px; }
    </style>
    @stack('styles')
</head>
<body>
<div class="guest-wrap">
    <div class="guest-box">
        <div class="guest-brand">
            <svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path d="M2 20 L11 9 L17 16 L23 7 L30 20" stroke="#E9A200" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 25 H30" stroke="#E9A200" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <div>
                <div class="brand-name">Simpul</div>
                <div class="brand-sub">Diskominfo Kabupaten Contoh</div>
            </div>
        </div>

        @include('partials.alerts')

        <div class="card-soft mb-0">
            @yield('content')
        </div>
    </div>
</div>

@stack('scripts')
</body>
</html>
