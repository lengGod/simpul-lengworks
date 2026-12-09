import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

// Skeleton loading untuk seluruh aplikasi: balok abu bertema dengan
// denyut opacity halus, disusun mengikuti bentuk konten asli tiap layar
// agar peralihan loading -> data tidak melompat. Dipakai saat data
// pertama kali dimuat; saat data lama sudah ada di layar, data lama
// tetap ditampilkan (stale-while-revalidate) tanpa skeleton.
export function Balok({ style }) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const animasi = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    animasi.start();
    return () => animasi.stop();
  }, [opacity]);

  return <Animated.View style={[styles.balok, style, { opacity }]} />;
}

// Tiruan kartu permintaan di daftar.
export function SkeletonDaftar() {
  return (
    <View style={styles.wadahDaftar}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[styles.kartu, styles.kartuDaftar]}>
          <View style={styles.baris}>
            <Balok style={styles.balokNomor} />
            <Balok style={styles.balokLencana} />
          </View>
          <Balok style={[styles.balokJudul, styles.lebar80]} />
          <Balok style={[styles.balokJudul, styles.lebar60]} />
          <Balok style={styles.balokProgres} />
          <Balok style={[styles.balokCatatan, styles.lebar70]} />
        </View>
      ))}
    </View>
  );
}

// Tiruan layar detail: meta, judul, kartu posisi, dan kartu kebutuhan.
export function SkeletonDetail() {
  return (
    <View>
      <Balok style={styles.balokMeta} />
      <Balok style={[styles.balokJudulBesar, styles.lebar80]} />
      <Balok style={[styles.balokJudulBesar, styles.lebar60]} />

      <View style={styles.kartu}>
        <Balok style={styles.balokLabel} />
        <Balok style={styles.balokProgres} />
        <View style={styles.barisLangkah}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Balok key={i} style={styles.balokLangkah} />
          ))}
        </View>
      </View>

      <View style={styles.kartu}>
        <Balok style={styles.balokKepalaKartu} />
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={styles.barisIsi}>
            <Balok style={styles.balokKunci} />
            <Balok style={styles.balokNilai} />
          </View>
        ))}
        <Balok style={styles.balokParagraf} />
        <Balok style={[styles.balokParagraf, styles.lebar70]} />
      </View>
    </View>
  );
}

// Tiruan formulir ajukan/ubah saat data lama sedang dimuat (mode ubah).
export function SkeletonFormulir() {
  return (
    <View style={styles.kartu}>
      <Balok style={styles.balokLabel} />
      <Balok style={styles.balokInput} />
      <Balok style={[styles.balokLabel, styles.marginAtas]} />
      <Balok style={styles.balokPilihan} />
      <Balok style={[styles.balokLabel, styles.marginAtas]} />
      <Balok style={styles.balokInput} />
      <Balok style={[styles.balokLabel, styles.marginAtas]} />
      <Balok style={styles.balokTextarea} />
    </View>
  );
}

const styles = StyleSheet.create({
  balok: { backgroundColor: '#E4DECF', borderRadius: 6 },
  wadahDaftar: { padding: 16, gap: 12 },
  kartuDaftar: { marginTop: 0 },
  kartu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 14,
    padding: 16,
    marginTop: 16,
  },
  baris: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balokNomor: { width: 96, height: 12 },
  balokLencana: { width: 68, height: 20, borderRadius: 10 },
  balokJudul: { height: 15, marginTop: 12 },
  balokCatatan: { height: 11, marginTop: 12 },
  balokProgres: { height: 10, borderRadius: 5, marginTop: 14 },
  balokMeta: { width: '45%', height: 11 },
  balokJudulBesar: { height: 22, marginTop: 10 },
  balokLabel: { width: '32%', height: 11 },
  balokKepalaKartu: { width: '42%', height: 16, marginBottom: 16 },
  barisLangkah: { flexDirection: 'row', gap: 8, marginTop: 10 },
  balokLangkah: { flex: 1, height: 9 },
  barisIsi: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  balokKunci: { width: '26%', height: 12 },
  balokNilai: { width: '52%', height: 12 },
  balokParagraf: { height: 12, marginTop: 12 },
  balokInput: { height: 48, borderRadius: 10, marginTop: 8 },
  balokPilihan: { height: 58, borderRadius: 12, marginTop: 8 },
  balokTextarea: { height: 110, borderRadius: 10, marginTop: 8 },
  marginAtas: { marginTop: 18 },
  lebar80: { width: '80%' },
  lebar70: { width: '70%' },
  lebar60: { width: '60%' },
});
