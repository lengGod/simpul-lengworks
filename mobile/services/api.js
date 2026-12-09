import * as SecureStore from 'expo-secure-store';
import { API_URL_KEY, DEFAULT_API_BASE_URL, TOKEN_KEY } from '../config';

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
  return (tersimpan || DEFAULT_API_BASE_URL).replace(/\/$/, '');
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

  let respons;
  try {
    respons = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body ? (kirimForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch (error) {
    throw new ApiError(
      'Tidak dapat terhubung ke server. Periksa alamat API dan koneksi jaringan.',
      0,
    );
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
