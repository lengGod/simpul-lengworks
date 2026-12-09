<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Data master perangkat daerah (Bagian 3.5)
        Schema::create('perangkat_daerah', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('kode', 30)->unique();
            $table->string('jenis', 20); // dinas / badan / kecamatan
            $table->timestamps();
            $table->index('jenis');
        });

        // Perluasan tabel users bawaan Laravel
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->unique()->after('name');
            $table->string('peran', 20)->default('operator')->after('password');
            $table->foreignId('perangkat_daerah_id')->nullable()
                ->after('peran')
                ->constrained('perangkat_daerah')
                ->nullOnDelete();
            $table->index(['peran', 'perangkat_daerah_id']);
        });

        // Permintaan pengembangan aplikasi
        Schema::create('permintaan', function (Blueprint $table) {
            $table->id();
            $table->string('nomor', 30)->unique();
            $table->string('judul');
            $table->string('jenis', 30);
            $table->text('deskripsi');
            $table->date('target_tanggal');
            $table->string('prioritas', 20)->nullable();
            $table->string('status', 20)->default('diajukan');
            $table->foreignId('perangkat_daerah_id')->constrained('perangkat_daerah');
            $table->foreignId('pemohon_id')->constrained('users');
            $table->foreignId('developer_id')->nullable()->constrained('users');
            $table->text('alasan_penolakan')->nullable();
            $table->text('catatan_progres')->nullable();
            $table->text('catatan_penyelesaian')->nullable();
            $table->timestamps();

            // Indeks pada kolom relasi dan kolom yang sering dicari/filter
            $table->index('status');
            $table->index('prioritas');
            $table->index('target_tanggal');
            $table->index(['perangkat_daerah_id', 'status']);
            $table->index(['developer_id', 'status']);
            $table->index(['pemohon_id', 'status']);
        });

        // Riwayat setiap perubahan status (siapa, kapan, dari ke status apa, catatan)
        Schema::create('riwayat_status', function (Blueprint $table) {
            $table->id();
            $table->foreignId('permintaan_id')->constrained('permintaan')->cascadeOnDelete();
            $table->string('status_dari', 20)->nullable();
            $table->string('status_ke', 20);
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->text('catatan')->nullable();
            $table->timestamp('waktu');
            $table->index(['permintaan_id', 'waktu']);
        });

        // Lampiran opsional: PDF/JPG/PNG, maksimal 2 MB
        Schema::create('lampiran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('permintaan_id')->constrained('permintaan')->cascadeOnDelete();
            $table->string('nama_file');
            $table->string('path');
            $table->unsignedInteger('ukuran');
            $table->string('tipe', 50);
            $table->timestamps();
            $table->index('permintaan_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lampiran');
        Schema::dropIfExists('riwayat_status');
        Schema::dropIfExists('permintaan');
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['peran', 'perangkat_daerah_id']);
            $table->dropConstrainedForeignId('perangkat_daerah_id');
            $table->dropColumn(['username', 'peran']);
        });
        Schema::dropIfExists('perangkat_daerah');
    }
};
