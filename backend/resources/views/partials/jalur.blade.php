@php
    $urutan = ['diajukan', 'diverifikasi', 'disetujui', 'dikerjakan', 'selesai'];
    $posisi = $status === 'ditolak' ? 0 : (int) array_search($status, $urutan, true);
@endphp
<span class="jalur" title="{{ App\Support\Konstanta::label('status', $status) }}">
    @foreach ($urutan as $i => $s)
        @if ($i > 0)<span class="line"></span>@endif
        <span class="dot {{ $i < $posisi ? 'done' : ($i === $posisi ? 'current' : '') }}"></span>
    @endforeach
</span>
