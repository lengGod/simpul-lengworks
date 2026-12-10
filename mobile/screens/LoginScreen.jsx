import React, { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Keyboard,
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

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [tampilkanPassword, setTampilkanPassword] = useState(false);
  const scrollRef = useRef(null);

  // Field alamat server berada di bagian bawah kartu; saat dibuka atau
  // difokuskan, gulir ke bawah agar selalu terlihat di atas keyboard.
  function gulirKeBawah(jeda = 650) {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, jeda);
  }
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState('');
  // Alamat server API yang sedang dipakai (diturunkan dari Metro atau
  // disimpan manual). Bisa diubah langsung dari sini agar tidak jalan
  // buntu saat IP PC berubah sebelum sempat login.
  const [serverAktif, setServerAktif] = useState('');
  const [serverInput, setServerInput] = useState('');
  const [tampilServer, setTampilServer] = useState(false);

  // Setelah keyboard benar-benar muncul (inset keyboard sudah diterapkan),
  // gulir lagi ke bawah — scroll saat fokus saja kalah cepat dari animasi
  // keyboard sehingga field server di dasar kartu tetap tertutup di
  // sebagian perangkat.
  useEffect(() => {
    if (!tampilServer) return;
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    });
    return () => sub.remove();
  }, [tampilServer]);

  useEffect(() => {
    getApiUrl().then((url) => {
      setServerAktif(url);
      setServerInput(url);
    });
  }, []);

  async function simpanServer() {
    if (!/^https?:\/\//.test(serverInput.trim())) {
      flashGagal('Alamat tidak valid', 'Gunakan http:// atau https:// di awal alamat.');
      return;
    }
    const bersih = serverInput.trim().replace(/\/$/, '');
    await simpanApiUrl(bersih);
    setServerAktif(bersih);
    setTampilServer(false);
    flashBerhasil('Alamat server disimpan. Coba masuk lagi.');
  }

  async function masuk() {
    if (!username.trim() || !password) {
      setGalat('Username dan password wajib diisi.');
      flashGagal('Periksa kembali input Anda', 'Username dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setGalat('');
    try {
      const userBaru = await login(username.trim(), password);
      flashBerhasil(userBaru?.nama ? `Selamat datang, ${userBaru.nama}.` : 'Selamat datang.');
    } catch (error) {
      const pesan = error.detail || error.message;
      setGalat(pesan);
      flashGagal('Gagal masuk', pesan);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ImageBackground source={require('../assets/login-bg.png')} style={styles.latar} resizeMode="cover">
    <KeyboardAvoidingView
      style={styles.layar}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        styles.isi,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets={true}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brand}>
        <Image source={require('../assets/icon.png')} style={styles.logoAplikasi} />
        <Text style={styles.logo}>Simpul</Text>
        <Text style={styles.tagline}>Diskominfo</Text>
        <Text style={styles.sambutan}>Selamat datang</Text>
        <Text style={styles.pengenalan}>
          Simpul membantu perangkat daerah mengajukan permintaan pembuatan dan perbaikan aplikasi,
          lalu memantau status pengerjaannya sampai selesai — semua dari satu aplikasi.
        </Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.judul}>Masuk</Text>
        <Text style={styles.petunjuk}>Gunakan akun uji fiktif.</Text>

        <Text style={styles.label}>Username atau email</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="contoh: operator.dinas"
          placeholderTextColor="#8A978F"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.kotakPassword}>
          <TextInput
            style={styles.inputDalamPassword}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor="#8A978F"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry={!tampilkanPassword}
          />
          <TouchableOpacity
            style={styles.tombolMata}
            onPress={() => setTampilkanPassword(!tampilkanPassword)}
            accessibilityRole="button"
            accessibilityLabel={tampilkanPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            <Ionicons name={tampilkanPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#173A34" />
          </TouchableOpacity>
        </View>

        {galat ? <Text style={styles.galat}>{galat}</Text> : null}

        <TouchableOpacity style={styles.tombol} onPress={masuk} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.teksTombol}>Masuk</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.kaki}>Akun uji: admin / Admin#2026{'\n'}dev1 / Dev#2026 · operator.dinas / Operator#2026</Text>

        {tampilServer && (
          <>
            <Text style={styles.label}>Alamat server API</Text>
            <TextInput
              style={styles.input}
              value={serverInput}
              onChangeText={setServerInput}
              onFocus={gulirKeBawah}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="http://192.168.100.18:8000/api"
            />
            <TouchableOpacity style={styles.tombolServer} onPress={simpanServer}>
              <Text style={styles.teksTombolServer}>Simpan server</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={styles.barisServer}
          onPress={() => {
            setServerInput(serverAktif);
            setTampilServer(!tampilServer);
            if (!tampilServer) gulirKeBawah();
          }}
          accessibilityRole="button"
          accessibilityLabel="Ubah alamat server API"
        >
          <Text style={styles.teksServer} numberOfLines={1}>Server: {serverAktif || '...'}</Text>
          <Text style={styles.tautanUbah}>{tampilServer ? 'Tutup' : 'Ubah'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  latar: { flex: 1, backgroundColor: '#173A34' },
  layar: { flex: 1 },
  // Bisa di-scroll: di layar tinggi/pixel tampil sama seperti sebelumnya
  // (brand di atas, form di bawah), di layar pendek atau font sistem
  // besar konten menggeser ke atas alih-alih saling menumpuk.
  isi: { flexGrow: 1, justifyContent: 'space-between', padding: 24 },
  brand: { alignItems: 'center' },
  logoAplikasi: {
    width: 84,
    height: 84,
    borderRadius: 22,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  logo: { color: '#fff', fontSize: 38, fontWeight: '800', textAlign: 'center' },
  tagline: { color: '#B9C8C2', fontSize: 13, marginTop: 6, textAlign: 'center' },
  sambutan: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 22, textAlign: 'center' },
  pengenalan: {
    color: '#CFE0D8',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    paddingHorizontal: 12,
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#F7F4EC',
    borderRadius: 16,
    padding: 22,
    marginBottom: 20,
    marginTop: 24,
  },
  judul: { fontSize: 26, fontWeight: '800', color: '#173A34' },
  petunjuk: { fontSize: 12, color: '#5F6D68', marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '700', color: '#33433E', marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    // Warna teks eksplisit: tanpa ini, di perangkat mode gelap sistem
    // teks ketik bisa putih di atas field putih (tampak transparan).
    color: '#1E2A26',
  },
  kotakPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  inputDalamPassword: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: '#1E2A26',
  },
  tombolMata: { padding: 6 },
  galat: { color: '#A43737', fontSize: 12, marginTop: 12 },
  tombol: {
    backgroundColor: '#E9A200',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  teksTombol: { color: '#fff', fontWeight: '700', fontSize: 15 },
  kaki: { color: '#5F6D68', fontSize: 11, marginTop: 18, lineHeight: 17 },
  tombolServer: {
    backgroundColor: '#173A34',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 12,
  },
  teksTombolServer: { color: '#fff', fontWeight: '700', fontSize: 13 },
  barisServer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  teksServer: { flexShrink: 1, color: '#5F6D68', fontSize: 11 },
  tautanUbah: { color: '#8A5F00', fontSize: 11, fontWeight: '800' },
});
