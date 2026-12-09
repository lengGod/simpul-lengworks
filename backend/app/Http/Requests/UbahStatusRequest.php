<?php

namespace App\Http\Requests;

use App\Support\Konstanta;
use Illuminate\Foundation\Http\FormRequest;

class UbahStatusRequest extends FormRequest
{
    /**
     * Otorisasi objek tetap ditegakkan di PermintaanService::validasi(),
     * supaya perpindahan yang tidak diizinkan menghasilkan pesan galat
     * yang jelas (422), bukan sekadar halaman 403 generik.
     */
    public function authorize(): bool
    {
        return $this->user() !== null && is_string($this->input('status'));
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'in:'.implode(',', Konstanta::STATUS)],
            'alasan_penolakan' => ['required_if:status,ditolak', 'nullable', 'string', 'min:5', 'max:1000'],
            'prioritas' => ['required_if:status,disetujui', 'nullable', 'in:'.implode(',', Konstanta::PRIORITAS)],
            'developer_id' => ['required_if:status,disetujui', 'nullable', 'exists:users,id'],
            'catatan_progres' => ['nullable', 'string', 'max:1000'],
            'catatan_penyelesaian' => ['required_if:status,selesai', 'nullable', 'string', 'min:5', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'required_if' => ':attribute wajib diisi untuk perubahan status ini.',
            'in' => ':attribute tidak valid.',
            'exists' => ':attribute tidak ditemukan.',
            'min' => ':attribute terlalu pendek.',
            'max' => ':attribute terlalu panjang.',
        ];
    }

    public function attributes(): array
    {
        return [
            'status' => 'Status',
            'alasan_penolakan' => 'Alasan penolakan',
            'prioritas' => 'Prioritas',
            'developer_id' => 'Developer',
            'catatan_progres' => 'Catatan progres',
            'catatan_penyelesaian' => 'Catatan penyelesaian',
        ];
    }
}
