import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useStore } from '@/store';
import { C } from '@/theme';

/** Sends people to the right first screen, also right after logging in or out. */
export default function Start() {
  const router = useRouter();
  const pathname = usePathname();
  const { token } = useStore();
  const target = token ? '/orders' : '/login';
  useEffect(() => {
    if (pathname !== '/') return;
    // Wait a moment: the screens for the new login state must be registered first.
    const timer = setTimeout(() => router.replace(target), 0);
    return () => clearTimeout(timer);
  }, [router, pathname, target]);
  return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: C.green }}><ActivityIndicator color={C.white} /></View>;
}
