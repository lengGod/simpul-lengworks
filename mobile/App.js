import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import DaftarScreen from './screens/DaftarScreen';
import DetailScreen from './screens/DetailScreen';
import AjukanScreen from './screens/AjukanScreen';
import AkunScreen from './screens/AkunScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabUtama() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E9A200',
        tabBarInactiveTintColor: '#1E2A26',
        tabBarStyle: { borderTopWidth: 1, borderTopColor: '#173A34', backgroundColor: '#FFF' },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tab.Screen
        name="Permintaan"
        component={DaftarScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="folder-open-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Ajukan baru"
        component={AjukanScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" color={color} size={size} /> }}
      />
      <Tab.Screen
        name="Akun"
        component={AkunScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} /> }}
      />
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
});
