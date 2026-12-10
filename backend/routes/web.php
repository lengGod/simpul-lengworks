<?php

use App\Http\Controllers\Web\AuthController;
use App\Http\Controllers\Web\DashboardController;
use App\Http\Controllers\Web\PermintaanController;
use App\Http\Controllers\Web\PerangkatDaerahController;
use App\Http\Controllers\Web\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('login'));

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('login.post');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::prefix('permintaan')->name('permintaan.')->group(function () {
        Route::get('/data', [PermintaanController::class, 'data'])->name('data');
        Route::get('/lampiran/{lampiran}', [PermintaanController::class, 'unduhLampiran'])->name('lampiran');
        Route::get('/lampiran/{lampiran}/pratinjau', [PermintaanController::class, 'pratinjauLampiran'])->name('lampiran.pratinjau');
        Route::get('/create', [PermintaanController::class, 'create'])
            ->middleware('role:operator')->name('create');
        Route::post('/', [PermintaanController::class, 'store'])
            ->middleware('role:operator')->name('store');
        Route::get('/', [PermintaanController::class, 'index'])->name('index');
        Route::get('/{permintaan}', [PermintaanController::class, 'show'])->name('show');
        Route::get('/{permintaan}/edit', [PermintaanController::class, 'edit'])
            ->middleware('role:operator')->name('edit');
        Route::put('/{permintaan}', [PermintaanController::class, 'update'])
            ->middleware('role:operator')->name('update');
        Route::delete('/{permintaan}', [PermintaanController::class, 'destroy'])
            ->middleware('role:operator')->name('destroy');
        Route::post('/{permintaan}/status', [PermintaanController::class, 'ubahStatus'])
            ->middleware('role:admin,developer')->name('status');
        Route::post('/{permintaan}/status-ajax', [PermintaanController::class, 'statusAjax'])
            ->middleware('role:admin,developer')->name('status.ajax');
    });

    Route::prefix('master')->name('master.')->middleware('role:admin')->group(function () {
        Route::resource('pd', PerangkatDaerahController::class)->except(['show']);
        Route::resource('user', UserController::class)->except(['show']);
    });
});
