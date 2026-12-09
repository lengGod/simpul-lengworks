@if ($errors->any())
    <div class="alert-soft danger">
        <strong>Periksa kembali input Anda:</strong>
        <ul class="mb-0 mt-1 ps-3">
            @foreach ($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
@endif

@if (session('success'))
    <div class="alert-soft success">{{ session('success') }}</div>
@endif

@if (session('error'))
    <div class="alert-soft warning">{{ session('error') }}</div>
@endif
