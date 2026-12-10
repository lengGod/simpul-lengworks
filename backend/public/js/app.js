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

  /* ---------- SweetAlert2: tampilan bawaan, warna tema aplikasi ----------
     Sengaja tanpa customClass/animasi kustom agar perilaku buka-tutup
     SweetAlert2 tetap utuh. Warna tombol diatur lewat parameter resmi. */
  if (window.Swal) {
    window.Swal = window.Swal.mixin({
      confirmButtonColor: '#E9A200',
      cancelButtonColor: '#173A34',
      confirmButtonText: 'OK',
      cancelButtonText: 'Batal',
    });
  }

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
        iconColor: '#2E7D4F',
        title: 'Berhasil',
        text: data.pesan,
        timer: 3500,
        timerProgressBar: true,
      });
    } else if (data.tipe === 'error') {
      window.Swal.fire({
        icon: 'warning',
        iconColor: '#C98A00',
        title: 'Perhatian',
        text: data.pesan,
      });
    } else if (data.tipe === 'validasi' && Array.isArray(data.daftar) && data.daftar.length) {
      window.Swal.fire({
        icon: 'error',
        iconColor: '#B23A3A',
        title: 'Periksa kembali input Anda',
        html: '<ul><li>' + data.daftar.join('</li><li>') + '</li></ul>',
      });
    }
  }

  /* ---------- DataTables untuk semua tabel daftar ----------
     Tabel permintaan memakai server-side (data-data-url). Tabel master
     (perangkat daerah & pengguna) memakai client-side dari baris yang
     sudah dirender server, tetapi konfigurasi tampilannya disamakan:
     10 data per halaman, pagination pil, dan scroll khusus isi tabel. */
  var daftarTabel = {};

  function initSatuTabel(tabel) {
    if (!window.jQuery || !window.jQuery.fn || !window.jQuery.fn.DataTable) return;
    if (tabel.dataset.dataTablesAktif === '1') return;
    tabel.dataset.dataTablesAktif = '1';

    var serverSide = !!tabel.getAttribute('data-data-url');
    var konteksPermintaan = tabel.id === 'tabel-permintaan';

    var konfigurasi = {
      processing: true,
      serverSide: serverSide,
      // Bawaan 10 data per halaman, sama dengan contoh `per_page` pada
      // format respons Bagian 4.2 dokumen tugas. Pengguna tetap bisa
      // memilih 5 / 25 / 50 lewat menu di bawah tabel.
      pageLength: 10,
      lengthMenu: [[5, 10, 25, 50], ['5', '10', '25', '50']],
      // "table-wrap" membungkus area scroll saja, agar overlay loading
      // (.table-loading) bisa menutupi tepat area tabelnya.
      // "table-scroll": hanya isi tabel yang bergeser, header tetap terlihat.
      dom: '<"table-wrap"<"table-scroll"t>><"table-footer"ilp>',
      language: {
        url: 'https://cdn.datatables.net/plug-ins/1.13.8/i18n/id.json',
        // Teks bawaan disesuaikan dengan konteks aplikasi (bukan kata generik).
        processing: 'Memproses...',
        lengthMenu: 'Tampilkan _MENU_ data',
        zeroRecords: konteksPermintaan
          ? 'Tidak ada permintaan yang cocok dengan pencarian.'
          : 'Tidak ada data yang cocok dengan pencarian.',
        emptyTable: konteksPermintaan ? 'Belum ada permintaan.' : 'Belum ada data.',
        info: konteksPermintaan
          ? 'Menampilkan _START_–_END_ dari _TOTAL_ permintaan'
          : 'Menampilkan _START_–_END_ dari _TOTAL_ data',
        paginate: { previous: '‹', next: '›' },
      },
    };

    if (serverSide) {
      konfigurasi.ajax = {
        url: tabel.getAttribute('data-data-url'),
        data: function (d) {
          var status = document.getElementById('filter-status');
          var prioritas = document.getElementById('filter-prioritas');
          var pd = document.getElementById('filter-pd');
          d.status = status ? status.value : '';
          d.prioritas = prioritas ? prioritas.value : '';
          d.perangkat_daerah_id = pd ? pd.value : '';
        },
      };
      konfigurasi.columns = [
        { data: 'permintaan', name: 'nomor' },
        { data: 'jalur', orderable: false, searchable: false },
        { data: 'status', name: 'status' },
        { data: 'prioritas', name: 'prioritas' },
        { data: 'aksi', orderable: false, searchable: false },
      ];
      konfigurasi.order = [[0, 'desc']];
    } else {
      // Client-side: kolom terakhir berisi tombol aksi, jangan diurutkan.
      konfigurasi.order = [[0, 'asc']];
      konfigurasi.columnDefs = [{ orderable: false, searchable: false, targets: -1 }];
    }

    var instance = window.jQuery(tabel).DataTable(konfigurasi);
    daftarTabel[tabel.id] = instance;
    if (konteksPermintaan) tabelPermintaan = instance;

    /* Overlay loading di dalam container tabel.
       Event processing.dt dari DataTables memberi tahu kapan AJAX
       mulai/selesai, jadi overlay muncul-tenggelam mengikuti prosesnya. */
    // PENTING: DataTables mengganti elemen pembungkusnya saat menggambar
    // ulang, jadi referensi elemen pembungkus TIDAK boleh disimpan.
    // Setiap kali butuh, cari ulang .table-wrap yang masih hidup dari tabel.
    var pastikanOverlay = function () {
      var wrapHidup = tabel.closest('.table-wrap');
      if (!wrapHidup) return null;
      var ada = wrapHidup.querySelector('.table-loading');
      if (ada) return ada;
      var el = document.createElement('div');
      el.className = 'table-loading';
      el.setAttribute('aria-live', 'polite');
      el.innerHTML =
        '<span class="loading-circ" aria-hidden="true"></span><span>Memuat data...</span>';
      wrapHidup.appendChild(el);
      return el;
    };
    pastikanOverlay();

    instance.on('processing.dt', function (event, settings, processing) {
      var el = pastikanOverlay();
      if (el) el.classList.toggle('tampil', !!processing);
    });
    instance.on('draw.dt', function () { pastikanOverlay(); });

    if (serverSide) {
      // AJAX pertama mungkin sudah berjalan sebelum handler terpasang.
      try {
        if (instance.settings()[0].bBusy) {
          var elBusy = pastikanOverlay();
          if (elBusy) elBusy.classList.add('tampil');
        }
      } catch (e) { /* abaikan, handler processing.dt akan menangani berikutnya */ }
    } else {
      // Tabel client-side (master) tidak memicu processing.dt:
      // tampilkan sesaat saat tabel digambar pertama kali.
      var loadingAwal = pastikanOverlay();
      if (loadingAwal) {
        loadingAwal.classList.add('tampil');
        setTimeout(function () { loadingAwal.classList.remove('tampil'); }, 450);
      }
    }
  }

  function initDataTables() {
    document.querySelectorAll('.tabel-data').forEach(initSatuTabel);
  }

  function muatUlangTabel() {
    if (tabelPermintaan) tabelPermintaan.ajax.reload();
  }

  /* ---------- Modal form master (tambah/ubah) ----------
     Satu modal dipakai ulang: tombol pemicu membawa tujuan form dan
     nilai awal lewat atribut data-*. Password hanya wajib saat tambah. */
  function bukaModalMaster(modalEl) {
    if (window.bootstrap && bootstrap.Modal) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }
  }

  function bukaModalOtomatis() {
    var modalEl = document.getElementById('modal-master');
    if (modalEl && modalEl.dataset.autopen === '1') bukaModalMaster(modalEl);
  }

  /* Tombol Keluar membuka modal konfirmasi terlebih dahulu. */
  document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-logout]')) return;
    var modalLogout = document.getElementById('modal-logout');
    if (modalLogout) bukaModalMaster(modalLogout);
  });

  document.addEventListener('click', function (event) {
    var pemicu = event.target.closest('[data-form-action]');
    if (!pemicu) return;
    var form = document.getElementById('form-master');
    var modalEl = document.getElementById('modal-master');
    if (!form || !modalEl) return;

    form.reset();
    // Samakan tampilan dropdown pintar dengan nilai hasil reset.
    form.querySelectorAll('select.select-cerdas').forEach(function (sel) {
      if (sel.tomselect) sel.tomselect.clear(true);
    });
    form.action = pemicu.dataset.formAction;

    var nilaiMetode = pemicu.dataset.formMethod || 'POST';
    var metode = form.querySelector('[name="_method"]');
    if (metode) metode.value = nilaiMetode;
    var aksiTersimpan = form.querySelector('[name="_form_action"]');
    if (aksiTersimpan) aksiTersimpan.value = pemicu.dataset.formAction;

    var judul = document.getElementById('judul-form-master');
    if (judul && pemicu.dataset.formTitle) judul.textContent = pemicu.dataset.formTitle;

    Object.keys(pemicu.dataset).forEach(function (kunci) {
      if (kunci.indexOf('field') !== 0) return;
      var sisa = kunci.slice(5);
      var namaField = (sisa.charAt(0).toLowerCase() + sisa.slice(1))
        .replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
      var input = form.elements.namedItem(namaField);
      if (input) {
        input.value = pemicu.dataset[kunci];
        // Select pintar tidak berubah hanya dari .value; beri tahu instance-nya.
        if (input.tagName === 'SELECT' && input.tomselect) {
          input.tomselect.setValue(input.value, true);
        }
      }
    });

    var password = form.querySelector('[name="password"]');
    if (password) password.required = nilaiMetode !== 'PUT';

    bukaModalMaster(modalEl);
  });

  /* ---------- Dropdown pintar (bisa dicari) dengan Tom Select ----------
     Dipakai select yang bertanda .select-cerdas. Instance wajib dihancurkan
     sebelum Turbo menyimpan snapshot halaman (turbo:before-cache), agar
     halaman yang dipulihkan dari cache tidak membawa DOM hasil Tom Select. */
  function initSelectCerdas() {
    if (!window.TomSelect) return;
    document.querySelectorAll('select.select-cerdas').forEach(function (el) {
      if (el.tomselect) return;
      // Elemen <select> asli disembunyikan Tom Select; atribut required
      // padanya dapat memicu error "not focusable" di browser.
      // Kewajiban isi tetap ditegakkan validasi server-side.
      el.removeAttribute('required');
      var instanceTom = new TomSelect(el, {
        // Dropdown ditempel ke <body> agar tidak terpotong oleh
        // overflow modal; posisinya dihitung mengikuti select asalnya.
        dropdownParent: 'body',
        placeholder: el.dataset.placeholder || 'Pilih...',
        searchField: ['text'],
        allowEmptyOption: true,
        maxOptions: 100,
        // Semua teks bawaan dropdown diganti Bahasa Indonesia.
        render: {
          no_results: function () {
            return '<div class="no-results">Tidak ada hasil yang cocok</div>';
          },
          loading: function () {
            return '<div class="loading">Memuat pilihan...</div>';
          },
          no_more_results: function () {
            return '<div class="no-more-results">Tidak ada pilihan lain</div>';
          },
          not_loading: function () {
            return '<div class="not-loading">Tidak ada pilihan lain</div>';
          },
        },
      });
      el.tomselect = instanceTom;

      // Bila dropdown meluap ke bawah viewport (mis. di dalam modal yang
      // posisinya di bagian bawah layar), pindahkan ke atas field-nya
      // agar semua opsi bisa terlihat dan di-scroll.
      var sesuaikanPosisiDropdown = function () {
        var dropdown = instanceTom.dropdown;
        var content = dropdown.querySelector('.ts-dropdown-content');
        var rect = dropdown.getBoundingClientRect();
        if (!content || rect.height === 0 || rect.bottom <= window.innerHeight) return;

        var controlRect = instanceTom.control.getBoundingClientRect();
        var ruangBawah = window.innerHeight - controlRect.bottom - 8;
        var ruangAtas = controlRect.top - 8;

        if (ruangAtas > ruangBawah) {
          content.style.maxHeight = Math.max(110, ruangAtas - 2) + 'px';
          var tinggiBaru = dropdown.getBoundingClientRect().height;
          dropdown.style.top = Math.max(8, controlRect.top - tinggiBaru - 6) + 'px';
        } else {
          content.style.maxHeight = Math.max(110, ruangBawah) + 'px';
        }
      };

      // positionDropdown bawaan selalu menaruh dropdown di bawah field dan
      // dipanggil ulang Tom Select setelah open selesai; karena itu
      // penyesuaian dijalankan satu frame setelah open DAN sekali lagi
      // setelah jeda singkat agar posisi akhir yang dikoreksi.
      instanceTom.on('dropdown_open', function () {
        requestAnimationFrame(sesuaikanPosisiDropdown);
        setTimeout(sesuaikanPosisiDropdown, 150);
      });
    });
  }

  document.addEventListener('turbo:before-cache', function () {
    document.querySelectorAll('select.select-cerdas').forEach(function (el) {
      if (el.tomselect) el.tomselect.destroy();
    });
  });

  /* ---------- Pratinjau lampiran di modal ----------
     Klik nama berkas membuka modal berisi gambar/PDF dari route
     pratinjau (inline). Isi modal dibersihkan saat ditutup agar
     pencarian/PDF halaman berikutnya tidak tertahan di memori. */
  function initPratinjauLampiran() {
    var modalEl = document.getElementById('modal-pratinjau');
    if (!modalEl || modalEl.dataset.terpasang) return;
    modalEl.dataset.terpasang = '1';

    var isi = document.getElementById('pratinjauIsi');
    var judul = document.getElementById('pratinjauJudul');
    var unduh = document.getElementById('pratinjauUnduh');

    document.addEventListener('click', function (e) {
      var pemicu = e.target.closest ? e.target.closest('[data-pratinjau]') : null;
      if (!pemicu) return;
      e.preventDefault();

      var url = pemicu.getAttribute('data-url');
      var nama = pemicu.getAttribute('data-nama') || 'Lampiran';
      var tipe = (pemicu.getAttribute('data-tipe') || '').toLowerCase();
      if (!url || !isi) return;

      if (judul) judul.textContent = nama;
      if (unduh) unduh.href = pemicu.getAttribute('data-unduh') || url;

      isi.innerHTML = '';
      if (tipe.indexOf('image/') === 0) {
        var img = document.createElement('img');
        img.src = url;
        img.alt = nama;
        img.className = 'img-fluid';
        img.style.maxHeight = '70vh';
        isi.appendChild(img);
      } else {
        var frame = document.createElement('iframe');
        frame.src = url;
        frame.title = 'Pratinjau ' + nama;
        frame.style.cssText = 'width:100%;height:min(70vh,560px);border:0;';
        isi.appendChild(frame);
      }

      if (window.bootstrap && bootstrap.Modal) {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    });

    modalEl.addEventListener('hidden.bs.modal', function () {
      if (isi) isi.innerHTML = '';
    });
  }

  /* ---------- Ikon mata field password (login web) ----------
     Tombol [data-toggle-password="<id input>"] menukar tipe input
     password <-> text dan ikon mata terbuka/tertutup. */
  function initMataPassword() {
    document.querySelectorAll('[data-toggle-password]').forEach(function (btn) {
      if (btn.dataset.terpasang) return;
      btn.dataset.terpasang = '1';
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('data-toggle-password'));
        if (!target) return;
        var tampil = target.type === 'password';
        target.type = tampil ? 'text' : 'password';
        btn.innerHTML = '<i class="bi ' + (tampil ? 'bi-eye-slash' : 'bi-eye') + '" aria-hidden="true"></i>';
        btn.setAttribute('aria-label', tampil ? 'Sembunyikan password' : 'Lihat password');
        btn.title = tampil ? 'Sembunyikan password' : 'Lihat password';
        target.focus();
      });
    });
  }

  /* ---------- Pemilih tanggal field target waktu ----------
     Field tampil DD-MM-YYYY (teks, bisa diketik manual); tombol kalender
     membuka picker native tersembunyi lewat showPicker(), lalu hasilnya
     dikonversi dari ISO (YYYY-MM-DD) ke tampilan DD-MM-YYYY. */
  function initPemilihTanggal() {
    var teks = document.getElementById('target_tanggal');
    var tombol = document.getElementById('tombolPickerTanggal');
    var picker = document.getElementById('target_tanggal_picker');
    if (!teks || !tombol || !picker || picker.dataset.terpasang) return;
    picker.dataset.terpasang = '1';

    function keIso(nilai) {
      var m = String(nilai || '').trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
      return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
    }
    function keTampil(iso) {
      var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
    }

    if (!picker.value && teks.value) picker.value = keIso(teks.value);

    tombol.addEventListener('click', function () {
      var iso = keIso(teks.value);
      if (iso) picker.value = iso;
      try {
        picker.showPicker();
      } catch (e) {
        picker.focus();
        picker.click();
      }
    });

    picker.addEventListener('change', function () {
      if (!picker.value) return;
      teks.value = keTampil(picker.value);
      teks.dispatchEvent(new Event('input', { bubbles: true }));
      teks.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  /* ---------- Inisialisasi per halaman ---------- */
  function mulai() {
    tampilkanFlash();
    initDataTables();
    initSelectCerdas();
    initPemilihTanggal();
    initPratinjauLampiran();
    initMataPassword();
    bukaModalOtomatis();
    document.querySelectorAll('.topnav').forEach(perbaruiHintGeser);
  }

  document.addEventListener('DOMContentLoaded', mulai);
  document.addEventListener('turbo:load', mulai);

  /* Pil "Geser" pada nav mobile hanya tampil bila isi nav benar-benar
     melebihi lebar layarnya (mis. menu admin lebih banyak daripada menu
     operator/developer), dan hilang setelah nav digeser mentok.
     Event scroll tidak meletup (bubble), jadi listener dipasang capture. */
  function perbaruiHintGeser(nav) {
    if (!nav || !nav.classList || !nav.classList.contains('topnav')) return;
    var hint = nav.parentElement ? nav.parentElement.querySelector('.geser-hint') : null;
    if (!hint) return;
    var luber = nav.scrollWidth > nav.clientWidth + 2;
    var mentok = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4;
    hint.classList.toggle('tampil', luber);
    hint.classList.toggle('geser-habis', luber && mentok);
  }

  document.addEventListener('scroll', function (event) {
    perbaruiHintGeser(event.target);
  }, true);

  window.addEventListener('resize', function () {
    document.querySelectorAll('.topnav').forEach(perbaruiHintGeser);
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
    // Kotak pencarian tiap tabel ditandai data-cari="<id tabel>".
    var idTabel = event.target.dataset ? event.target.dataset.cari : null;
    if (!idTabel && event.target.id === 'cari') idTabel = 'tabel-permintaan';
    var tabel = idTabel ? daftarTabel[idTabel] : null;
    if (!tabel) return;
    clearTimeout(timerCari);
    var kata = event.target.value;
    timerCari = setTimeout(function () { tabel.search(kata).draw(); }, 250);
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
              window.Swal.fire({ icon: 'error', iconColor: '#B23A3A', title: 'Tidak berhasil', text: pesan });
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
              iconColor: '#2E7D4F',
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
            window.Swal.fire({ icon: 'error', iconColor: '#B23A3A', title: 'Gagal terhubung', text: 'Tidak dapat terhubung ke server.' });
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
          iconColor: '#C98A00',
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
