/*
 * app.js — perilaku halaman setelah Turbo aktif.
 *
 * Semua handler memakai delegasi event di document, BUKAN listener per elemen.
 * Alasan: Turbo mengganti isi <body> setiap navigasi. Listener yang menempel
 * pada elemen lama ikut hilang, sedangkan delegasi tetap hidup.
 */
(function () {
  'use strict';

  var tabelPermintaan = null;
  var timerCari = null;

  /* ---------- SweetAlert2 dengan tema aplikasi ---------- */
  if (window.Swal) {
    window.Swal = window.Swal.mixin({
      customClass: {
        container: 'simpul-backdrop',
        popup: 'simpul-popup',
        confirmButton: 'simpul-confirm',
        cancelButton: 'simpul-cancel',
      },
      buttonsStyling: false,
      backdrop: true,
      confirmButtonText: 'OK',
      cancelButtonText: 'Batal',
    });
  }

  // Ikon bawaan SweetAlert2 (lingkaran besar berwarna) diganti satu tanda
  // di dalam lingkaran pastel kecil agar dialog terasa lebih ringan.
  var IKON = {
    success: '<span class="simpul-ico-ok">✓</span>',
    warning: '<span class="simpul-ico-warn">!</span>',
    error: '<span class="simpul-ico-err">×</span>',
  };

  function tampilkanFlash() {
    var wadah = document.querySelector('.flash-payload');
    if (!wadah || !window.Swal) return;

    var data;
    try {
      data = JSON.parse(wadah.textContent);
    } catch (e) {
      wadah.remove();
      return;
    }
    wadah.remove();

    if (data.tipe === 'success') {
      window.Swal.fire({
        icon: 'success',
        iconHtml: IKON.success,
        title: 'Berhasil',
        text: data.pesan,
        timer: 3500,
        timerProgressBar: true,
      });
    } else if (data.tipe === 'error') {
      window.Swal.fire({
        icon: 'warning',
        iconHtml: IKON.warning,
        title: 'Perhatian',
        text: data.pesan,
      });
    } else if (data.tipe === 'validasi' && Array.isArray(data.daftar) && data.daftar.length) {
      window.Swal.fire({
        icon: 'error',
        iconHtml: IKON.error,
        title: 'Periksa kembali input Anda',
        html: '<ul><li>' + data.daftar.join('</li><li>') + '</li></ul>',
      });
    }
  }

  /* ---------- DataTables halaman daftar ---------- */
  function initDataTables() {
    var tabel = document.getElementById('tabel-permintaan');
    if (!tabel || !window.jQuery || !window.jQuery.fn || !window.jQuery.fn.DataTable) return;
    if (tabel.dataset.dataTablesAktif === '1') return;
    tabel.dataset.dataTablesAktif = '1';

    tabelPermintaan = window.jQuery(tabel).DataTable({
      processing: true,
      serverSide: true,
      ajax: {
        url: tabel.dataset.dataUrl || tabel.getAttribute('data-data-url'),
        data: function (d) {
          var status = document.getElementById('filter-status');
          var prioritas = document.getElementById('filter-prioritas');
          var pd = document.getElementById('filter-pd');
          d.status = status ? status.value : '';
          d.prioritas = prioritas ? prioritas.value : '';
          d.perangkat_daerah_id = pd ? pd.value : '';
        },
      },
      columns: [
        { data: 'permintaan', name: 'nomor' },
        { data: 'jalur', orderable: false, searchable: false },
        { data: 'status', name: 'status' },
        { data: 'prioritas', name: 'prioritas' },
        { data: 'aksi', orderable: false, searchable: false },
      ],
      order: [[0, 'desc']],
      // Bawaan 10 data per halaman, sama dengan contoh `per_page` pada
      // format respons Bagian 4.2 dokumen tugas. Pengguna tetap bisa
      // memilih 5 / 25 / 50 lewat menu di bawah tabel.
      pageLength: 10,
      lengthMenu: [[5, 10, 25, 50], ['5', '10', '25', '50']],
      // "table-scroll": hanya isi tabel yang bergeser, header tetap terlihat.
      dom: '<"table-scroll"t><"table-footer"ilp>',
      language: {
        url: 'https://cdn.datatables.net/plug-ins/1.13.8/i18n/id.json',
        // Teks bawaan disesuaikan dengan konteks aplikasi (bukan kata generik).
        processing: 'Memproses...',
        lengthMenu: 'Tampilkan _MENU_ data',
        zeroRecords: 'Tidak ada permintaan yang cocok dengan pencarian.',
        emptyTable: 'Belum ada permintaan.',
        info: 'Menampilkan _START_–_END_ dari _TOTAL_ permintaan',
        paginate: { previous: '‹', next: '›' },
      },
    });
  }

  function muatUlangTabel() {
    if (tabelPermintaan) tabelPermintaan.ajax.reload();
  }

  /* ---------- Inisialisasi per halaman ---------- */
  function mulai() {
    tampilkanFlash();
    initDataTables();
  }

  document.addEventListener('DOMContentLoaded', mulai);
  document.addEventListener('turbo:load', mulai);

  /* ---------- Sidebar mobile ---------- */
  document.addEventListener('click', function (event) {
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('overlay');
    if (!sidebar || !overlay) return;

    if (event.target.closest('#menuButton')) {
      sidebar.classList.add('open');
      overlay.classList.add('show');
    }
    if (event.target.closest('#overlay')) {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    }
  });

  /* ---------- Filter chip + pencarian daftar ---------- */
  document.addEventListener('click', function (event) {
    var chip = event.target.closest('.chip');
    if (chip) {
      document.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      var tersembunyi = document.getElementById('filter-status');
      if (tersembunyi) tersembunyi.value = chip.dataset.status || '';
      muatUlangTabel();
    }

    var tombolPrioritas = event.target.closest('.priority-option');
    if (tombolPrioritas) {
      var grup = tombolPrioritas.closest('.priority-group');
      if (!grup) return;
      grup.querySelectorAll('.priority-option').forEach(function (b) { b.classList.remove('active'); });
      tombolPrioritas.classList.add('active');
      var input = grup.parentElement.querySelector('.input-prioritas');
      if (input) input.value = tombolPrioritas.dataset.prioritas;
    }
  });

  document.addEventListener('input', function (event) {
    if (event.target.id !== 'cari' || !tabelPermintaan) return;
    clearTimeout(timerCari);
    var kata = event.target.value;
    timerCari = setTimeout(function () { tabelPermintaan.search(kata).draw(); }, 250);
  });

  document.addEventListener('change', function (event) {
    if (event.target.id === 'filter-prioritas' || event.target.id === 'filter-pd') {
      muatUlangTabel();
    }
  });

  /* ---------- Submit form (delegasi) ---------- */
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || !form.matches) return;

    /* Ubah status lewat AJAX/Fetch tanpa reload — SweetAlert untuk hasil. */
    if (form.matches('form.form-status')) {
      event.preventDefault();
      var tombol = form.querySelector('button[type="submit"]');
      if (tombol) tombol.disabled = true;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
        .then(function (respons) { return respons.json().then(function (j) { return { ok: respons.ok, j: j }; }); })
        .then(function (hasil) {
          if (!hasil.ok || !hasil.j.success) {
            var pesan = (hasil.j.errors ? Object.values(hasil.j.errors).flat().join('\n') : null)
              || hasil.j.message || 'Perubahan status gagal.';
            if (window.Swal) {
              window.Swal.fire({ icon: 'error', iconHtml: IKON.error, title: 'Tidak berhasil', text: pesan });
            } else {
              window.alert(pesan);
            }
            if (tombol) tombol.disabled = false;
            return;
          }

          var selesai = function () {
            if (window.Turbo) {
              window.Turbo.visit(window.location.href);
            } else {
              window.location.reload();
            }
          };

          if (window.Swal) {
            window.Swal.fire({
              icon: 'success',
              iconHtml: IKON.success,
              title: 'Berhasil',
              text: hasil.j.message,
              timer: 2200,
              timerProgressBar: true,
            }).then(selesai);
          } else {
            window.alert(hasil.j.message);
            selesai();
          }
        })
        .catch(function () {
          if (window.Swal) {
            window.Swal.fire({ icon: 'error', iconHtml: IKON.error, title: 'Gagal terhubung', text: 'Tidak dapat terhubung ke server.' });
          } else {
            window.alert('Gagal terhubung ke server.');
          }
          if (tombol) tombol.disabled = false;
        });
      return;
    }

    /* Konfirmasi hapus lewat SweetAlert sebelum form benar-benar dikirim. */
    if (form.matches('form.form-hapus')) {
      event.preventDefault();
      var kirim = function () { form.submit(); };

      if (window.Swal) {
        window.Swal.fire({
          icon: 'warning',
          iconHtml: IKON.warning,
          title: 'Hapus data ini?',
          text: 'Data yang dihapus tidak dapat dikembalikan.',
          showCancelButton: true,
          confirmButtonText: 'Ya, hapus',
        }).then(function (hasil) {
          if (hasil.isConfirmed) kirim();
        });
      } else if (window.confirm('Hapus data ini?')) {
        kirim();
      }
    }
  });
})();
