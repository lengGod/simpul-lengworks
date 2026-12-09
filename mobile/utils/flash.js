// Flash message mobile — padanan SweetAlert2 di web.
// Pemanggil cukup memanggil flashBerhasil/flashPeringatan/flashGagal;
// komponen FlashMessage (dipasang di App.js) menampilkannya sebagai
// kartu melayang bertema aplikasi yang hilang otomatis.
const pendengar = new Set();

export function daftarFlash(fn) {
  pendengar.add(fn);
  return () => pendengar.delete(fn);
}

function kirim(tipe, judul, pesan) {
  const item = { tipe, judul, pesan, kunci: `${Date.now()}-${Math.random()}` };
  pendengar.forEach((fn) => fn(item));
}

export function flashBerhasil(pesan) {
  kirim('success', 'Berhasil', pesan);
}

export function flashPeringatan(pesan) {
  kirim('warning', 'Periksa kembali input Anda', pesan);
}

export function flashGagal(judul, pesan) {
  kirim('error', judul, pesan);
}
