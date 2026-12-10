import React, { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  findNodeHandle,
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
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState('');
  // Alamat server API yang sedang dipakai (diturunkan dari Metro atau
  // disimpan manual). Bisa diubah langsung dari sini agar tidak jalan
  // buntu saat IP PC berubah sebelum sempat login.
  const [serverAktif, setServerAktif] = useState('');
  const [serverInput, setServerInput] = useState('');
  const [tampilServer, setTampilServer] = useState(false);
  const scrollRef = useRef(null);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const fokusRef = useRef(null);

  // Layout login terkunci space-between: saat keyboard tinggi membuka,
  // field di kartu bawah tertutup karena halaman mentok dan tidak
  // otomatis bergeser. Gulir tepat ke field yang sedang diketik setelah
  // inset keyboard diterapkan (event keyboardDidShow), bukan hanya
  // sesaat setelah fokus.
  function gulirKeField(jeda = 650) {
    setTimeout(() => {
      const field = fokusRef.current;
      const scr = scrollRef.current;
      if (!field || !scr) return;
      try {
        field.measureLayout(findNodeHandle(scr), (_x, y) => {
          scr.scrollTo({ y: Math.max(0, y - 110), animated: true });
        }, () => scr.scrollToEnd({ animated: true }));
      } catch (e) {
        scr.scrollToEnd({ animated: true });
      }
    }, jeda);
  }

  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => gulirKeField(150));
    return () => sub.remove();
  }, []);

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
      behavior="padding"
    >
    <ScrollView
      ref={scrollRef}
      contentContainerStyle={[
        styles.isi,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 20 },
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets={false}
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
          ref={usernameRef}
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          onFocus={() => { fokusRef.current = usernameRef.current; gulirKeField(); }}
          placeholder="contoh: operator.dinas"
          placeholderTextColor="#8A978F"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.kotakPassword}>
          <TextInput
            ref={passwordRef}
            style={styles.inputDalamPassword}
            value={password}
            onChangeText={setPassword}
            onFocus={() => { fokusRef.current = passwordRef.current; gulirKeField(); }}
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

      </View>
    </ScrollView>

    {/* Tombol Server di kanan atas: editor dibuka sebagai modal agar
        tidak tertutup keyboard (field lama di dasar kartu selalu
        berada di balik keyboard di layar pendek). */}
    <TouchableOpacity
      style={[styles.tombolServerAtas, { top: insets.top + 12 }]}
      onPress={() => {
        setServerInput(serverAktif);
        setTampilServer(true);
      }}
      accessibilityRole="button"
      accessibilityLabel="Ubah alamat server API"
    >
      <Ionicons name="server-outline" size={15} color="#FFFFFF" />
      <Text style={styles.teksTombolServerAtas}>Server</Text>
    </TouchableOpacity>

    <Modal
      visible={tampilServer}
      transparent
      animationType="fade"
      onRequestClose={() => setTampilServer(false)}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.latarModalServer}
      >
        <View style={styles.kartuModalServer}>
          <View style={styles.kepalaModalServer}>
            <View style={styles.lingkaranModalServer}>
              <Ionicons name="server-outline" size={20} color="#8A5F00" />
            </View>
            <View style={styles.teksKepalaModalServer}>
              <Text style={styles.judulModalServer}>Alamat Server API</Text>
              <Text style={styles.subModalServer}>Saat ini: {serverAktif || '...'}</Text>
            </View>
            <TouchableOpacity
              onPress={() => setTampilServer(false)}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
              style={styles.tombolTutupModal}
            >
              <Ionicons name="close" size={18} color="#173A34" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Alamat server API</Text>
          <TextInput
            style={styles.input}
            value={serverInput}
            onChangeText={setServerInput}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="http://192.168.100.18:8000/api"
            placeholderTextColor="#8A978F"
            autoFocus
          />
          <Text style={styles.petunjukModalServer}>
            HP dan komputer harus berada di jaringan Wi‑Fi yang sama dengan alamat ini.
          </Text>

          <View style={styles.barisTombolModalServer}>
            <TouchableOpacity
              style={[styles.tombolModalServer, styles.tombolModalBatal]}
              onPress={() => setTampilServer(false)}
              accessibilityRole="button"
              accessibilityLabel="Batal"
            >
              <Text style={styles.teksTombolModalBatal}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tombolModalServer, styles.tombolModalSimpan]}
              onPress={simpanServer}
              accessibilityRole="button"
              accessibilityLabel="Simpan server"
            >
              <Text style={styles.teksTombolModalSimpan}>Simpan server</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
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
  // Tanpa space-between: form mengalir setelah brand (marginTop form)
  // agar konten selalu bisa di-scroll saat keyboard membuka, bukan
  // terpaku mentok ke dasar layar yang tertutup keyboard.
  isi: { flexGrow: 1, padding: 24 },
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
  tombolServerAtas: {
    position: 'absolute',
    right: 16,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  teksTombolServerAtas: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  latarModalServer: {
    flex: 1,
    backgroundColor: 'rgba(26, 42, 38, 0.55)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  kartuModalServer: {
    backgroundColor: '#FFFEFB',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 18,
    padding: 22,
  },
  kepalaModalServer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  lingkaranModalServer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FBF0D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teksKepalaModalServer: { flex: 1 },
  judulModalServer: { color: '#173A34', fontSize: 16, fontWeight: '800' },
  subModalServer: { color: '#5F6D68', fontSize: 11.5, marginTop: 2 },
  tombolTutupModal: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEF3F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  petunjukModalServer: { color: '#5F6D68', fontSize: 11.5, lineHeight: 16, marginTop: 8 },
  barisTombolModalServer: { flexDirection: 'row', gap: 10, marginTop: 18 },
  tombolModalServer: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tombolModalBatal: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#173A34' },
  teksTombolModalBatal: { color: '#173A34', fontWeight: '700', fontSize: 13.5 },
  tombolModalSimpan: { backgroundColor: '#173A34' },
  teksTombolModalSimpan: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
});
