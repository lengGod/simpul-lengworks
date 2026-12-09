import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { NativeModules } from 'react-native';
import {
  FileSystemUploadType,
  cacheDirectory,
  copyAsync,
  uploadAsync,
} from 'expo-file-system/legacy';
import { API_URL_KEY, DEFAULT_API_BASE_URL, TOKEN_KEY } from '../config';

// Di Expo Go, hostUri memuat IP komputer dev tempat Metro berjalan
// (mis. 192.168.101.98:8081). Turunkan alamat API dari host yang sama
// agar ponsel fisik otomatis menunjuk backend di PC yang sama tanpa
// mengetik IP manual setiap kali jaringan/IP berubah. Di emulator
// host-nya 10.0.2.2 sehingga hasilnya sama dengan default. URL bundle
// (scriptURL) dipakai sebagai cadangan bila hostUri tidak tersedia.
function alamatDariMetro() {
  try {
    const kandidat = [
      Constants.expoConfig?.hostUri,
      Constants.manifest2?.extra?.expoGo?.developer?.hostUri,
      Constants.manifest?.hostUri,
      NativeModules?.SourceCode?.scriptURL,
    ].filter(Boolean);

    for (const nilai of kandidat) {
      const cocok = String(nilai).match(/(?:^|\/\/|\s)([^\/:?#\s]+)(?::\d+)?(?:\/|$)/);
      const host = cocok?.[1];
      // Hanya terima IP atau nama host berdomain; selain itu kemungkinan
      // path berkas lokal (build standalone), bukan alamat Metro.
      const valid =
        host &&
        (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) ||
          /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/.test(host));
      if (valid && host !== 'localhost' && host !== '127.0.0.1') {
        return `http://${host}:8000/api`;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
}

// Lapisan pemanggilan API. Tidak ada logika tampilan di sini.
export class ApiError extends Error {
  constructor(message, status, detail = null) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export async function getApiUrl() {
  const tersimpan = await SecureStore.getItemAsync(API_URL_KEY);
  // Urutan: alamat yang disimpan manual > turunan Metro (Expo Go)
  // > default config (emulator 10.0.2.2 / APK standalone).
  const dasar = tersimpan || alamatDariMetro() || DEFAULT_API_BASE_URL;
  return dasar.replace(/\/$/, '');
}

export async function simpanApiUrl(url) {
  await SecureStore.setItemAsync(API_URL_KEY, url.replace(/\/$/, ''));
}

async function request(path, { method = 'GET', body = null, withAuth = true } = {}) {
  const base = await getApiUrl();
  const headers = { Accept: 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  if (withAuth) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  async function kirimKe(alamatDasar) {
    try {
      return await fetch(`${alamatDasar}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      throw new ApiError(
        'Tidak dapat terhubung ke server. Periksa alamat API dan koneksi jaringan.',
        0,
      );
    }
  }

  let respons;
  try {
    respons = await kirimKe(base);
  } catch (error) {
    // IP PC berubah adalah kasus biasa (ganti Wi-Fi/router): bila alamat
    // tersimpan tidak terjangkau, coba sekali alamat turunan Metro.
    // Berhasil berarti alamat lama basi — simpan yang baru agar
    // pemanggilan berikutnya langsung benar tanpa edit manual.
    const turunan = alamatDariMetro();
    if (error.status === 0 && turunan && turunan !== base) {
      respons = await kirimKe(turunan);
      await simpanApiUrl(turunan);
    } else {
      throw error;
    }
  }

  let json;
  try {
    json = await respons.json();
  } catch (error) {
    throw new ApiError('Respons server tidak dikenal.', respons.status);
  }

  if (!respons.ok || json.success === false) {
    const rincian = json.errors
      ? Object.values(json.errors).flat().join('\n')
      : null;
    throw new ApiError(json.message || 'Permintaan gagal.', respons.status, rincian);
  }

  return json;
}

// Unggah multipart lewat modul native expo-file-system. fetch + FormData
// dengan berkas lokal tidak andal di Android (berakhir "gagal terhubung
// ke server"), sedangkan uploadAsync menangani multipart secara native
// dan mengembalikan status HTTP beserta body untuk diperiksa.
async function unggah(path, { method = 'POST', field = {}, berkas }) {
  const base = await getApiUrl();
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Parameter multipart hanya menerima string.
  const parameters = {};
  Object.entries(field).forEach(([kunci, nilai]) => {
    if (nilai !== null && nilai !== undefined) parameters[kunci] = String(nilai);
  });

  // Selalu salin berkas dari URI picker (content:// atau file://) ke
  // cache milik kita dulu. File salinan DocumentPicker di cache terbukti
  // "isn't readable" bagi uploader di perangkat nyata; salinan dari
  // copyAsync adalah berkas biasa yang pasti bisa dibaca uploadAsync.
  let uriBerkas = berkas.uri;
  try {
    const namaAman = String(berkas.name || 'lampiran').replace(/[^\w.\-]+/g, '_');
    const tujuan = `${cacheDirectory}lampiran-${Date.now()}-${namaAman}`;
    await copyAsync({ from: uriBerkas, to: tujuan });
    uriBerkas = tujuan;
  } catch (error) {
    throw new ApiError(
      'Berkas lampiran tidak dapat dibaca perangkat.',
      0,
      error?.message || null,
    );
  }

  let hasil;
  try {
    hasil = await uploadAsync(`${base}${path}`, uriBerkas, {
      httpMethod: method,
      uploadType: FileSystemUploadType.MULTIPART,
      fieldName: 'lampiran',
      mimeType: berkas.type || 'application/octet-stream',
      parameters,
      headers,
    });
  } catch (error) {
    // Tampilkan pesan asli dari modul native sebagai detail agar penyebab
    // nyata (berkas tidak terbaca, modul tidak tersedia, dsb.) terlihat,
    // bukan tertutup pesan jaringan generik.
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa alamat API dan koneksi jaringan.',
      0,
      error?.message || null,
    );
  }

  let json;
  try {
    json = JSON.parse(hasil.body);
  } catch (error) {
    throw new ApiError('Respons server tidak dikenal.', hasil.status);
  }

  if (hasil.status < 200 || hasil.status >= 300 || json.success === false) {
    const rincian = json.errors
      ? Object.values(json.errors).flat().join('\n')
      : null;
    throw new ApiError(json.message || 'Permintaan gagal.', hasil.status, rincian);
  }

  return json;
}

function query(params = {}) {
  const aktif = Object.entries(params).filter(
    ([, nilai]) => nilai !== null && nilai !== undefined && nilai !== '',
  );
  if (aktif.length === 0) return '';
  return '?' + aktif.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
}

export const api = {
  login: (username, password) =>
    request('/login', { method: 'POST', body: { username, password }, withAuth: false }),

  logout: () => request('/logout', { method: 'POST' }),

  me: () => request('/me'),

  daftar: (params) => request(`/permintaan${query(params)}`),

  detail: (id) => request(`/permintaan/${id}`),

  developer: () => request('/developers'),

  ubahStatus: (id, payload) => request(`/permintaan/${id}/status`, { method: 'POST', body: payload }),

  // Koreksi isi permintaan (operator pemilik, status masih Diajukan).
  // Dikirim sebagai POST dengan _method=PUT karena FormData multipart
  // tidak terbaca PHP pada method PUT asli.
  ubah: (id, data, lampiran = null, hapusLampiranIds = []) => {
    const adaHapus = hapusLampiranIds && hapusLampiranIds.length > 0;
    if (!lampiran) {
      return request(`/permintaan/${id}`, {
        method: 'POST',
        body: {
          ...data,
          _method: 'PUT',
          ...(adaHapus ? { hapus_lampiran_ids: hapusLampiranIds } : {}),
        },
      });
    }
    return unggah(`/permintaan/${id}`, {
      method: 'POST',
      // Multipart hanya mengirim string; daftar ID digabung koma.
      field: {
        ...data,
        _method: 'PUT',
        ...(adaHapus ? { hapus_lampiran_ids: hapusLampiranIds.join(',') } : {}),
      },
      berkas: {
        uri: lampiran.uri,
        name: lampiran.name || 'lampiran',
        type: lampiran.mimeType || 'application/pdf',
      },
    });
  },

  hapus: (id) => request(`/permintaan/${id}`, { method: 'DELETE' }),

  // Dengan lampiran, data dikirim sebagai FormData agar berkas ikut terkirim
  // dalam satu permintaan (aturan berkas ditegakkan juga di server).
  buat: (data, lampiran = null) => {
    if (!lampiran) return request('/permintaan', { method: 'POST', body: data });
    return unggah('/permintaan', {
      method: 'POST',
      field: data,
      berkas: {
        uri: lampiran.uri,
        name: lampiran.name || 'lampiran',
        type: lampiran.mimeType || 'application/pdf',
      },
    });
  },
};
