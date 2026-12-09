@php
    $judulAwal = old('_method') === 'PUT' ? 'Ubah perangkat daerah' : 'Tambah perangkat daerah';
    $autoBuka = $errors->any() || request('aksi') === 'tambah';
@endphp

<div class="modal fade modal-tema" id="modal-master" tabindex="-1" aria-hidden="true"
     data-autopen="{{ $autoBuka ? '1' : '0' }}">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <div class="d-flex align-items-center gap-3">
                    <span class="modal-ico" aria-hidden="true"><i class="bi bi-buildings"></i></span>
                    <div>
                        <h5 class="modal-title" id="judul-form-master">{{ $judulAwal }}</h5>
                        <p class="modal-sub">Data perangkat daerah pemilik permintaan.</p>
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <form id="form-master" method="POST" action="{{ old('_form_action', route('master.pd.store')) }}" novalidate>
                @csrf
                {{-- Diisi js/app.js saat modal dibuka: tujuan & metode form
                     (POST untuk tambah, PUT untuk ubah via spoofing Laravel).
                     Keduanya ikut terkirim agar validasi yang gagal bisa
                     membuka kembali modal ini dengan benar. --}}
                <input type="hidden" name="_method" value="{{ old('_method', 'POST') }}">
                <input type="hidden" name="_form_action" value="{{ old('_form_action', '') }}">

                <div class="modal-body">
                    <div class="field">
                        <label for="pd-nama">Nama <span class="text-danger">*</span></label>
                        <input type="text" id="pd-nama" name="nama" value="{{ old('nama') }}" required>
                        @error('nama')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="field">
                        <label for="pd-kode">Kode <span class="text-danger">*</span></label>
                        <input type="text" id="pd-kode" name="kode" value="{{ old('kode') }}" required>
                        @error('kode')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="field">
                        <label for="pd-jenis">Jenis <span class="text-danger">*</span></label>
                        <select id="pd-jenis" name="jenis" class="select-cerdas" data-placeholder="Pilih jenis" required>
                            <option value="">Pilih jenis</option>
                            @foreach (['dinas', 'badan', 'kecamatan'] as $j)
                                <option value="{{ $j }}" {{ old('jenis') === $j ? 'selected' : '' }}>{{ ucfirst($j) }}</option>
                            @endforeach
                        </select>
                        @error('jenis')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                </div>

                <div class="modal-footer">
                    <span class="me-auto small text-muted">Perubahan langsung tampil di daftar.</span>
                    <button type="button" class="btn-outline-dark" data-bs-dismiss="modal"><i class="bi bi-x-lg" aria-hidden="true"></i>Batal</button>
                    <button type="submit" class="btn-gold"><i class="bi bi-save" aria-hidden="true"></i>Simpan</button>
                </div>
            </form>
        </div>
    </div>
</div>
