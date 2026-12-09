import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getApiUrl, simpanApiUrl } from '../services/api';
import { flashBerhasil, flashGagal } from '../utils/flash';
import ModalKeluar from '../components/ModalKeluar';
import { LABEL } from '../utils/status';

function inisial(nama = '') {
  return nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join('') || '?';
}

function BarisProfil({ ikon, label, nilai }) {
  return (
    <View style={styles.barisProfil}>
      <View style={styles.barisIkon}>
        <Ionicons name={ikon} size={17} color="#173A34" />
      </View>
      <View style={styles.barisTeks}>
        <Text style={styles.labelBaris}>{label}</Text>
        <Text style={styles.nilaiBaris}>{nilai}</Text>
      </View>
    </View>
  );
}

export default function AkunScreen() {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [tampilKonfirmasiKeluar, setTampilKonfirmasiKeluar] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    getApiUrl().then(setUrl);
  }, []);

  async function simpan() {
    if (!/^https?:\/\//.test(url)) {
      flashGagal('Alamat tidak valid', 'Gunakan http:// atau https:// di awal alamat.');
      return;
    }
    await simpanApiUrl(url.trim());
    flashBerhasil('Alamat API akan dipakai pada permintaan berikutnya.');
  }

  async function keluar() {
    await logout();
    flashBerhasil('Anda telah keluar.');
  }

  return (
    <KeyboardAvoidingView style={styles.layar} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Text style={styles.judulHeader}>Akun</Text>
        <Text style={styles.subHeader}>Profil dan pengaturan aplikasi Anda.</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.isi}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        <View style={styles.kartu}>
          <View style={styles.kepalaProfil}>
            <View style={styles.avatar}>
              <Text style={styles.teksAvatar}>{inisial(user?.nama)}</Text>
            </View>
            <View style={styles.teksProfil}>
              <Text style={styles.namaProfil}>{user?.nama}</Text>
              <View style={styles.lencanaPeran}>
                <Text style={styles.teksPeran}>{LABEL[user?.peran] || user?.peran}</Text>
              </View>
            </View>
          </View>

          <View style={styles.pemisah} />

          <BarisProfil ikon="at-outline" label="Username" nilai={user?.username || '-'} />
          <BarisProfil
            ikon="business-outline"
            label="Perangkat daerah"
            nilai={user?.perangkat_daerah || '-'}
          />
        </View>

        <View style={styles.kartu}>
          <View style={styles.judulKartuBaris}>
            <Ionicons name="server-outline" size={17} color="#C98A00" />
            <Text style={styles.judulKartu}>Alamat Server API</Text>
          </View>
          <Text style={styles.petunjuk}>
            Ubah tanpa mengubah kode. Pakai IP komputer/server yang sama dengan jaringan ponsel.
          </Text>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://192.168.1.10:8000/api"
          />
          <TouchableOpacity style={styles.tombolSimpan} onPress={simpan}>
            <Ionicons name="save-outline" size={16} color="#FFFFFF" />
            <Text style={styles.teksSimpan}>Simpan alamat</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.tombolKeluar}
          onPress={() => setTampilKonfirmasiKeluar(true)}
          accessibilityRole="button"
          accessibilityLabel="Keluar dari aplikasi"
        >
          <Ionicons name="log-out-outline" size={18} color="#B23A3A" />
          <Text style={styles.teksKeluar}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>

      <ModalKeluar
        visible={tampilKonfirmasiKeluar}
        onBatal={() => setTampilKonfirmasiKeluar(false)}
        onYaKeluar={async () => {
          setTampilKonfirmasiKeluar(false);
          await keluar();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#F7F4EC' },
  header: { backgroundColor: '#173A34', paddingHorizontal: 20, paddingBottom: 18 },
  judulHeader: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
  subHeader: { color: '#B9C8C2', fontSize: 12, marginTop: 4 },
  isi: { padding: 16, paddingBottom: 36 },
  kartu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },
  kepalaProfil: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#E9A200',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teksAvatar: { color: '#173A34', fontSize: 19, fontWeight: '800' },
  teksProfil: { flex: 1 },
  namaProfil: { color: '#173A34', fontSize: 17, fontWeight: '800' },
  lencanaPeran: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8EBC8',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 5,
  },
  teksPeran: { color: '#8A5F00', fontSize: 11, fontWeight: '700' },
  pemisah: { height: 1.5, backgroundColor: '#EFE9DC', marginVertical: 16 },
  barisProfil: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  barisIkon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF3F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  barisTeks: { flex: 1 },
  labelBaris: { fontSize: 10.5, fontWeight: '700', color: '#5F6D68', textTransform: 'uppercase', letterSpacing: 0.5 },
  nilaiBaris: { fontSize: 13.5, fontWeight: '600', color: '#1E2A26', marginTop: 2 },
  judulKartuBaris: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  judulKartu: { fontSize: 16, fontWeight: '800', color: '#173A34' },
  petunjuk: { color: '#5F6D68', fontSize: 12, lineHeight: 17, marginBottom: 10 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#173A34', borderRadius: 10, padding: 12, fontSize: 13 },
  tombolSimpan: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E9A200',
    borderRadius: 12,
    paddingVertical: 13,
    marginTop: 12,
  },
  teksSimpan: { color: '#fff', fontWeight: '700', fontSize: 14 },
  tombolKeluar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#B23A3A',
    borderRadius: 12,
    paddingVertical: 14,
  },
  teksKeluar: { color: '#B23A3A', fontWeight: '700', fontSize: 14 },
});
