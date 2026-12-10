// Plugin Expo lokal: izinkan HTTP cleartext agar aplikasi bisa memanggil
// API di jaringan lokal (http://192.168.x.x:8000/api) saat diuji panitia.
//
// Properti android.usesCleartextTraffic di app.json tidak lagi diterapkan
// oleh prebuild SDK 58 pada manifest yang dihasilkan (terverifikasi:
// atribut tidak muncul), sehingga plugin mod manifest ini dipasang
// eksplisit agar setiap `expo prebuild` mendapatkannya.
//
// CATATAN PRODUKSI: cleartext hanya untuk jaringan lokal pengujian.
// Untuk rilis publik, backend wajib HTTPS dan atribut ini harus dicabut.
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, async (cfg) => {
    const application = cfg.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    return cfg;
  });
};
