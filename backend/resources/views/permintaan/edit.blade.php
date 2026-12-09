@extends('layouts.app')

@section('title', 'Ubah Permintaan')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Ubah permintaan</h1>
        <p class="page-sub">{{ $permintaan->nomor }} · perubahan hanya saat berstatus Diajukan.</p>
    </div>
</div>
<div class="card-soft" style="max-width:840px">
    @include('permintaan._form', ['permintaan' => $permintaan])
</div>
@endsection
