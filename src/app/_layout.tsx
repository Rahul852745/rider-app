import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LocationProvider } from '@/location';
import { StoreProvider, useStore } from '@/store';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Screens() {
  const { ready, token } = useStore();
  const [loaded, failed] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });
  const show = ready && (loaded || !!failed);
  useEffect(() => { if (show) SplashScreen.hideAsync().catch(() => {}); }, [show]);
  if (!show) return <View style={{ flex: 1, backgroundColor: C.green }} />;
  return (
    // On a wide browser window the app stays phone-sized.
    <View style={{ flex: 1, backgroundColor: C.line }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.white } }}>
          <Stack.Screen name="index" />
          <Stack.Protected guard={!token}>
            <Stack.Screen name="login" />
            <Stack.Screen name="otp" />
          </Stack.Protected>
          <Stack.Protected guard={!!token}>
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>
        </Stack>
      </View>
    </View>
  );
}

export default function Layout() {
  return <SafeAreaProvider><StoreProvider><LocationProvider><Screens /></LocationProvider></StoreProvider></SafeAreaProvider>;
}
