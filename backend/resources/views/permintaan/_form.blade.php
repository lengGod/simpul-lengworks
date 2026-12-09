@php
    $editing = isset($permintaan) && $permintaan->exists;
    $action = $editing ? route('permintaan.update', $permintaan) : route('permintaan.store');
@endphp

<form method="POST" action="{{ $action }}" enctype="multipart/form-data" novalidate>
    @csrf
    @if ($editing)
        @method('PUT')
    @endif

    <div class="mb-3">
        <label for="judul" class="form-label">Judul Permintaan <span class="text-danger">*</span></label>
        <input type="text" class="form-control @error('judul') is-invalid @enderror" id="judul" name="judul"
               value="{{ old('judul', $permintaan->judul ?? '') }}" maxlength="150" required>
        @error('judul')<div class="invalid-feedback">{{ $message }}</div>@enderror
    </div>

    <div class="row g-3">
        <div class="col-12 col-md-6">
            <label for="jenis" class="form-label">Jenis <span class="text-danger">*</span></label>
            <select class="form-select @error('jenis') is-invalid @enderror" id="jenis" name="jenis" required>
                <option value="">Pilih jenis</option>
                @foreach (App\Support\Konstanta::JENIS as $jenis)
                    <option value="{{ $jenis }}"
                        {{ old('jenis', $permintaan->jenis ?? '') === $jenis ? 'selected' : '' }}>
                        {{ App\Support\Konstanta::label('jenis', $jenis) }}
                    </option>
                @endforeach
            </select>
            @error('jenis')<div class="invalid-feedback">{{ $message }}</div>@enderror
        </div>
        <div class="col-12 col-md-6">
            <label for="target_tanggal" class="form-label">Target Waktu <span class="text-danger">*</span></label>
            <input type="date" class="form-control @error('target_tanggal') is-invalid @enderror"
                   id="target_tanggal" name="target_tanggal"
                   value="{{ old('target_tanggal', isset($permintaan->target_tanggal) ? $permintaan->target_tanggal->format('Y-m-d') : '') }}"
                   min="{{ now()->format('Y-m-d') }}" required>
            @error('target_tanggal')<div class="invalid-feedback">{{ $message }}</div>@enderror
        </div>
    </div>

    <div class="mb-3 mt-3">
        <label for="deskripsi" class="form-label">Deskripsi Kebutuhan <span class="text-danger">*</span></label>
        <textarea class="form-control @error('deskripsi') is-invalid @enderror" id="deskripsi" name="deskripsi"
                  rows="5" minlength="10" maxlength="5000" required>{{ old('deskripsi', $permintaan->deskripsi ?? '') }}</textarea>
        <div class="form-text">Jelaskan kebutuhan, pengguna, dan hasil yang diharapkan (minimal 10 karakter).</div>
        @error('deskripsi')<div class="invalid-feedback">{{ $message }}</div>@enderror
    </div>

    <div class="mb-4">
        <label for="lampiran" class="form-label">Lampiran Pendukung (opsional)</label>
        <input type="file" class="form-control @error('lampiran') is-invalid @enderror" id="lampiran"
               name="lampiran" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png">
        <div class="form-text">Format PDF, JPG, atau PNG, maksimal 2 MB.</div>
        @error('lampiran')<div class="invalid-feedback">{{ $message }}</div>@enderror
    </div>

    <div class="d-flex flex-wrap gap-2">
        <button type="submit" class="btn btn-primary">{{ $editing ? 'Simpan Perubahan' : 'Ajukan Permintaan' }}</button>
        <a href="{{ $editing ? route('permintaan.show', $permintaan) : route('permintaan.index') }}"
           class="btn btn-outline-secondary">Batal</a>
    </div>
</form>
