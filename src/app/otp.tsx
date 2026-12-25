import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { api, messageOf } from '@/api';
import { useStore } from '@/store';
import { C } from '@/theme';
import { Button, ErrorText, Header, T } from '@/ui';

export default function Otp() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone: string; demoCode: string; resendAfter: string }>();
  const { phone } = params;
  const { logIn } = useStore();
  const [code, setCode] = useState('');
  const [demoCode, setDemoCode] = useState(params.demoCode);
  const [wait, setWait] = useState(Number(params.resendAfter) || 30);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  if (!phone) return <Redirect href="/login" />;

  async function verify(value: string) {
    if (busy) return;
    if (value.length < 6) return setError('Enter all 6 digits');
    setBusy(true);
    setError(null);
    try {
      const { token } = await api<{ token: string }>('POST', '/rider/verify', { phone, code: value });
      logIn(token); // The login screens close by themselves once there is a token.
    } catch (e) {
      setError(messageOf(e));
      setCode('');
      setBusy(false);
    }
  }
  async function resend() {
    setError(null);
    try {
      const answer = await api<{ demoCode?: string; resendAfter: number }>('POST', '/rider/otp', { phone });
      setDemoCode(answer.demoCode ?? '');
      setWait(answer.resendAfter);
      setCode('');
    } catch (e) {
      setError(messageOf(e));
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <Header title="" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        <T size={24} weight={700} style={{ marginHorizontal: 8 }}>Enter the 6-digit code</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 8, marginBottom: 20 }}>
          <T color={C.mute}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}</T>
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.back()}><T weight={700} color={C.orange}>Change</T></Pressable>
        </View>
        <View>
          <View style={{ flexDirection: 'row', gap: 7 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <View key={i} style={{ flex: 1, height: 60, borderRadius: 12, borderWidth: i === code.length ? 2 : 1, borderColor: i === code.length ? C.green : C.line, alignItems: 'center', justifyContent: 'center' }}>
                <T size={24} weight={700}>{code[i] ?? ''}</T>
              </View>
            ))}
          </View>
          {/* One real field over the six boxes, so paste and SMS autofill work. */}
          <TextInput accessibilityLabel="6-digit code" autoFocus value={code} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} caretHidden
            onChangeText={(v) => { const digits = v.replace(/\D/g, '').slice(0, 6); setCode(digits); if (digits.length === 6) verify(digits); }}
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.02, fontSize: 16 }} />
        </View>
        <ErrorText>{error}</ErrorText>
        {demoCode ? <View style={{ backgroundColor: C.mint, borderRadius: 12, padding: 12, marginTop: 16 }}><T size={14} weight={600}>Demo mode: your code is {demoCode}</T></View> : null}
        <Pressable accessibilityRole="button" disabled={wait > 0} onPress={resend} style={{ paddingVertical: 14, marginHorizontal: 8, alignSelf: 'flex-start' }}>
          <T size={14} weight={wait > 0 ? 500 : 700} color={wait > 0 ? C.mute : C.orange}>{wait > 0 ? `Resend code in 0:${String(wait).padStart(2, '0')}` : 'Resend code'}</T>
        </Pressable>
        <Button title="Verify" onPress={() => verify(code)} busy={busy} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
}
