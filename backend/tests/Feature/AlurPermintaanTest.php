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
}
