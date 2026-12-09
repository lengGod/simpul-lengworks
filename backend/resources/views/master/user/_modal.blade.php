@php
    $judulAwal = old('_method') === 'PUT' ? 'Ubah pengguna' : 'Tambah pengguna';
    $autoBuka = $errors->any() || request('aksi') === 'tambah';
@endphp

<div class="modal fade modal-tema" id="modal-master" tabindex="-1" aria-hidden="true"
     data-autopen="{{ $autoBuka ? '1' : '0' }}">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <div class="d-flex align-items-center gap-3">
                    <span class="modal-ico" aria-hidden="true"><i class="bi bi-people"></i></span>
                    <div>
                        <h5 class="modal-title" id="judul-form-master">{{ $judulAwal }}</h5>
                        <p class="modal-sub">Akun admin, developer, dan operator.</p>
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <form id="form-master" method="POST" action="{{ old('_form_action', route('master.user.store')) }}" novalidate>
                @csrf
                {{-- Diisi js/app.js saat modal dibuka: tujuan & metode form
                     (POST untuk tambah, PUT untuk ubah via spoofing Laravel).
                     Keduanya ikut terkirim agar validasi yang gagal bisa
                     membuka kembali modal ini dengan benar. --}}
                <input type="hidden" name="_method" value="{{ old('_method', 'POST') }}">
                <input type="hidden" name="_form_action" value="{{ old('_form_action', '') }}">

                <div class="modal-body">
                    <div class="field">
                        <label for="usr-name">Nama <span class="text-danger">*</span></label>
                        <input type="text" id="usr-name" name="name" value="{{ old('name') }}" required>
                        @error('name')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="row g-3">
                        <div class="col-12 col-sm-6">
                            <div class="field">
                                <label for="usr-username">Username <span class="text-danger">*</span></label>
                                <input type="text" id="usr-username" name="username" value="{{ old('username') }}" required>
                                @error('username')<div class="field-error">{{ $message }}</div>@enderror
                            </div>
                        </div>
                        <div class="col-12 col-sm-6">
                            <div class="field">
                                <label for="usr-email">Email <span class="text-danger">*</span></label>
                                <input type="email" id="usr-email" name="email" value="{{ old('email') }}" required>
                                @error('email')<div class="field-error">{{ $message }}</div>@enderror
                            </div>
                        </div>
                    </div>
                    <div class="field">
                        <label for="usr-password">Password <span class="text-danger">*</span> <span class="text-muted">(tidak wajib saat ubah pengguna)</span></label>
                        <input type="password" id="usr-password" name="password" minlength="8">
                        @error('password')<div class="field-error">{{ $message }}</div>@enderror
                    </div>
                    <div class="row g-3">
                        <div class="col-12 col-sm-6">
                            <div class="field">
                                <label for="usr-peran">Peran <span class="text-danger">*</span></label>
                                <select id="usr-peran" name="peran" class="select-cerdas" data-placeholder="Pilih peran" required>
                                    <option value="">Pilih peran</option>
                                    @foreach (App\Support\Konstanta::PERAN as $p)
                                        <option value="{{ $p }}" {{ old('peran') === $p ? 'selected' : '' }}>
                                            {{ App\Support\Konstanta::label('peran', $p) }}
                                        </option>
                                    @endforeach
                                </select>
                                @error('peran')<div class="field-error">{{ $message }}</div>@enderror
                            </div>
                        </div>
                        <div class="col-12 col-sm-6">
                            <div class="field">
                                <label for="usr-pd">Perangkat daerah (operator)</label>
                                <select id="usr-pd" name="perangkat_daerah_id" class="select-cerdas" data-placeholder="Pilih perangkat daerah">
                                    <option value="">-</option>
                                    @foreach (App\Models\PerangkatDaerah::orderBy('nama')->get() as $pd)
                                        <option value="{{ $pd->id }}" {{ (string) old('perangkat_daerah_id') === (string) $pd->id ? 'selected' : '' }}>
                                            {{ $pd->nama }}
                                        </option>
                                    @endforeach
                                </select>
                                @error('perangkat_daerah_id')<div class="field-error">{{ $message }}</div>@enderror
                            </div>
                        </div>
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
