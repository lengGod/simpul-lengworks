import React from 'react';
import { ActivityIndicator, Image, ImageBackground, StyleSheet, Text, View } from 'react-native';

// Splash di dalam aplikasi: tampil selama sesi diperiksa (Root belum siap).
// Sengaja dibuat semulus mungkin dengan splash native (motif + nama yang sama)
// agar di build standalone transisinya tidak terlihat putus, dan di Expo Go
// logo aplikasi tetap muncul (splash native Expo Go tidak bisa diganti).
export default function SplashLayar() {
  return (
    <ImageBackground source={require('../assets/login-bg.png')} style={styles.latar} resizeMode="cover">
      <View style={styles.isi}>
        <Image source={require('../assets/icon.png')} style={styles.logoAplikasi} />
        <Text style={styles.nama}>Simpul</Text>
        <Text style={styles.keterangan}>Diskominfo</Text>
        <ActivityIndicator color="#E9A200" style={styles.indikator} />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  latar: { flex: 1, backgroundColor: '#173A34' },
  isi: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  logoAplikasi: {
    width: 96,
    height: 96,
    borderRadius: 24,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  nama: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginTop: 20 },
  keterangan: { color: '#B9C8C2', fontSize: 13, marginTop: 6 },
  indikator: { marginTop: 28 },
});
