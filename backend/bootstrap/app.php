<?php

use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\SecurityHeaders;
use App\Support\ApiResponse;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Routing\Exceptions\InvalidSignatureException;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias(['role' => EnsureRole::class]);
        $middleware->appendToGroup('web', SecurityHeaders::class);
        $middleware->appendToGroup('api', SecurityHeaders::class);
        $middleware->validateCsrfTokens(except: ['api/*']);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $api = fn (Request $r) => $r->is('api/*');

        $exceptions->render(function (InvalidSignatureException $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Tautan berkas tidak valid atau sudah kedaluwarsa.', 403);
            }
        });

        $exceptions->render(function (AuthenticationException $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Token tidak ada, salah atau kedaluwarsa.', 401);
            }
        });

        $exceptions->render(function (AuthorizationException $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Anda tidak berhak mengakses sumber daya ini.', 403);
            }
        });

        $exceptions->render(function (ModelNotFoundException $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Data tidak ditemukan.', 404);
            }
        });

        $exceptions->render(function (ValidationException $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Validasi input gagal.', 422, $e->errors());
            }
        });

        $exceptions->render(function (HttpException $e, Request $request) use ($api) {
            if (! $api($request)) {
                return;
            }

            $pesan = match ($e->getStatusCode()) {
                403 => 'Anda tidak berhak mengakses sumber daya ini.',
                404 => 'Endpoint tidak ditemukan.',
                405 => 'Metode HTTP tidak diizinkan.',
                default => 'Permintaan tidak dapat diproses.',
            };

            return ApiResponse::error($pesan, $e->getStatusCode());
        });

        // Semua galat tak terduga di API: 500 generik tanpa stack trace.
        $exceptions->render(function (Throwable $e, Request $request) use ($api) {
            if ($api($request)) {
                return ApiResponse::error('Terjadi galat pada server.', 500);
            }
        });
    })->create();
