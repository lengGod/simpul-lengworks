<?php

namespace Database\Seeders;

use App\Models\PerangkatDaerah;
use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $diskominfo = PerangkatDaerah::where('kode', 'DISKOMINFO')->firstOrFail();
        $dinasA = PerangkatDaerah::where('kode', 'DINAS-A')->firstOrFail();
        $kecB = PerangkatDaerah::where('kode', 'KEC-B')->firstOrFail();

        // Kredensial uji wajib sesuai Bagian 5.2 dokumen tugas.
        $data = [
            [
                'username' => 'admin',
                'name' => 'Admin Diskominfo',
                'email' => 'admin@lampungutara.test',
                'password' => 'Admin#2026',
                'peran' => 'admin',
                'perangkat_daerah_id' => $diskominfo->id,
            ],
            [
                'username' => 'dev1',
                'name' => 'Developer Satu',
                'email' => 'dev1@lampungutara.test',
                'password' => 'Dev#2026',
                'peran' => 'developer',
                'perangkat_daerah_id' => $diskominfo->id,
            ],
            [
                'username' => 'dev2',
                'name' => 'Developer Dua',
                'email' => 'dev2@lampungutara.test',
                'password' => 'Dev#2026',
                'peran' => 'developer',
                'perangkat_daerah_id' => $diskominfo->id,
            ],
            [
                'username' => 'operator.dinas',
                'name' => 'Operator Dinas Contoh A',
                'email' => 'operator.dinas@lampungutara.test',
                'password' => 'Operator#2026',
                'peran' => 'operator',
                'perangkat_daerah_id' => $dinasA->id,
            ],
            [
                'username' => 'operator.kecamatan',
                'name' => 'Operator Kecamatan Contoh B',
                'email' => 'operator.kecamatan@lampungutara.test',
                'password' => 'Operator#2026',
                'peran' => 'operator',
                'perangkat_daerah_id' => $kecB->id,
            ],
        ];

        foreach ($data as $item) {
            $password = $item['password'];
            unset($item['password']);

            User::firstOrCreate(
                ['username' => $item['username']],
                array_merge($item, ['password' => bcrypt($password)])
            );
        }
    }
}
