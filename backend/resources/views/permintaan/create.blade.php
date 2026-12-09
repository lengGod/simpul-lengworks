@extends('layouts.app')

@section('title', 'Ajukan Permintaan')

@section('content')
<div class="page-head">
    <div>
        <h1 class="page-title">Ajukan permintaan</h1>
        <p class="page-sub">Permintaan tersimpan dengan status Diajukan dan nomor otomatis.</p>
    </div>
</div>
<div class="card-soft" style="max-width:840px">
    @include('permintaan._form', ['permintaan' => new App\Models\Permintaan()])
</div>
@endsection
