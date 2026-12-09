import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { daftarFlash } from '../utils/flash';

const GAYA = {
  success: { latarIkon: '#2E7D4F', ikon: 'checkmark' },
  warning: { latarIkon: '#C98A00', ikon: 'alert' },
  error: { latarIkon: '#B23A3A', ikon: 'close' },
};

// Kartu flash melayang di bawah bar status: ikon lingkaran berwarna sesuai
// jenis pesan, judul dan isi teks, muncul dengan geseran halus lalu
// hilang sendiri (bisa juga diketuk untuk menutup lebih cepat).
export default function FlashMessage() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  function tutup() {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setData(null));
  }

  useEffect(() => {
    return daftarFlash((item) => {
      setData(item);
      anim.setValue(0);
      Animated.timing(anim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(tutup, item.tipe === 'error' ? 4500 : 3500);
    });
  }, [anim]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!data) return null;

  const gaya = GAYA[data.tipe] || GAYA.success;

  return (
    <View pointerEvents="box-none" style={[styles.wadah, { top: insets.top + 12 }]}>
      <Animated.View
        style={[
          styles.kartu,
          {
            opacity: anim,
            transform: [
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-18, 0] }) },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.isi}
          onPress={tutup}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Tutup pesan"
        >
          <View style={[styles.lingkaranIkon, { backgroundColor: gaya.latarIkon }]}>
            <Ionicons name={gaya.ikon} size={18} color="#FFFFFF" />
          </View>
          <View style={styles.teksKartu}>
            <Text style={styles.judul}>{data.judul}</Text>
            <Text style={styles.pesan}>{data.pesan}</Text>
          </View>
          <Ionicons name="close" size={18} color="#8A978F" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wadah: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
    elevation: 999,
  },
  kartu: {
    width: '88%',
    maxWidth: 380,
    backgroundColor: '#FFFEFB',
    borderWidth: 1.5,
    borderColor: '#173A34',
    borderRadius: 16,
    shadowColor: '#173A34',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  isi: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  lingkaranIkon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teksKartu: { flex: 1 },
  judul: { color: '#173A34', fontSize: 15, fontWeight: '800' },
  pesan: { color: '#5F6D68', fontSize: 12.5, lineHeight: 17, marginTop: 2 },
});
