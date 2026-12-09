import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import DaftarScreen from './screens/DaftarScreen';
import DetailScreen from './screens/DetailScreen';
import AjukanScreen from './screens/AjukanScreen';
import AkunScreen from './screens/AkunScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
    // useNativeDriver false karena lebar segmen garis ikut dianimasikan
    // dari nilai yang sama agar garis selalu mengikuti posisi gelembung.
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
      style={[styles.tabBar, { paddingBottom: insets.bottom + 8 }]}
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
      {lebar > 0 && (
        <>
          <Animated.View
            style={[
              styles.garisTab,
              styles.garisKiri,
              {
                width: posisi.interpolate({
                  inputRange: [40, Math.max(41, lebar - 40)],
                  outputRange: [0, Math.max(0, lebar - 80)],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          />
          <Animated.View
            style={[
              styles.garisTab,
              styles.garisKanan,
              {
                width: posisi.interpolate({
                  inputRange: [40, Math.max(41, lebar - 40)],
                  outputRange: [Math.max(0, lebar - 80), 0],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          />
        </>
      )}
      {lebar > 0 && (
        <Animated.View style={[styles.lengkungPembungkus, { transform: [{ translateX: posisi }] }]}>
          <Svg width={80} height={30} viewBox="0 0 80 30">
            <Path d="M0 0 A 40 30 0 0 0 80 0" fill="none" stroke="#173A34" strokeWidth={1.5} />
          </Svg>
        </Animated.View>
      )}
      <Animated.View style={[styles.gelembung, { transform: [{ translateX: posisi }] }]}>
        <Ionicons name={IKON_TAB[ruteAktif.name].aktif} size={26} color="#FFFFFF" />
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
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBarGelembung {...props} />}
    >
      <Tab.Screen name="Permintaan" component={DaftarScreen} />
      <Tab.Screen name="Ajukan baru" component={AjukanScreen} />
      <Tab.Screen name="Akun" component={AkunScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, siap } = useAuth();

  if (!siap) {
    return (
      <View style={styles.muat}>
        <ActivityIndicator color="#173A34" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Utama" component={TabUtama} />
            <Stack.Screen name="Detail" component={DetailScreen} />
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
    <SafeAreaProvider>
      <AuthProvider>
        <Root />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  muat: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F7F4EC' },
  tabBar: {
    backgroundColor: '#FFFEFB',
    paddingTop: 22,
  },
  // Garis atas container digambar sebagai dua segmen yang putus tepat
  // di sekeliling gelembung dan lebarnya mengikuti posisi gelembung.
  garisTab: { position: 'absolute', top: 0, height: 1.5, backgroundColor: '#173A34' },
  garisKiri: { left: 0 },
  garisKanan: { right: 0 },
  // Lengkungan SVG yang bergerak bersama gelembung, mengisi celah garis
  // dengan lekuk yang mengikuti kontur bawah gelembung.
  lengkungPembungkus: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: 30,
    marginLeft: -40,
    zIndex: 1,
  },
  gelembung: {
    position: 'absolute',
    top: -16,
    left: 0,
    width: 56,
    height: 56,
    marginLeft: -28,
    borderRadius: 28,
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
