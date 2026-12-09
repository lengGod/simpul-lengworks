<?php

namespace App\Providers;

use App\Models\Permintaan;
use App\Policies\PermintaanPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Permintaan::class, PermintaanPolicy::class);

        // Bahasa dan zona waktu sesuai Bagian 5.3 dokumen tugas.
        \Illuminate\Support\Facades\App::setLocale('id');
        date_default_timezone_set('Asia/Jakarta');
    }
}
