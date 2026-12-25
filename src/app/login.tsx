import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, messageOf } from '@/api';
import { Icon } from '@/art';
import { APP_NAME, C } from '@/theme';
import { Button, ErrorText, noOutline, s, T } from '@/ui';

export default function Login() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!/^[6-9]\d{9}$/.test(phone)) return setError('Enter a 10-digit mobile number');
    setBusy(true);
    setError(null);
    try {
      const { demoCode, resendAfter } = await api<{ demoCode?: string; resendAfter: number }>('POST', '/rider/otp', { phone });
      router.push({ pathname: '/otp', params: { phone, demoCode: demoCode ?? '', resendAfter } });
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.white }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ backgroundColor: C.green, paddingTop: top + 36 }}>
          <T size={30} weight={800} color={C.white} style={{ paddingHorizontal: 24 }}>Ready to ride?</T>
          <T size={16} color={C.onGreen} style={{ paddingHorizontal: 24, marginTop: 4 }}>{APP_NAME} for riders</T>
          <View style={{ alignItems: 'center', marginTop: 28, marginBottom: 8 }}><Icon name="bike" size={120} color={C.bright} width={1.2} /></View>
          <View style={{ height: 38, backgroundColor: C.green2 }} />
        </View>
        <View style={{ padding: 16, paddingTop: 30 }}>
          <T size={22} weight={700} style={{ marginHorizontal: 8 }}>Enter your mobile number</T>
          <T color={C.mute} style={{ marginHorizontal: 8, marginTop: 2, marginBottom: 18 }}>We will send a 6-digit code by SMS</T>
          <View style={[s.row, { height: 56, borderRadius: 14, borderWidth: 2, borderColor: C.green, paddingLeft: 18 }]}>
            <T size={17} weight={700}>+91</T>
            <View style={{ width: 1, height: 24, backgroundColor: C.line, marginHorizontal: 14 }} />
            <TextInput accessibilityLabel="Mobile number" value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))} onSubmitEditing={submit}
              keyboardType="phone-pad" autoComplete="tel" placeholder="98765 43210" placeholderTextColor={C.radio}
              style={{ flex: 1, height: 52, fontFamily: 'Inter_600SemiBold', fontSize: 17, color: C.ink, minWidth: 0, ...noOutline }} />
          </View>
          <ErrorText>{error}</ErrorText>
          <Button title="Continue" onPress={submit} busy={busy} style={{ marginTop: error ? 0 : 16 }} />
        </View>
        <View style={{ flex: 1 }} />
        <T size={13} color={C.mute} align="center" style={{ padding: 16, paddingBottom: bottom + 24 }}>Your store manager must add your number first</T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
