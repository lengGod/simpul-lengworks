// Label dan warna mengikuti web (UiProyek). Status ditulis huruf kecil di API.
export const STATUS = ['diajukan', 'diverifikasi', 'disetujui', 'dikerjakan', 'selesai'];

export const LABEL = {
  diajukan: 'Diajukan',
  diverifikasi: 'Diverifikasi',
  ditolak: 'Ditolak',
  disetujui: 'Disetujui',
  dikerjakan: 'Dikerjakan',
  selesai: 'Selesai',
};

export const WARNA = {
  diajukan: '#E7E0D2',
  diverifikasi: '#CFE5F5',
  ditolak: '#F6D9D9',
  disetujui: '#E3DEF5',
  dikerjakan: '#F9DFA1',
  selesai: '#D2EAD9',
};

export const WARNA_TEKS = {
  diajukan: '#4A4333',
  diverifikasi: '#24485E',
  ditolak: '#7D3B3B',
  disetujui: '#443B70',
  dikerjakan: '#7A5800',
  selesai: '#2F5D3C',
};

// Posisi titik pada indikator 5 langkah. Permintaan ditolak berhenti di titik pertama.
export function posisi(status) {
  if (status === 'ditolak') return 0;
  const index = STATUS.indexOf(status);
  return index < 0 ? 0 : index;
}

export function formatTanggal(value) {
  if (!value) return '-';
  return value.slice(0, 10).split('-').reverse().join('-');
}

export function formatWaktu(value) {
  if (!value) return '';
  return value.slice(11, 16);
}
