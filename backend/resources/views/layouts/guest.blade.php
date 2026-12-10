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
        /* Latar login web disamakan mobile: hijau tua dengan lingkaran
           lembut, brand tengah penuh, kartu form krem di bawahnya. */
        body {
            background-color: var(--ink);
            background-image:
                radial-gradient(620px circle at 88% -5%, rgba(233,162,0,.16), transparent 60%),
                radial-gradient(480px circle at -15% 45%, rgba(255,255,255,.07), transparent 60%),
                radial-gradient(540px circle at 112% 108%, rgba(233,162,0,.10), transparent 60%);
            min-height: 100vh;
        }
        .guest-wrap {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 32px 16px;
        }
        .guest-box { width: 100%; max-width: 420px; }
        .guest-brand {
            display: flex; flex-direction: column; align-items: center;
            text-align: center; margin-bottom: 26px;
        }
        .lambang-login {
            width: 84px; height: 84px; border-radius: 22px;
            background: rgba(255,255,255,.07);
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 10px 24px rgba(0,0,0,.28);
            margin-bottom: 14px;
        }
        .lambang-login .brand-mark { width: 52px; height: 52px; }
        .guest-brand .brand-name { color: #fff; font-size: 38px; line-height: 1; }
        .guest-brand .brand-sub { color: #b9c8c2; font-size: 13px; margin-top: 6px; }
        .sambutan-login { color: #fff; font-size: 18px; font-weight: 800; margin-top: 22px; }
        .pengenalan-login { color: #cfe0d8; font-size: 13px; line-height: 20px; margin: 8px auto 0; max-width: 380px; }
        .guest-box .card-soft { background: var(--cream); border-radius: 16px; padding: 22px; }
        .guest-box .card-title { font-size: 26px; margin-bottom: 2px; }
        .guest-box .field label { text-transform: none; font-size: 12px; }
        .btn-mata-login {
            position: absolute; right: .45rem; top: 50%; transform: translateY(-50%);
            background: none; border: 0; color: var(--ink); padding: 6px; cursor: pointer; font-size: 1rem;
        }
    </style>
    @stack('styles')
</head>
<body>
<div class="guest-wrap">
    <div class="guest-box">
        <div class="guest-brand">
            <span class="lambang-login" aria-hidden="true">
                <svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                    <path d="M2 20 L11 9 L17 16 L23 7 L30 20" stroke="#E9A200" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M2 25 H30" stroke="#E9A200" stroke-width="2" stroke-linecap="round"/>
                </svg>
            </span>
            <div class="brand-name">Simpul</div>
            <div class="brand-sub">Diskominfo</div>
            <div class="sambutan-login">Selamat datang</div>
            <p class="pengenalan-login">Simpul membantu perangkat daerah mengajukan permintaan pembuatan dan perbaikan aplikasi, lalu memantau status pengerjaannya sampai selesai — semua dari satu aplikasi.</p>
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
