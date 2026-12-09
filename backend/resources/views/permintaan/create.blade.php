@extends('layouts.app')

@section('title', 'Ajukan Permintaan')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-lg-9">
        <div class="card p-3 p-md-4">
            <h1 class="h4 mb-1">Formulir Permintaan</h1>
            <p class="text-muted small mb-4">Permintaan akan tersimpan dengan status <strong>Diajukan</strong> dan nomor otomatis.</p>
            @include('permintaan._form', ['permintaan' => new App\Models\Permintaan()])
        </div>
    </div>
</div>
@endsection
