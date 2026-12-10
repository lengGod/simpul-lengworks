<?php

namespace App\Http\Requests;

use App\Services\PermintaanService;
use App\Support\Konstanta;
use Illuminate\Foundation\Http\FormRequest;

class StorePermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isOperator() ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('target_tanggal')) {
            $this->merge([
                'target_tanggal' => PermintaanService::normalisasiTanggalInput($this->input('target_tanggal')),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'judul' => ['required', 'string', 'max:150'],
            'jenis' => ['required', 'in:'.implode(',', Konstanta::JENIS)],
            'deskripsi' => ['required', 'string', 'min:10', 'max:5000'],
            'target_tanggal' => ['required', 'date', 'after_or_equal:today'],
            'lampiran' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'max' => ':attribute terlalu besar.',
            'min' => ':attribute terlalu pendek.',
            'in' => ':attribute tidak valid.',
            'date' => ':attribute bukan tanggal yang valid.',
            'after_or_equal' => ':attribute tidak boleh sebelum hari ini.',
            'mimes' => 'Lampiran harus berupa PDF, JPG, atau PNG.',
            'file' => 'Lampiran harus berupa berkas.',
        ];
    }

    public function attributes(): array
    {
        return [
            'judul' => 'Judul',
            'jenis' => 'Jenis',
            'deskripsi' => 'Deskripsi',
            'target_tanggal' => 'Target waktu',
            'lampiran' => 'Lampiran',
        ];
    }
}
