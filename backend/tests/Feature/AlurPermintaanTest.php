<?php

namespace Tests\Feature;

use App\Models\Permintaan;
use App\Models\User;
use App\Services\PermintaanService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

/**
 * Uji ringkas untuk aturan yang paling sering ditanyakan penguji:
 * data uji, Login API, hak akses operator, dan perpindahan status.
 */
class AlurPermintaanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_seeder_membuat_data_uji_yang_diminta(): void
    {
        $this->assertDatabaseCount('perangkat_daerah', 5);
        $this->assertDatabaseCount('users', 5);
        $this->assertDatabaseCount('permintaan', 15);

        $this->assertTrue(User::where('username', 'admin')->first()->isAdmin());
        $this->assertTrue(User::where('username', 'dev1')->first()->isDeveloper());
    }

    public function test_login_api_berhasil_dan_gagal(): void
    {
        $this->postJson('/api/login', [
            'username' => 'admin',
            'password' => 'Admin#2026',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['user', 'token']]);

        $this->postJson('/api/login', [
            'username' => 'admin',
            'password' => 'salah',
        ])->assertUnauthorized()->assertJsonPath('success', false);
    }

    public function test_operator_tidak_dapat_melihat_permintaan_perangkat_daerah_lain(): void
    {
        $operator = User::where('username', 'operator.kecamatan')->first();
        $token = $operator->createToken('test')->plainTextToken;

        $permintaanDinas = Permintaan::where('perangkat_daerah_id', 2)->firstOrFail();

        $this->withToken($token)
            ->getJson('/api/permintaan/'.$permintaanDinas->id)
            ->assertForbidden()
            ->assertJsonPath('success', false);
    }

    public function test_perpindahan_valid_mencatat_riwayat(): void
    {
        $admin = User::where('username', 'admin')->first();
        $permintaan = Permintaan::where('status', 'diajukan')->firstOrFail();
        $jumlahAwal = $permintaan->riwayat()->count();

        $permintaan = app(PermintaanService::class)
            ->ubahStatus($permintaan, 'diverifikasi', $admin);

        $this->assertSame('diverifikasi', $permintaan->status);
        $this->assertSame($jumlahAwal + 1, $permintaan->riwayat()->count());
        $terakhir = $permintaan->riwayat()->reorder()->latest('waktu')->first();
        $this->assertSame('diajukan', $terakhir->status_dari);
    }

    public function test_perpindahan_di_luar_aturan_ditolak(): void
    {
        $admin = User::where('username', 'admin')->first();
        $permintaan = Permintaan::where('status', 'diverifikasi')->firstOrFail();

        $this->expectException(ValidationException::class);

        app(PermintaanService::class)->ubahStatus($permintaan, 'selesai', $admin);
    }

    public function test_penolakan_wajib_memiliki_alasan(): void
    {
        $admin = User::where('username', 'admin')->first();
        $permintaan = Permintaan::where('status', 'diajukan')->firstOrFail();

        $this->expectException(ValidationException::class);

        app(PermintaanService::class)->ubahStatus($permintaan, 'ditolak', $admin, []);
    }

    public function test_api_dapat_membuat_permintaan_dengan_lampiran(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');

        $operator = User::where('username', 'operator.dinas')->firstOrFail();
        $token = $operator->createToken('test')->plainTextToken;

        $this->withToken($token)->post('/api/permintaan', [
            'judul' => 'Permintaan API dengan lampiran',
            'jenis' => 'aplikasi_baru',
            'deskripsi' => 'Deskripsi uji lampiran melalui API mobile.',
            'target_tanggal' => now()->addMonth()->toDateString(),
            'lampiran' => \Illuminate\Http\UploadedFile::fake()->create('bukti.pdf', 100, 'application/pdf'),
        ])->assertCreated()
            ->assertJsonPath('data.judul', 'Permintaan API dengan lampiran')
            ->assertJsonPath('data.lampiran.0.nama_file', 'bukti.pdf');
    }

    public function test_admin_dapat_melihat_daftar_developer(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();

        $this->withToken($admin->createToken('test')->plainTextToken)
            ->getJson('/api/developers')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_operator_ditolak_mengakses_daftar_developer(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();

        $this->withToken($operator->createToken('test')->plainTextToken)
            ->getJson('/api/developers')
            ->assertForbidden();
    }

    public function test_operator_dapat_mengoreksi_dan_menghapus_miliknya_saat_diajukan(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();
        $miliknya = Permintaan::where('pemohon_id', $operator->id)
            ->where('status', 'diajukan')
            ->firstOrFail();
        $token = $operator->createToken('test')->plainTextToken;

        $this->withToken($token)->putJson('/api/permintaan/'.$miliknya->id, [
            'judul' => 'Judul hasil koreksi',
            'jenis' => 'perbaikan_bug',
            'deskripsi' => 'Deskripsi hasil koreksi melalui API mobile.',
            'target_tanggal' => now()->addMonths(2)->toDateString(),
        ])->assertOk()
            ->assertJsonPath('data.judul', 'Judul hasil koreksi');

        $this->withToken($token)
            ->deleteJson('/api/permintaan/'.$miliknya->id)
            ->assertOk();

        $this->assertDatabaseMissing('permintaan', ['id' => $miliknya->id]);
    }

    public function test_operator_tidak_dapat_mengubah_permintaan_orang_lain(): void
    {
        $operatorKecamatan = User::where('username', 'operator.kecamatan')->firstOrFail();
        $milikDinas = Permintaan::where('pemohon_id', User::where('username', 'operator.dinas')->firstOrFail()->id)
            ->where('status', 'diajukan')
            ->firstOrFail();

        $this->withToken($operatorKecamatan->createToken('test')->plainTextToken)
            ->putJson('/api/permintaan/'.$milikDinas->id, [
                'judul' => 'Judul coba ubah orang lain',
                'jenis' => 'aplikasi_baru',
                'deskripsi' => 'Deskripsi uji penolakan akses koreksi.',
                'target_tanggal' => now()->addMonth()->toDateString(),
            ])
            ->assertForbidden();
    }

    public function test_operator_dapat_menghapus_lampiran_lama_saat_mengganti_berkas(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();
        $token = $operator->createToken('test')->plainTextToken;

        $buat = $this->withToken($token)->post('/api/permintaan', [
            'judul' => 'Permintaan untuk ganti lampiran',
            'jenis' => 'perbaikan_bug',
            'deskripsi' => 'Deskripsi uji penggantian berkas lampiran.',
            'target_tanggal' => now()->addMonth()->toDateString(),
            'lampiran' => \Illuminate\Http\UploadedFile::fake()->create('lama.pdf', 100, 'application/pdf'),
        ])->assertCreated();

        $idBaru = $buat->json('data.id');
        $idLampiranLama = $buat->json('data.lampiran.0.id');
        $this->assertNotEmpty($idLampiranLama);

        // Ubah dengan menghapus lampiran lama (format string koma ala multipart).
        $this->withToken($token)->putJson('/api/permintaan/'.$idBaru, [
            'judul' => 'Permintaan untuk ganti lampiran',
            'jenis' => 'perbaikan_bug',
            'deskripsi' => 'Deskripsi uji penggantian berkas lampiran.',
            'target_tanggal' => now()->addMonth()->toDateString(),
            'hapus_lampiran_ids' => (string) $idLampiranLama,
        ])->assertOk()
            ->assertJsonCount(0, 'data.lampiran');

        $this->assertDatabaseMissing('lampiran', ['id' => $idLampiranLama]);
    }

    public function test_pratinjau_lampiran_hanya_untuk_yang_berhak(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();
        $tokenDinas = $operator->createToken('test')->plainTextToken;

        $buat = $this->withToken($tokenDinas)->post('/api/permintaan', [
            'judul' => 'Permintaan untuk pratinjau lampiran',
            'jenis' => 'perbaikan_bug',
            'deskripsi' => 'Deskripsi uji pratinjau lampiran inline.',
            'target_tanggal' => now()->addMonth()->toDateString(),
            'lampiran' => \Illuminate\Http\UploadedFile::fake()->create('pratinjau.pdf', 100, 'application/pdf'),
        ])->assertCreated();

        $idLampiran = $buat->json('data.lampiran.0.id');

        // Route pratinjau adalah route web (sesi), bukan API token.
        $this->actingAs($operator)
            ->get('/permintaan/lampiran/'.$idLampiran.'/pratinjau')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf');

        $operatorLain = User::where('username', 'operator.kecamatan')->firstOrFail();

        $this->actingAs($operatorLain)
            ->get('/permintaan/lampiran/'.$idLampiran.'/pratinjau')
            ->assertForbidden();
    }

    public function test_api_menerima_target_tanggal_format_indonesia(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();

        $this->withToken($operator->createToken('test')->plainTextToken)
            ->postJson('/api/permintaan', [
                'judul' => 'Permintaan format tanggal Indonesia',
                'jenis' => 'aplikasi_baru',
                'deskripsi' => 'Deskripsi uji format tanggal DD-MM-YYYY.',
                'target_tanggal' => '15-02-2027',
            ])->assertCreated()
            ->assertJsonPath('data.target_tanggal', '2027-02-15');
    }

    public function test_url_lampiran_api_bertanda_tangan_dan_kedaluwarsa_ditolak(): void
    {
        $operator = User::where('username', 'operator.dinas')->firstOrFail();
        $token = $operator->createToken('test')->plainTextToken;

        $buat = $this->withToken($token)->post('/api/permintaan', [
            'judul' => 'Permintaan untuk URL lampiran',
            'jenis' => 'perbaikan_bug',
            'deskripsi' => 'Deskripsi uji URL lampiran bertanda tangan.',
            'target_tanggal' => now()->addMonth()->toDateString(),
            'lampiran' => \Illuminate\Http\UploadedFile::fake()->create('bertanda.pdf', 100, 'application/pdf'),
        ])->assertCreated();

        $url = $buat->json('data.lampiran.0.url');
        $this->assertStringContainsString('signature=', $url);

        // Tanpa token pun boleh karena tanda tangan adalah otorisasinya.
        $this->get($url)->assertOk();

        // Tanda tangan yang diubah harus ditolak.
        $this->get($url.'u')->assertForbidden();
    }

    public function test_login_api_dibatasi_429_setelah_gagal_beruntun(): void
    {
        $responsTerakhir = null;

        for ($i = 0; $i < 6; $i++) {
            $responsTerakhir = $this->postJson('/api/login', [
                'username' => 'admin',
                'password' => 'salah-terus',
            ]);
        }

        $responsTerakhir->assertTooManyRequests();
    }

    public function test_header_keamanan_terpasang(): void
    {
        $this->get('/login')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
}
