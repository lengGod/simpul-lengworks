import { Alert } from 'react-native';

// Flash message mobile — padanan SweetAlert2 di web.
// Dipakai untuk alur yang sama: masuk berhasil/gagal dan keluar berhasil.
export function flashBerhasil(pesan) {
  Alert.alert('Berhasil', pesan, [{ text: 'OK' }]);
}

export function flashGagal(judul, pesan) {
  Alert.alert(judul, pesan, [{ text: 'OK' }]);
}
