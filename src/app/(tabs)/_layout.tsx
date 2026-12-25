import { router, Tabs } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/art';
import { Job } from '@/job';
import { useStore } from '@/store';
import { C } from '@/theme';

const tabs: [string, string, IconName][] = [['orders', 'Orders', 'bag'], ['earnings', 'Earnings', 'wallet'], ['help', 'Help', 'help']];

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();
  const { home } = useStore();
  const working = !!(home?.order || home?.offer);
  // After an order, the rider lands on the Orders tab, where the result is shown.
  useEffect(() => { if (working) router.navigate('/orders'); }, [working]);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, display: working ? 'none' : 'flex' }}>
        <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green, tabBarInactiveTintColor: C.mute, tabBarStyle: { backgroundColor: C.white, borderTopColor: C.line, height: 70 + bottom, paddingTop: 4, paddingBottom: 4 + bottom }, tabBarLabelStyle: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 16 } }}>
          {tabs.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={String(color)} /> }} />)}
        </Tabs>
      </View>
      {/* While there is an order, it takes over the whole screen. */}
      {working && <Job offer={home.offer} order={home.order} />}
    </View>
  );
}
