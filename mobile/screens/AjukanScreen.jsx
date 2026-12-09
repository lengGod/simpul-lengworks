import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../services/api';
import { LABEL } from '../utils/status';

const JENIS = ['aplikasi_baru', 'pengembangan_fitur', 'perbaikan_bug'];

export default function AjukanScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [judul, setJudul] = useState('');
  const [jenis, setJenis] = useState('aplikasi_baru');
  const [deskripsi, setDeskripsi] = useState('');
  const [target, setTarget] = useState('');
  const [loading, setLoading] = useState(false);

  async function kirim() {
    if (!judul.trim() || deskripsi.trim().length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(target)) {
      Alert.alert('Periksa input', 'Judul, deskripsi minimal 10 karakter, dan target tanggal YYYY-MM-DD wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const hasil = await api.buat({
        judul: judul.trim(),
        jenis,
        deskripsi: deskripsi.trim(),
        target_tanggal: target,
      });
      Alert.alert('Berhasil', `Permintaan ${hasil.data.nomor} diajukan.`, [
        { text: 'Lihat detail', onPress: () => navigation.navigate('Detail', { id: hasil.data.id }) },
        { text: 'Selesai' },
      ]);
      setJudul('');
      setDeskripsi('');
      setTarget('');
    } catch (error) {
      Alert.alert('Gagal', error.detail || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.layar} contentContainerStyle={[styles.isi, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.judul}>Ajukan baru</Text>
      <Text style={styles.petunjuk}>Permintaan tersimpan dengan status Diajukan.</Text>

      <Text style={styles.label}>Judul</Text>
      <TextInput style={styles.input} value={judul} onChangeText={setJudul} placeholder="Judul permintaan" />

      <Text style={styles.label}>Jenis</Text>
      <View style={styles.jenis}>
        {JENIS.map((j) => (
          <TouchableOpacity
            key={j}
            style={[styles.pilihan, jenis === j && styles.pilihanAktif]}
            onPress={() => setJenis(j)}
          >
            <Text style={[styles.teksPilihan, jenis === j && styles.teksPilihanAktif]}>{LABEL[j]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Deskripsi kebutuhan</Text>
      <TextInput
        style={[styles.input, styles.textarea]}
        value={deskripsi}
        onChangeText={setDeskripsi}
        placeholder="Jelaskan kebutuhan..."
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Text style={styles.label}>Target waktu (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={target}
        onChangeText={setTarget}
        placeholder="2027-03-01"
        keyboardType="numbers-and-punctuation"
      />

      <TouchableOpacity style={styles.tombol} onPress={kirim} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.teksTombol}>Kirim permintaan</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#F7F4EC' },
  isi: { padding: 18, paddingTop: 24, paddingBottom: 40 },
  judul: { fontSize: 26, fontWeight: '800', color: '#173A34' },
  petunjuk: { color: '#5F6D68', fontSize: 12, marginBottom: 18 },
  label: { fontSize: 11, fontWeight: '700', color: '#33433E', marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, padding: 12, fontSize: 14 },
  textarea: { minHeight: 100 },
  jenis: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pilihan: { borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  pilihanAktif: { backgroundColor: '#173A34' },
  teksPilihan: { color: '#173A34', fontSize: 12, fontWeight: '700' },
  teksPilihanAktif: { color: '#fff' },
  tombol: { backgroundColor: '#E9A200', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  teksTombol: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
