import * as SecureStore from 'expo-secure-store';
import { NativeModules } from 'react-native';
import { API_URL_KEY, DEFAULT_API_BASE_URL, TOKEN_KEY } from '../config';

// Di Expo Go, URL bundle JS memuat IP komputer dev (mis.
// exp://192.168.100.18:8081). Turunkan alamat API dari host yang sama
// agar ponsel fisik otomatis menunjuk backend di PC yang sama tanpa
// mengetik IP manual setiap kali jaringan/IP berubah. Di emulator
// host-nya 10.0.2.2 sehingga hasilnya sama dengan default.
function alamatDariMetro() {
  try {
    const url = NativeModules?.SourceCode?.scriptURL || '';
    const cocok = url.match(/^[a-z][a-z0-9+.-]*:\/\/([^\/:?#]+)/i);
    const host = cocok?.[1];
    if (!host || host === 'localhost' || host === '127.0.0.1') return null;
    return `http://${host}:8000/api`;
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

  const kirimForm = body && typeof FormData !== 'undefined' && body instanceof FormData;
  if (body && !kirimForm) headers['Content-Type'] = 'application/json';
  if (withAuth) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const init = {
    method,
    headers,
    body: body ? (kirimForm ? body : JSON.stringify(body)) : undefined,
  };

  async function kirimKe(alamatDasar) {
    try {
      return await fetch(`${alamatDasar}${path}`, init);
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
  ubah: (id, data, lampiran = null) => {
    if (!lampiran) {
      return request(`/permintaan/${id}`, { method: 'POST', body: { ...data, _method: 'PUT' } });
    }
    const form = new FormData();
    Object.entries(data).forEach(([kunci, nilai]) => form.append(kunci, nilai));
    form.append('_method', 'PUT');
    form.append('lampiran', {
      uri: lampiran.uri,
      name: lampiran.name,
      type: lampiran.mimeType || 'application/pdf',
    });
    return request(`/permintaan/${id}`, { method: 'POST', body: form });
  },

  hapus: (id) => request(`/permintaan/${id}`, { method: 'DELETE' }),

  // Dengan lampiran, data dikirim sebagai FormData agar berkas ikut terkirim
  // dalam satu permintaan (aturan berkas ditegakkan juga di server).
  buat: (data, lampiran = null) => {
    if (!lampiran) return request('/permintaan', { method: 'POST', body: data });
    const form = new FormData();
    Object.entries(data).forEach(([kunci, nilai]) => form.append(kunci, nilai));
    form.append('lampiran', {
      uri: lampiran.uri,
      name: lampiran.name,
      type: lampiran.mimeType || 'application/pdf',
    });
    return request('/permintaan', { method: 'POST', body: form });
  },
};
