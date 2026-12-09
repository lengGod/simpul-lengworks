import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Modal konfirmasi bertema (padanan Alert bawaan dengan tampilan aplikasi).
// Dipakai untuk aksi yang perlu persetujuan eksplisit, misalnya hapus
// permintaan oleh operator. Pola visual sama dengan ModalKeluar.
export default function ModalKonfirmasi({
  visible,
  onBatal,
  onYa,
  judul,
  sub,
  isi,
  ikon = 'trash-outline',
  labelBatal = 'Batal',
  labelYa = 'Ya, hapus',
  warnaYa = '#B23A3A',
  warnaIkon = '#B23A3A',
  latarIkon = '#F9E3E3',
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onBatal}>
      <View style={styles.latar}>
        <View style={styles.kartu}>
          <View style={styles.kepala}>
            <View style={[styles.lingkaranIkon, { backgroundColor: latarIkon }]}>
              <Ionicons name={ikon} size={22} color={warnaIkon} />
            </View>
            <View style={styles.teksKepala}>
              <Text style={styles.judul}>{judul}</Text>
              {sub ? <Text style={styles.sub}>{sub}</Text> : null}
            </View>
          </View>

          {isi ? <Text style={styles.isi}>{isi}</Text> : null}

          <View style={styles.tombolBaris}>
            <TouchableOpacity
              style={[styles.tombol, styles.tombolBatal]}
              onPress={onBatal}
              accessibilityRole="button"
              accessibilityLabel={labelBatal}
            >
              <Text style={styles.teksBatal}>{labelBatal}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tombol, { backgroundColor: warnaYa }]}
              onPress={onYa}
              accessibilityRole="button"
              accessibilityLabel={labelYa}
            >
              <Ionicons name={ikon} size={16} color="#FFFFFF" />
              <Text style={styles.teksYa}>{labelYa}</Text>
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
  teksYa: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
