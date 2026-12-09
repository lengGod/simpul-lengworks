@php
    $editing = isset($permintaan) && $permintaan->exists;
    $action = $editing ? route('permintaan.update', $permintaan) : route('permintaan.store');
@endphp

{{-- data-turbo="false": form unggah lampiran dikirim biasa agar unggahan berkas stabil. --}}
<form method="POST" action="{{ $action }}" enctype="multipart/form-data" novalidate data-turbo="false">
    @csrf
    @if ($editing) @method('PUT') @endif

    <div class="field">
        <label for="judul">Judul permintaan *</label>
        <input type="text" id="judul" name="judul" value="{{ old('judul', $permintaan->judul ?? '') }}"
               maxlength="150" required autofocus>
        @error('judul')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="row g-3">
        <div class="col-12 col-md-6">
            <div class="field">
                <label for="jenis">Jenis *</label>
                <select id="jenis" name="jenis" class="select-cerdas" data-placeholder="Pilih jenis" required>
                    <option value="">Pilih jenis</option>
                    @foreach (App\Support\Konstanta::JENIS as $jenis)
                        <option value="{{ $jenis }}" {{ old('jenis', $permintaan->jenis ?? '') === $jenis ? 'selected' : '' }}>
                            {{ App\Support\Konstanta::label('jenis', $jenis) }}
                        </option>
                    @endforeach
                </select>
                @error('jenis')<div class="field-error">{{ $message }}</div>@enderror
            </div>
        </div>
        <div class="col-12 col-md-6">
            <div class="field">
                <label for="target_tanggal">Target waktu *</label>
                <input type="date" id="target_tanggal" name="target_tanggal"
                       value="{{ old('target_tanggal', isset($permintaan->target_tanggal) ? $permintaan->target_tanggal->format('Y-m-d') : '') }}"
                       min="{{ now()->format('Y-m-d') }}" required>
                @error('target_tanggal')<div class="field-error">{{ $message }}</div>@enderror
            </div>
        </div>
    </div>

    <div class="field">
        <label for="deskripsi">Deskripsi kebutuhan *</label>
        <textarea id="deskripsi" name="deskripsi" rows="5" minlength="10" maxlength="5000"
                  placeholder="Jelaskan pengguna dan hasil yang diharapkan...">{{ old('deskripsi', $permintaan->deskripsi ?? '') }}</textarea>
        <div class="hint">Minimal 10 karakter.</div>
        @error('deskripsi')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="field">
        <label for="lampiran">Lampiran pendukung (opsional)</label>
        <input type="file" id="lampiran" name="lampiran" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png">
        <div class="hint">PDF, JPG, atau PNG · maksimal 2 MB.</div>
        @error('lampiran')<div class="field-error">{{ $message }}</div>@enderror
    </div>

    <div class="d-flex flex-wrap gap-2 mt-4">
        <button type="submit" class="btn-gold"><i class="bi {{ $editing ? 'bi-save' : 'bi-send' }}" aria-hidden="true"></i>{{ $editing ? 'Simpan perubahan' : 'Ajukan permintaan' }}</button>
        <a href="{{ $editing ? route('permintaan.show', $permintaan) : route('permintaan.index') }}" class="btn-outline-dark"><i class="bi bi-x-lg" aria-hidden="true"></i>Batal</a>
    </div>
</form>
