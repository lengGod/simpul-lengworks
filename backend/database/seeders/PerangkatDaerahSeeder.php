<?php

namespace Database\Seeders;

use App\Models\PerangkatDaerah;
use Illuminate\Database\Seeder;

class PerangkatDaerahSeeder extends Seeder
{
    public function run(): void
    {
        $data = [
            ['nama' => 'Diskominfo', 'kode' => 'DISKOMINFO', 'jenis' => 'dinas'],
            ['nama' => 'Dinas Contoh A', 'kode' => 'DINAS-A', 'jenis' => 'dinas'],
            ['nama' => 'Kecamatan Contoh B', 'kode' => 'KEC-B', 'jenis' => 'kecamatan'],
            ['nama' => 'Badan Contoh C', 'kode' => 'BADAN-C', 'jenis' => 'badan'],
            ['nama' => 'Dinas Contoh D', 'kode' => 'DINAS-D', 'jenis' => 'dinas'],
        ];

        foreach ($data as $item) {
            PerangkatDaerah::firstOrCreate(['kode' => $item['kode']], $item);
        }
    }
}
