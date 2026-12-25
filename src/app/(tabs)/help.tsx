import { Linking, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/store';
import { C } from '@/theme';
import { Button, ErrorText, s, T } from '@/ui';

const answers = [
  ['The customer does not answer', 'Tap “I have reached”, then “Customer is not available”. Call them first. If nobody comes, take the bag back to the store.'],
  ['The delivery code does not work', 'After 5 wrong codes only the store manager can complete the order. The customer can always see the code in their app.'],
  ['An item is missing or damaged', 'Before you leave, tell the store desk. At the door, tell the store manager so the customer can get a refund.'],
  ['When do I hand in cash?', 'At the store desk, before you end your shift. The manager marks it as received and it goes off your account.'],
];

export default function Help() {
  const { top } = useSafeAreaInsets();
  const { home, logOut, busy, error } = useStore();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: top + 20, gap: 12 }}>
      <T size={24} weight={800} style={{ marginHorizontal: 4 }}>Help</T>
      <View style={[s.card, { padding: 16, gap: 12, backgroundColor: C.peach }]}>
        <View><T size={16} weight={700}>Accident or danger?</T><T size={14}>Stop, get safe and call the emergency number. The order can wait.</T></View>
        <Button title="Call 112" onPress={() => Linking.openURL('tel:112').catch(() => {})} />
      </View>
      <View style={[s.card, { paddingHorizontal: 16 }]}>
        {answers.map(([q, a], i) => <View key={q} style={[{ paddingVertical: 14, gap: 4 }, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}><T weight={700}>{q}</T><T size={14} color={C.mute}>{a}</T></View>)}
      </View>
      {home && <T size={14} color={C.mute} align="center">Logged in as {home.rider.name}, +91 {home.rider.phone.slice(0, 5)} {home.rider.phone.slice(5)}</T>}
      <ErrorText>{error}</ErrorText>
      <Button title="Log out" kind="line" busy={busy} onPress={logOut} />
    </ScrollView>
  );
}
