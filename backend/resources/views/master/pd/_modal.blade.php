@php
    $judulAwal = old('_method') === 'PUT' ? 'Ubah perangkat daerah' : 'Tambah perangkat daerah';
    $autoBuka = $errors->any() || request('aksi') === 'tambah';
@endphp

<div class="modal fade modal-tema" id="modal-master" tabindex="-1" aria-hidden="true"
     data-autopen="{{ $autoBuka ? '1' : '0' }}">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="judul-form-master">{{ $judulAwal }}</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <form id="form-master" method="POST" action="{{ old('_form_action', route('master.pd.store')) }}">
                @csrf
                {{-- Diisi js/app.js saat modal dibuka: tujuan & metode form
                     (POST untuk tambah, PUT untuk ubah via spoofing Laravel).
                     Keduanya ikut terkirim agar validasi yang gagal bisa
                     membuka kembali modal ini dengan benar. --}}
                <input type="hidden" name="_method" value="{{ old('_method', 'POST') }}">
                <input type="hidden" name="_form_action" value="{{ old('_form_action', '') }}">

                <div class="modal-body">
                    <div class="field">
                        <label for="pd-nama">Nama</label>
                        <input type="text" id="pd-nama" name="nama" value="{{ old('nama') }}" required>
                        @error('nama')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="field">
                        <label for="pd-kode">Kode</label>
                        <input type="text" id="pd-kode" name="kode" value="{{ old('kode') }}" required>
                        @error('kode')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="field">
                        <label for="pd-jenis">Jenis</label>
                        <select id="pd-jenis" name="jenis" required>
                            <option value="">Pilih jenis</option>
                            @foreach (['dinas', 'badan', 'kecamatan'] as $j)
                                <option value="{{ $j }}" {{ old('jenis') === $j ? 'selected' : '' }}>{{ ucfirst($j) }}</option>
                            @endforeach
                        </select>
                        @error('jenis')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                </div>

                <div class="modal-footer">
                    <button type="button" class="btn-outline-dark" data-bs-dismiss="modal"><i class="bi bi-x-lg" aria-hidden="true"></i>Batal</button>
                    <button type="submit" class="btn-gold"><i class="bi bi-save" aria-hidden="true"></i>Simpan</button>
                </div>
            </form>
        </div>
    </div>
</div>
