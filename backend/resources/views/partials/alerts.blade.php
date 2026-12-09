{{--
    Flash message tidak lagi dirender sebagai kotak HTML.
    Data dikirim sebagai JSON tersembunyi, lalu js/app.js menampilkannya
    sebagai SweetAlert2 yang bertema sama dengan aplikasi. Cara ini tetap
    bekerja setelah navigasi Hotwire Turbo (payload ikut terbawa di halaman).
--}}
@if (session('success'))
    <script type="application/json" class="flash-payload">@json(['tipe' => 'success', 'pesan' => session('success')])</script>
@elseif (session('error'))
    <script type="application/json" class="flash-payload">@json(['tipe' => 'error', 'pesan' => session('error')])</script>
@elseif ($errors->any())
    <script type="application/json" class="flash-payload">@json(['tipe' => 'validasi', 'daftar' => $errors->all()])</script>
@endif
