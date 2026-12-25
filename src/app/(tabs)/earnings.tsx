import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, Earnings as Data, messageOf } from '@/api';
import { C, rupees } from '@/theme';
import { ErrorText, s, T, Waiting } from '@/ui';
import { CashCard } from './orders';

const dayName = (iso: string) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(new Date(iso).getTime() + 330 * 60000).getUTCDay()];

export default function Earnings() {
  const { top } = useSafeAreaInsets();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => { try { setData(await api<Data>('GET', '/rider/earnings')); setError(null); } catch (e) { setError(messageOf(e)); } }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  if (!data) return <Waiting error={error} retry={load} />;
  const most = Math.max(1, ...data.days.map((d) => d.amount));
  const today = data.days[data.days.length - 1];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ backgroundColor: C.green, paddingTop: top + 16, padding: 20 }}>
        <T size={20} weight={700} color={C.white}>Earnings</T>
        <T size={14} color={C.onGreen} style={{ marginTop: 20 }}>This week, since Monday</T>
        <T size={38} weight={800} color={C.white}>{rupees(data.week)}</T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <ErrorText>{error}</ErrorText>
        <View style={[s.card, { padding: 16 }]}>
          <T size={16} weight={700}>Earnings by day</T>
          <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: '#AEBBB4' }}>
            {data.days.map((d) => (
              <View key={d.date} accessible accessibilityLabel={`${dayName(d.date)}: ${rupees(d.amount)}, ${d.deliveries} deliveries`} style={{ flex: 1, alignItems: 'center' }}>
                <T size={12} weight={700}>{rupees(d.amount)}</T><View style={{ width: '62%', maxWidth: 40, height: (d.amount / most) * 112, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: d === today ? '#8DB5A2' : C.green2 }} />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', marginTop: 6 }}>{data.days.map((d) => <T key={d.date} size={12} color={C.mute} align="center" style={{ flex: 1 }}>{d === today ? 'Today' : dayName(d.date)}</T>)}</View>
        </View>
        <View style={[s.card, { padding: 16, gap: 8 }]}>
          <T size={16} weight={700}>Today</T>
          <View style={[s.row, { justifyContent: 'space-between' }]}><T size={14} color={C.mute}>{today.deliveries === 1 ? '1 delivery' : `${today.deliveries} deliveries`}</T><T size={14} weight={600}>{rupees(today.amount)}</T></View>
        </View>
        <CashCard cash={data.cash} strong />
      </ScrollView>
    </View>
  );
}
