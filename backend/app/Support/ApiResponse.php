<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;

final class ApiResponse
{
    /**
     * Respons sukses seragam: success, message, data, meta (Bagian 4.2).
     */
    public static function success(
        mixed $data = null,
        string $message = 'Berhasil',
        ?array $meta = null,
        int $status = 200
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'meta' => $meta ?? (object) [],
        ], $status);
    }

    /**
     * Respons galat seragam dengan HTTP code yang tepat (Bagian 4.2).
     */
    public static function error(
        string $message,
        int $status = 500,
        ?array $errors = null,
        mixed $data = null
    ): JsonResponse {
        $body = [
            'success' => false,
            'message' => $message,
            'data' => $data,
            'meta' => (object) [],
        ];

        if ($errors !== null) {
            $body['errors'] = $errors;
        }

        return response()->json($body, $status);
    }
}
