<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'Sistem Permintaan Aplikasi') · Diskominfo Lampung Utara</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.datatables.net/1.13.8/css/dataTables.bootstrap5.min.css" rel="stylesheet">
    <style>
        body { background: #f4f6f9; }
        .navbar-brand { font-weight: 600; }
        .card { border: 0; border-radius: .75rem; box-shadow: 0 1px 4px rgba(16,24,40,.07); }
        .stat-card .display-6 { font-weight: 700; }
        main { min-height: calc(100vh - 56px); }
        .table-responsive { border-radius: .5rem; }
        @media (max-width: 360px) {
            main { padding-left: .5rem !important; padding-right: .5rem !important; }
            .navbar-brand { font-size: .9rem; }
        }
    </style>
    @stack('styles')
</head>
<body>
<nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <div class="container-fluid px-3 px-md-4">
        <a class="navbar-brand" href="{{ route('dashboard') }}">Diskominfo · Permintaan Aplikasi</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMenu"
                aria-controls="navbarMenu" aria-expanded="false" aria-label="Buka menu">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarMenu">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                @auth
                    <li class="nav-item"><a class="nav-link" href="{{ route('dashboard') }}">Dashboard</a></li>
                    <li class="nav-item"><a class="nav-link" href="{{ route('permintaan.index') }}">Daftar Permintaan</a></li>
                    @if (auth()->user()->isOperator())
                        <li class="nav-item"><a class="nav-link" href="{{ route('permintaan.create') }}">Ajukan Permintaan</a></li>
                    @endif
                    @if (auth()->user()->isAdmin())
                        <li class="nav-item dropdown">
                            <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">Data Master</a>
                            <ul class="dropdown-menu">
                                <li><a class="dropdown-item" href="{{ route('master.pd.index') }}">Perangkat Daerah</a></li>
                                <li><a class="dropdown-item" href="{{ route('master.user.index') }}">Pengguna</a></li>
                            </ul>
                        </li>
                    @endif
                @endauth
            </ul>
            @auth
                <ul class="navbar-nav ms-auto align-items-lg-center">
                    <li class="nav-item me-lg-3">
                        <span class="navbar-text small">
                            {{ auth()->user()->name }}
                            <span class="badge text-bg-light">{{ App\Support\Konstanta::label('peran', auth()->user()->peran) }}</span>
                        </span>
                    </li>
                    <li class="nav-item">
                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <button type="submit" class="btn btn-sm btn-outline-light">Keluar</button>
                        </form>
                    </li>
                </ul>
            @endauth
        </div>
    </div>
</nav>

<main class="container-fluid py-4 px-3 px-md-4">
    @include('partials.alerts')
    @yield('content')
</main>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.datatables.net/1.13.8/js/jquery.dataTables.min.js"></script>
<script src="https://cdn.datatables.net/1.13.8/js/dataTables.bootstrap5.min.js"></script>
@stack('scripts')
</body>
</html>
