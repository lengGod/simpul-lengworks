@extends('layouts.app')

@section('title', 'Detail '.$permintaan->nomor)

@section('content')
<div class="mb-3"><a href="{{ route('permintaan.index') }}" class="btn-outline-dark"><i class="bi bi-arrow-left" aria-hidden="true"></i>Kembali ke daftar</a></div>

<div class="row-meta">{{ $permintaan->nomor }} · {{ strtoupper($permintaan->perangkatDaerah?->nama ?? '-') }}</div>
<h1 class="page-title">
    {{ $permintaan->judul }}
    <span id="status-badge" class="badge-status {{ $permintaan->status }}">{{ $permintaan->statusLabel() }}</span>
</h1>

<div class="card-soft">
    <div class="card-title">Posisi saat ini</div>
    @include('partials.jalur', ['status' => $permintaan->status])
    <div class="posisi-labels d-flex justify-content-between mt-2">
        <span>Diajukan</span><span>Diverifikasi</span><span>Disetujui</span><span>Dikerjakan</span><span>Selesai</span>
    </div>
</div>

<div class="two-col">
    <div>
        <div class="card-soft">
            <h2 class="card-title">Kebutuhan</h2>
            <dl class="row mb-3" style="font-size:13px">
                <dt class="col-4 text-muted">Jenis</dt><dd class="col-8">{{ App\Support\Konstanta::label('jenis', $permintaan->jenis) }}</dd>
                <dt class="col-4 text-muted">Target</dt><dd class="col-8">{{ $permintaan->target_tanggal?->format('d F Y') ?? '-' }}</dd>
                <dt class="col-4 text-muted">Pemohon</dt><dd class="col-8">{{ $permintaan->pemohon?->name ?? '-' }}</dd>
                <dt class="col-4 text-muted">Prioritas</dt><dd class="col-8">{{ $permintaan->prioritas ? App\Support\Konstanta::label('prioritas', $permintaan->prioritas) : 'Belum ditetapkan' }}</dd>
                <dt class="col-4 text-muted">Developer</dt><dd class="col-8">{{ $permintaan->developer?->name ?? 'Belum ditugaskan' }}</dd>
                <dt class="col-4 text-muted">Lampiran</dt>
                <dd class="col-8">
                    @forelse ($permintaan->lampiran as $lampiran)
                        <div class="d-flex align-items-center gap-2 mb-1">
                            <a href="{{ route('permintaan.lampiran.pratinjau', $lampiran) }}"
                               data-pratinjau
                               data-url="{{ route('permintaan.lampiran.pratinjau', $lampiran) }}"
                               data-unduh="{{ route('permintaan.lampiran', $lampiran) }}"
                               data-nama="{{ $lampiran->nama_file }}"
                               data-tipe="{{ $lampiran->tipe }}"><i class="bi bi-paperclip" aria-hidden="true"></i>{{ $lampiran->nama_file }}</a>
                            <span class="text-muted">({{ number_format($lampiran->ukuran / 1024, 0) }} KB)</span>
                            <a href="{{ route('permintaan.lampiran', $lampiran) }}" class="small text-decoration-none" title="Unduh berkas"><i class="bi bi-download" aria-hidden="true"></i>Unduh</a>
                        </div>
                    @empty
                        <span class="text-muted">Tidak ada</span>
                    @endforelse
                </dd>
            </dl>
            <p style="white-space: pre-line">{{ $permintaan->deskripsi }}</p>

            @if ($permintaan->alasan_penolakan)
                <div class="alert-soft danger"><strong>Alasan penolakan:</strong> {{ $permintaan->alasan_penolakan }}</div>
            @endif
            @if ($permintaan->catatan_progres)
                <div class="alert-soft info"><strong>Catatan progres:</strong> {{ $permintaan->catatan_progres }}</div>
            @endif
            @if ($permintaan->catatan_penyelesaian)
                <div class="alert-soft success"><strong>Catatan penyelesaian:</strong> {{ $permintaan->catatan_penyelesaian }}</div>
            @endif
        </div>

        <div class="card-soft">
            <h2 class="card-title">Riwayat status</h2>
            <ul class="timeline">
                @forelse ($permintaan->riwayat as $riwayat)
                    <li>
                        <strong>{{ $riwayat->status_dari ? App\Support\Konstanta::label('status', $riwayat->status_dari).' → ' : '' }}{{ App\Support\Konstanta::label('status', $riwayat->status_ke) }}</strong>
                        <div class="when">{{ $riwayat->user?->name }} · {{ $riwayat->waktu?->setTimezone('Asia/Jakarta')->format('d M Y, H:i') }}</div>
                        @if ($riwayat->catatan)<div>{{ $riwayat->catatan }}</div>@endif
                    </li>
                @empty
                    <li class="text-muted">Belum ada riwayat.</li>
                @endforelse
            </ul>
        </div>

        @can('update', $permintaan)
            <a href="{{ route('permintaan.edit', $permintaan) }}" class="btn-outline-dark"><i class="bi bi-pencil" aria-hidden="true"></i>Ubah data permintaan</a>
        @endcan
    </div>

    <div>
        @if (count($transisi) > 0)
            <div class="panel-dark" id="aksi-card">
                <div class="eyebrow">Tindakan {{ strtoupper(auth()->user()->peran) }}</div>
                <h2>
                    @if (in_array('disetujui', $transisi, true)) Tetapkan lalu setujui
                    @elseif (in_array('selesai', $transisi, true)) Selesaikan pekerjaan
                    @elseif (in_array('dikerjakan', $transisi, true)) Mulai mengerjakan
                    @else Perbarui status @endif
                </h2>

                @foreach ($transisi as $ke)
                    <form method="POST" action="{{ route('permintaan.status', $permintaan) }}" class="form-status" novalidate>
                        @csrf
                        <input type="hidden" name="status" value="{{ $ke }}">

                        @if ($ke === 'diverifikasi')
                            <p class="small-note">Berkas dan kebutuhan akan ditandai terverifikasi.</p>
                            <button type="submit" class="btn-gold w-100 mt-3"><i class="bi bi-check2" aria-hidden="true"></i>Verifikasi permintaan</button>
                        @elseif ($ke === 'disetujui')
                            <div class="field mt-4">
                                <label>Prioritas</label>
                                <div class="priority-group">
                                    @foreach (App\Support\Konstanta::PRIORITAS as $prioritas)
                                        <button type="button" class="priority-option {{ $prioritas === 'tinggi' ? 'active' : '' }}"
                                                data-prioritas="{{ $prioritas }}">{{ App\Support\Konstanta::label('prioritas', $prioritas) }}</button>
                                    @endforeach
                                </div>
                                <input type="hidden" name="prioritas" class="input-prioritas" value="tinggi">
                            </div>
                            <div class="field">
                                <label>Developer</label>
                                <select name="developer_id" class="select-cerdas" data-placeholder="Pilih developer" required>
                                    <option value="">Pilih developer</option>
                                    @foreach ($developer as $dev)
                                        <option value="{{ $dev->id }}">{{ $dev->name }} · 2 tugas aktif</option>
                                    @endforeach
                                </select>
                            </div>
                            <button type="submit" class="btn-gold w-100 mt-2"><i class="bi bi-check-circle" aria-hidden="true"></i>Setujui permintaan</button>
                            <div class="small-note">Prioritas dan developer wajib dipilih sebelum disetujui.</div>
                        @elseif ($ke === 'ditolak')
                            <div class="divider"></div>
                            <div class="eyebrow">Atau tolak (alasan wajib)</div>
                            <div class="field mt-3">
                                <textarea name="alasan_penolakan" rows="3" placeholder="Tulis alasan penolakan..." required minlength="5"></textarea>
                            </div>
                            <button type="submit" class="btn-outline-light w-100"><i class="bi bi-x-circle" aria-hidden="true"></i>Tolak permintaan</button>
                        @elseif ($ke === 'dikerjakan')
                            <div class="field mt-4">
                                <label>Catatan progres (opsional)</label>
                                <textarea name="catatan_progres" rows="3" placeholder="Catatan progres..."></textarea>
                            </div>
                            <button type="submit" class="btn-gold w-100"><i class="bi bi-play-circle" aria-hidden="true"></i>Mulai kerjakan</button>
                        @elseif ($ke === 'selesai')
                            <div class="field mt-4">
                                <label>Catatan penyelesaian</label>
                                <textarea name="catatan_penyelesaian" rows="3" placeholder="_catatan penyerahan..." required minlength="5"></textarea>
                            </div>
                            <button type="submit" class="btn-gold w-100"><i class="bi bi-flag" aria-hidden="true"></i>Tandai selesai</button>
                        @endif
                        @if (! $loop->last)<div class="divider"></div>@endif
                    </form>
                @endforeach
            </div>
        @else
            <div class="card-soft">
                <h2 class="card-title">Menunggu tindakan</h2>
                <p class="text-muted mb-0">Permintaan ini sedang menunggu peran berikutnya. Perubahan status dikirim lewat AJAX tanpa memuat ulang halaman bila tersedia.</p>
            </div>
        @endif
    </div>
</div>
{{-- Modal pratinjau lampiran: gambar/PDF tampil di sini, unduh tetap lewat tombol di footer. --}}
<div class="modal fade modal-tema" id="modal-pratinjau" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered" style="max-width:min(860px, calc(100vw - 32px))">
        <div class="modal-content">
            <div class="modal-header">
                <div class="d-flex align-items-center gap-3">
                    <span class="modal-ico" aria-hidden="true"><i class="bi bi-paperclip"></i></span>
                    <div>
                        <h5 class="modal-title" id="pratinjauJudul">Lampiran</h5>
                        <p class="modal-sub">Pratinjau berkas</p>
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
            </div>
            <div class="modal-body">
                <div id="pratinjauIsi" class="text-center"></div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn-outline-dark" data-bs-dismiss="modal"><i class="bi bi-x-lg" aria-hidden="true"></i>Tutup</button>
                <a href="#" id="pratinjauUnduh" class="btn-gold"><i class="bi bi-download" aria-hidden="true"></i>Unduh</a>
            </div>
        </div>
    </div>
</div>

@endsection
{{-- Handler tombol prioritas, ubah status (Fetch), SweetAlert, dan pratinjau lampiran ada di public/js/app.js. --}}
