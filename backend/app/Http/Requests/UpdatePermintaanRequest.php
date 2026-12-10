<?php

namespace App\Http\Requests;

use App\Models\Permintaan;
use App\Services\PermintaanService;
use App\Support\Konstanta;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePermintaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $permintaan = $this->route('permintaan');

        return $permintaan instanceof Permintaan
            && $this->user()?->can('update', $permintaan) === true;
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
        return (new StorePermintaanRequest())->messages();
    }

    public function attributes(): array
    {
        return (new StorePermintaanRequest())->attributes();
    }
}
