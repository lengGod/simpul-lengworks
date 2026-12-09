import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { TOKEN_KEY } from '../config';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [siap, setSiap] = useState(false);

  // Saat aplikasi dibuka, cek apakah token tersimpan masih berlaku.
  useEffect(() => {
    (async () => {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (token) {
        try {
          const hasil = await api.me();
          setUser(hasil.data);
        } catch (error) {
          // Status 0 = gagal jaringan (mis. IP PC berubah); token mungkin
          // masih berlaku, jadi jangan dihapus agar sesi pulih setelah
          // alamat API diperbaiki. Hapus hanya bila server menolak (4xx).
          if (error.status !== 0) {
            await SecureStore.deleteItemAsync(TOKEN_KEY);
          }
        }
      }
      setSiap(true);
    })();
  }, []);

  const login = useCallback(async (username, password) => {
    const hasil = await api.login(username, password);
    await SecureStore.setItemAsync(TOKEN_KEY, hasil.data.token);
    setUser(hasil.data.user);
    return hasil.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch (error) {
      // Tetap hapus token lokal walaupun server gagal dihubungi.
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, siap, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
