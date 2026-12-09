import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Modal konfirmasi keluar — padanan modal logout di web.
// Kartu putih berborder tema dengan ikon, penjelasan, Batal/Ya keluar.
export default function ModalKeluar({ visible, onBatal, onYaKeluar }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onBatal}>
      <View style={styles.latar}>
        <View style={styles.kartu}>
          <View style={styles.kepala}>
            <View style={styles.lingkaranIkon}>
              <Ionicons name="log-out-outline" size={22} color="#8A5F00" />
            </View>
            <View style={styles.teksKepala}>
              <Text style={styles.judul}>Keluar dari Simpul?</Text>
              <Text style={styles.sub}>Sesi Anda akan diakhiri di perangkat ini.</Text>
            </View>
          </View>

          <Text style={styles.isi}>
            Data permintaan yang belum selesai tetap tersimpan dan dapat dilanjutkan kapan saja setelah masuk kembali.
          </Text>

          <View style={styles.tombolBaris}>
            <TouchableOpacity
              style={[styles.tombol, styles.tombolBatal]}
              onPress={onBatal}
              accessibilityRole="button"
              accessibilityLabel="Batal keluar"
            >
              <Text style={styles.teksBatal}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tombol, styles.tombolYa]}
              onPress={onYaKeluar}
              accessibilityRole="button"
              accessibilityLabel="Ya, keluar"
            >
              <Ionicons name="log-out-outline" size={16} color="#FFFFFF" />
              <Text style={styles.teksYa}>Ya, keluar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  latar: {
    flex: 1,
    backgroundColor: 'rgba(26, 42, 38, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  kartu: {
    backgroundColor: '#FFFEFB',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 18,
    padding: 22,
    shadowColor: '#173A34',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  kepala: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  lingkaranIkon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FBF0D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teksKepala: { flex: 1 },
  judul: { color: '#173A34', fontSize: 17, fontWeight: '800' },
  sub: { color: '#5F6D68', fontSize: 12, marginTop: 2 },
  isi: { color: '#26332E', fontSize: 13, lineHeight: 19, marginTop: 16 },
  tombolBaris: { flexDirection: 'row', gap: 10, marginTop: 20 },
  tombol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 12,
    paddingVertical: 13,
  },
  tombolBatal: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#173A34' },
  teksBatal: { color: '#173A34', fontWeight: '700', fontSize: 14 },
  tombolYa: { backgroundColor: '#B23A3A' },
  teksYa: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
