import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [galat, setGalat] = useState('');

  async function masuk() {
    if (!username.trim() || !password) {
      setGalat('Username dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setGalat('');
    try {
      await login(username.trim(), password);
    } catch (error) {
      setGalat(error.detail || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.layar, { paddingTop: Math.max(54, insets.top + 26) }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.brand}>
        <Text style={styles.logo}>Simpul</Text>
        <Text style={styles.tagline}>Diskominfo</Text>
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
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
        />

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#173A34', justifyContent: 'space-between', padding: 24, paddingTop: 70 },
  brand: { alignItems: 'flex-start' },
  logo: { color: '#fff', fontSize: 38, fontWeight: '800' },
  tagline: { color: '#B9C8C2', fontSize: 13, marginTop: 6 },
  form: {
    backgroundColor: '#F7F4EC',
    borderRadius: 16,
    padding: 22,
    marginBottom: 20,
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
  },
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
});
