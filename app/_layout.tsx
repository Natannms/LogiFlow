import { Stack } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import '../global.css';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useAuth } from '@/context/AuthContext';
import { ActivityIndicator, View } from 'react-native';
import { useEffect, useState } from 'react';
import { BiometricService, BiometricsStatus } from '@/services/BiometricService';

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, loading } = useAuth();
  const [biometricsStatus, setBiometricsStatus] = useState<BiometricsStatus>(null);
  const [biometricsLoading, setBiometricsLoading] = useState(false);

  useEffect(() => {
    let mounted = true;

    if (!user) {
      setBiometricsStatus(null);
      setBiometricsLoading(false);
      return;
    }

    setBiometricsLoading(true);
    BiometricService.getStatus(user.id)
      .then((status) => {
        if (!mounted) return;
        setBiometricsStatus(status);
      })
      .finally(() => {
        if (!mounted) return;
        setBiometricsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  if (loading || (user && biometricsLoading)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const initialRouteName = user ? (biometricsStatus === 'skipped' ? '(tabs)' : 'biometric') : '(auth)';

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        key={`${user ? 'user' : 'guest'}:${biometricsStatus ?? 'unset'}`}
        initialRouteName={initialRouteName}>
        <Stack.Screen name="biometric" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
