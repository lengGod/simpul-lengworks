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

        // Zona waktu WIB sesuai Bagian 5.3 dokumen tugas.
        date_default_timezone_set('Asia/Jakarta');
    }
}
