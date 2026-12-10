<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PermintaanController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Endpoint wajib Bagian 4.1 dokumen tugas.
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Berkas lampiran untuk mobile: hanya lewat URL bertanda tangan
// kedaluwarsa yang dibuatkan respons detail (setelah policy berlalu).
Route::get('/lampiran/{lampiran}', [PermintaanController::class, 'berkas'])
    ->middleware('signed')
    ->name('lampiran.berkas');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/developers', [UserController::class, 'index']);

    Route::get('/permintaan', [PermintaanController::class, 'index']);
    Route::get('/permintaan/{id}', [PermintaanController::class, 'show'])->whereNumber('id');

    // Endpoint tambahan (nilai tambah)
    Route::post('/permintaan', [PermintaanController::class, 'store']);
    Route::put('/permintaan/{id}', [PermintaanController::class, 'update'])->whereNumber('id');
    Route::delete('/permintaan/{id}', [PermintaanController::class, 'destroy'])->whereNumber('id');
    Route::post('/permintaan/{id}/status', [PermintaanController::class, 'ubahStatus'])->whereNumber('id');
});
