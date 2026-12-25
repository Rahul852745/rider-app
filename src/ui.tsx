import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, Platform, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Art, Icon, IconName } from './art';
import { C } from './theme';

const family = { 400: 'Inter_400Regular', 500: 'Inter_500Medium', 600: 'Inter_600SemiBold', 700: 'Inter_700Bold', 800: 'Inter_800ExtraBold' } as const;
type Weight = keyof typeof family;
/** Browsers draw their own focus ring; these fields already have a border. */
export const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as object;

export function T({ size = 15, weight = 500, color = C.ink, align, style, ...rest }: TextProps & { size?: number; weight?: Weight; color?: string; align?: TextStyle['textAlign'] }) {
  return <Text {...rest} style={[{ fontFamily: family[weight], fontSize: size, lineHeight: Math.round(size * 1.35), letterSpacing: size >= 20 ? -0.4 : -0.1, color, textAlign: align }, style]} />;
}

export function Button({ title, onPress, kind = 'main', busy, disabled, style }: { title: string; onPress: () => void; kind?: 'main' | 'line'; busy?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const main = kind === 'main';
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
      style={({ pressed }) => [s.button, main ? { backgroundColor: C.orange } : { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.green }, (disabled || pressed) && { opacity: disabled ? 0.45 : 0.85 }, style]}>
      {busy ? <ActivityIndicator color={main ? C.white : C.green} /> : <T size={16} weight={700} color={main ? C.white : C.green}>{title}</T>}
    </Pressable>
  );
}

export function IconButton({ name, label, onPress, style, color = C.ink }: { name: IconName; label: string; onPress: () => void; style?: StyleProp<ViewStyle>; color?: string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[s.iconButton, style]}><Icon name={name} color={color} /></Pressable>;
}

export function Header({ title, right, back = true }: { title: string; right?: ReactNode; back?: boolean }) {
  const router = useRouter();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.white, paddingTop: top + 6, paddingBottom: 8, paddingLeft: 8, paddingRight: 16, flexDirection: 'row', alignItems: 'center' }}>
      {back && <IconButton name="back" label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      <T size={20} weight={700} numberOfLines={1} style={{ flex: 1, marginLeft: back ? 4 : 12, lineHeight: 44 }}>{title}</T>
      {right}
    </View>
  );
}

export function Thumb({ art, size = 48, faded }: { art: string; size?: number; faded?: boolean }) {
  return <View style={{ width: size, height: size, borderRadius: size * 0.21, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', opacity: faded ? 0.5 : 1 }}><Art name={art} size={size * 0.72} /></View>;
}

/** Shows a spinner, or the error with a retry button, until there is data. */
export function Waiting({ error, retry }: { error: string | null; retry: () => void }) {
  return (
    <View style={{ flex: 1, minHeight: 240, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
      {error ? <><T align="center" color={C.mute}>{error}</T><Button title="Try again" kind="line" onPress={retry} style={{ paddingHorizontal: 28 }} /></> : <ActivityIndicator size="large" color={C.green2} />}
    </View>
  );
}

export const ErrorText = ({ children }: { children: string | null }) => (children ? <T size={14} weight={600} color={C.orange} accessibilityLiveRegion="polite" style={{ marginVertical: 10 }}>{children}</T> : null);

export function Bottom({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return <View style={[s.panel, { paddingTop: 14, paddingBottom: Math.max(bottom, 14) }]}>{children}</View>;
}

export const s = StyleSheet.create({
  button: { height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  panel: { backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 16, paddingTop: 10 },
  card: { backgroundColor: C.white, borderRadius: 16 },
  divider: { height: 1, backgroundColor: C.line },
  row: { flexDirection: 'row', alignItems: 'center' },
});
