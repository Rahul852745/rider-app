import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/art';
import { DemoStore, LocationNote } from '@/location';
import { useStore } from '@/store';
import { C, rupees } from '@/theme';
import { ErrorText, s, T, Waiting } from '@/ui';

const th = (n: number) => (n === 1 ? 'You are next in line.' : `You are number ${n} in line.`);

export default function Orders() {
  const { top } = useSafeAreaInsets();
  const { home, error, reload, act, busy, notice, clearNotice } = useStore();
  if (!home) return <Waiting error={error} retry={reload} />;
  const { rider, today } = home;
  const on = rider.onShift;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.green, paddingTop: top + 16, padding: 20 }}>
        <View style={[s.row, { justifyContent: 'space-between', gap: 12 }]}>
          <View style={{ flex: 1 }}><T size={20} weight={700} color={C.white}>{rider.name}</T><T size={14} color={C.onGreen}>{home.store}</T></View>
          <Pressable accessibilityRole="switch" accessibilityLabel="On shift" accessibilityState={{ checked: on, disabled: busy }} aria-checked={on} disabled={busy} onPress={() => act('PUT', 'shift', { on: !on })}
            style={[s.row, { height: 44, borderRadius: 22, backgroundColor: on ? C.white : C.green2, paddingHorizontal: 8, gap: 10, flexDirection: on ? 'row' : 'row-reverse' }]}>
            <T size={14} weight={700} color={on ? C.green : C.white} style={{ paddingHorizontal: 6 }}>{on ? 'On shift' : 'Off shift'}</T><View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: on ? C.green2 : C.onGreen }} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 24 }}>
          {[['Earned today', rupees(today.earned)], ['Deliveries', String(today.deliveries)], ['Cash held', rupees(rider.cash)]].map(([name, value]) => <View key={name} style={{ flex: 1 }}><T size={13} color={C.onGreen}>{name}</T><T size={24} weight={800} color={C.white}>{value}</T></View>)}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {notice && <Pressable accessibilityRole="button" accessibilityLabel={`${notice} Close`} onPress={clearNotice} style={[s.row, { backgroundColor: C.mint, borderRadius: 16, padding: 16, gap: 12 }]}><T size={14} weight={600} style={{ flex: 1 }} accessibilityLiveRegion="polite">{notice}</T><Icon name="close" size={18} color={C.mute} /></Pressable>}
        {error && <ErrorText>{error}</ErrorText>}
        {on && <><LocationNote /><DemoStore /></>}
        <View style={[s.card, { alignItems: 'center', padding: 24, gap: 4 }]}>
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}><Icon name="bike" color={C.green} size={34} /></View>
          <T size={18} weight={700} align="center">{on ? 'Waiting for your next order' : 'You are off shift'}</T>
          <T color={C.mute} align="center">{on ? `Stay near the store and keep the app open.${home.place ? ` ${th(home.place)}` : ''}` : 'Turn on your shift to get orders.'}</T>
        </View>
        <CashCard cash={rider.cash} />
        <View>
          <T size={16} weight={700} style={{ marginLeft: 4, marginBottom: 8 }}>Last deliveries</T>
          <View style={[s.card, { paddingHorizontal: 16 }]}>
            {home.recent.length ? home.recent.map((r, i) => (
              <View key={r.id} style={[s.row, { paddingVertical: 11 }, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}><View style={{ flex: 1 }}><T weight={600}>{r.line}, {r.area}</T><T size={13} color={C.mute}>#{r.id}</T></View><T weight={700}>{rupees(r.pay)}</T></View>
            )) : <T color={C.mute} style={{ paddingVertical: 16 }}>Your deliveries show here</T>}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export function CashCard({ cash, strong }: { cash: number; strong?: boolean }) {
  if (!cash) return null;
  return <View style={[s.card, s.row, { padding: 16, gap: 18 }, strong && { backgroundColor: C.peach }]}><Icon name="wallet" color={strong ? C.orange : C.green} size={26} /><View style={{ flex: 1 }}><T weight={700}>{rupees(cash)} cash to hand in</T><T size={13} color={strong ? C.ink : C.mute}>Give it at the store desk</T></View></View>;
}
