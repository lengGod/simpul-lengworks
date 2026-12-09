import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getApiUrl, simpanApiUrl } from '../services/api';
import { LABEL } from '../utils/status';

export default function AkunScreen() {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState('');

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  async function simpan() {
    if (!/^https?:\/\//.test(url)) {
      Alert.alert('Alamat tidak valid', 'Gunakan http:// atau https:// di awal alamat.');
      return;
    }
    await simpanApiUrl(url.trim());
    Alert.alert('Tersimpan', 'Alamat API akan dipakai pada permintaan berikutnya.');
  }

  return (
    <ScrollView style={styles.layar} contentContainerStyle={[styles.isi, { paddingTop: insets.top + 24 }]}>
      <Text style={styles.judul}>Akun</Text>

      <View style={styles.kartu}>
        <Text style={styles.label}>Nama</Text>
        <Text style={styles.nilai}>{user?.nama}</Text>
        <Text style={styles.label}>Username</Text>
        <Text style={styles.nilai}>{user?.username}</Text>
        <Text style={styles.label}>Peran</Text>
        <Text style={styles.nilai}>{LABEL[user?.peran] || user?.peran}</Text>
        <Text style={styles.label}>Perangkat daerah</Text>
        <Text style={styles.nilai}>{user?.perangkat_daerah || '-'}</Text>
      </View>

      <View style={styles.kartu}>
        <Text style={styles.judulKartu}>Alamat server API</Text>
        <Text style={styles.petunjuk}>Ubah tanpa mengubah kode. Pakai IP komputer/server yang sama dengan jaringan ponsel.</Text>
        <TextInput style={styles.input} value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} />
        <TouchableOpacity style={styles.tombolSimpan} onPress={simpan}>
          <Text style={styles.teksSimpan}>Simpan alamat</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.tombolKeluar} onPress={logout}>
        <Text style={styles.teksKeluar}>Keluar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#F7F4EC' },
  isi: { padding: 18, paddingTop: 24, paddingBottom: 40 },
  judul: { fontSize: 26, fontWeight: '800', color: '#173A34', marginBottom: 16 },
  kartu: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 14, padding: 16, marginBottom: 16 },
  judulKartu: { fontSize: 17, fontWeight: '800', color: '#173A34', marginBottom: 8 },
  label: { fontSize: 11, fontWeight: '700', color: '#5F6D68', marginTop: 10 },
  nilai: { fontSize: 14, color: '#1E2A26', fontWeight: '600', marginTop: 2 },
  petunjuk: { color: '#5F6D68', fontSize: 12, lineHeight: 17, marginBottom: 10 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, padding: 12, fontSize: 13 },
  tombolSimpan: { backgroundColor: '#173A34', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  teksSimpan: { color: '#fff', fontWeight: '700' },
  tombolKeluar: { borderWidth: 1.5, borderColor: '#A43737', borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  teksKeluar: { color: '#A43737', fontWeight: '700' },
});
