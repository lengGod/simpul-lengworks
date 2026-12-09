import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Tahan layar splash sampai sesi selesai diperiksa di Root (siap),
// agar transisi ke layar masuk/utama tidak berkedip.
SplashScreen.preventAutoHideAsync().catch(() => {});

import { AuthProvider, useAuth } from './context/AuthContext';
import FlashMessage from './components/FlashMessage';
import SplashLayar from './components/SplashLayar';
import LoginScreen from './screens/LoginScreen';
import DaftarScreen from './screens/DaftarScreen';
import DetailScreen from './screens/DetailScreen';
import AjukanScreen from './screens/AjukanScreen';
import AkunScreen from './screens/AkunScreen';

// JS stack (bukan native stack) agar perilaku pindah halaman seperti
// tab navigation: semua layar di stack tetap terpasang/hidup, perpindahan
// hanya mengganti tampilan secara instan tanpa layar dicabut (tidak ada
// kedipan blank putih di antaranya).
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Latar navigator disamakan krem halaman agar strip di belakang pil
// melayang menyatu tak terlihat; desain floatingnya sendiri tidak diubah.
const TemaNavigasi = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#F7F4EC' },
};

const IKON_TAB = {
  Permintaan: { biasa: 'folder-open-outline', aktif: 'folder-open' },
  'Ajukan baru': { biasa: 'add-circle-outline', aktif: 'add-circle' },
  Akun: { biasa: 'person-outline', aktif: 'person' },
};

/*
 * Tab bar kustom bergaya gelembung: lingkaran emas berisi ikon tab aktif
 * muncul keluar dari atas bar dan bergeser halus (spring) setiap tab
 * berubah. Ikon tab aktif di baris bawah disembunyikan karena sudah
 * tergantikan ikon di dalam gelembung.
 */
function TabBarGelembung({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const posisi = useRef(new Animated.Value(0)).current;
  const sudahLayout = useRef(false);
  const [lebar, setLebar] = useState(0);
  const jumlah = state.routes.length;

  useEffect(() => {
    if (!lebar) return;
    const lebarTab = lebar / jumlah;
    // useNativeDriver false dipertahankan konsisten agar node yang sama
    // tidak berpindah driver saat Fast Refresh (penyebab Render Error).
    try {
      Animated.spring(posisi, {
        toValue: lebarTab * state.index + lebarTab / 2,
        stiffness: 180,
        damping: 20,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    } catch (e) {
      // Fast Refresh mempertahankan Animated.Value dari kode lama yang
      // sempat memakai native driver; langsung tetapkan posisi akhirnya
      // agar tidak crash, animasi normal jalan lagi setelah reload penuh.
      posisi.setValue(lebarTab * state.index + lebarTab / 2);
    }
  }, [state.index, lebar, jumlah, posisi]);

  const ruteAktif = state.routes[state.index];

  return (
    <View
      style={[styles.tabBar, { paddingBottom: 10, marginBottom: Math.max(12, insets.bottom + 10) }]}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (!sudahLayout.current) {
          sudahLayout.current = true;
          const lebarTab = w / jumlah;
          posisi.setValue(lebarTab * state.index + lebarTab / 2);
        }
        setLebar(w);
      }}
    >
      <Animated.View style={[styles.latarGelembung, { transform: [{ translateX: posisi }] }]} />
      <Animated.View style={[styles.gelembung, { transform: [{ translateX: posisi }] }]}>
        <Ionicons name={IKON_TAB[ruteAktif.name].aktif} size={22} color="#FFFFFF" />
      </Animated.View>
      <View style={styles.tabRow}>
        {state.routes.map((route, index) => {
          const aktif = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!aktif && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };
          return (
            <Pressable
              key={route.key}
              style={styles.tab}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: aktif }}
              accessibilityLabel={route.name}
            >
              <Ionicons
                name={aktif ? IKON_TAB[route.name].aktif : IKON_TAB[route.name].biasa}
                size={24}
                color="#1E2A26"
                style={{ opacity: aktif ? 0 : 1 }}
              />
              <Text style={[styles.labelTab, aktif && styles.labelTabAktif]}>{route.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function TabUtama() {
  const { user } = useAuth();
  // Membuat permintaan hanya hak operator (backend menolak peran lain),
  // jadi tab Ajukan Baru hanya ditampilkan untuk operator.
  const bolehAjukan = user?.peran === 'operator';

  return (
    <Tab.Navigator
      detachInactiveScreens={false}
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBarGelembung {...props} />}
    >
      <Tab.Screen name="Permintaan" component={DaftarScreen} />
      {bolehAjukan && <Tab.Screen name="Ajukan baru" component={AjukanScreen} />}
      <Tab.Screen name="Akun" component={AkunScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, siap } = useAuth();
  const [splashSelesai, setSplashSelesai] = useState(false);

  // Splash ditampilkan minimal sesaat agar logo sempat terlihat bermerek,
  // baru disembunyikan setelah pemeriksaan sesi selesai.
  useEffect(() => {
    if (!siap) return;
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
      setSplashSelesai(true);
    }, 1000);
    return () => clearTimeout(timer);
  }, [siap]);

  if (!siap || !splashSelesai) {
    return <SplashLayar />;
  }

  return (
    <NavigationContainer theme={TemaNavigasi}>
      {/* Model tab navigation: tanpa animasi sama sekali, semua layar
          tetap terpasang seperti tab sehingga pindah halaman instan
          tanpa kedipan blank. Loading ditangani skeleton. */}
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
          cardStyleInterpolator: CardStyleInterpolators.forNoAnimation,
          cardStyle: { backgroundColor: '#F7F4EC' },
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Utama" component={TabUtama} />
            <Stack.Screen name="Detail" component={DetailScreen} />
            <Stack.Screen name="Ubah" component={AjukanScreen} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    // GestureHandlerRootView wajib untuk JS stack navigator (@react-navigation/stack).
    <GestureHandlerRootView style={styles.akar}>
      <SafeAreaProvider>
        <AuthProvider>
          <View style={styles.akar}>
            <Root />
          </View>
          <FlashMessage />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  akar: { flex: 1, backgroundColor: '#F7F4EC' },
  muat: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F4EC' },
  // Container navigasi melayang (floating pill) TANPA outline:
  // hanya latar putih lembut, sudut membulat penuh, dan bayangan.
  tabBar: {
    backgroundColor: '#FFFEFB',
    marginHorizontal: 18,
    borderRadius: 34,
    paddingTop: 18,
    elevation: 8,
    shadowColor: '#173A34',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  // Latar pil lembut di belakang gelembung; bergerak bersama gelembung
  // sehingga background navigasi mengikuti bentuk dan posisi gelembung.
  latarGelembung: {
    position: 'absolute',
    top: 12,
    left: 0,
    width: 58,
    height: 36,
    marginLeft: -29,
    borderRadius: 18,
    backgroundColor: '#F8EBC8',
  },
  gelembung: {
    position: 'absolute',
    top: -16,
    left: 0,
    width: 48,
    height: 48,
    marginLeft: -24,
    borderRadius: 24,
    backgroundColor: '#E9A200',
    borderWidth: 3,
    borderColor: '#FFFEFB',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    elevation: 6,
    shadowColor: '#173A34',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  tabRow: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  labelTab: { fontSize: 11, fontWeight: '700', color: '#1E2A26' },
  labelTabAktif: { color: '#B97900' },
});
