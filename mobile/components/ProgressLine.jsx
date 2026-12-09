import React from 'react';
import { StyleSheet, View } from 'react-native';
import { STATUS, posisi } from '../utils/status';

// Indikator jalur 5 titik: selesai = hijau tua, aktif = kuning, belum = putih.
export default function ProgressLine({ status }) {
  const aktif = posisi(status);

  return (
    <View style={styles.baris}>
      {STATUS.map((langkah, i) => (
        <React.Fragment key={langkah}>
          {i > 0 && <View style={styles.garis} />}
          <View
            style={[
              styles.titik,
              i < aktif ? styles.selesai : i === aktif ? styles.aktif : styles.belum,
            ]}
          />
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  titik: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  garis: { flex: 1, height: 1.5, backgroundColor: '#173A34', opacity: 0.55 },
  selesai: { backgroundColor: '#173A34', borderColor: '#173A34' },
  aktif: { backgroundColor: '#E9A200', borderColor: '#C98A00' },
  belum: { backgroundColor: '#FFFFFF', borderColor: '#173A34' },
});
