@extends('layouts.app')

@section('title', 'Ubah Permintaan')

@section('content')
<div class="row justify-content-center">
    <div class="col-12 col-lg-9">
        <div class="card p-3 p-md-4">
            <h1 class="h4 mb-1">Ubah Permintaan {{ $permintaan->nomor }}</h1>
            <p class="text-muted small mb-4">Perubahan hanya diperbolehkan selama berstatus Diajukan.</p>
            @include('permintaan._form', ['permintaan' => $permintaan])
        </div>
    </div>
</div>
@endsection
