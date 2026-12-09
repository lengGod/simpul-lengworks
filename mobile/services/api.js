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

  if (body) headers['Content-Type'] = 'application/json';
  if (withAuth) {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let respons;
  try {
    respons = await fetch(`${base}${path}`, {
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

  buat: (data) => request('/permintaan', { method: 'POST', body: data }),
};
