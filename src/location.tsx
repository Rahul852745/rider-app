import * as Location from 'expo-location';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, View } from 'react-native';
import { api } from './api';
import { Icon } from './art';
import { useStore } from './store';
import { C } from './theme';
import { Button, s, T } from './ui';

type Point = { lat: number; lng: number };
/** ask: not allowed yet. blocked: only the phone's settings can allow it. off: location is switched off on the phone. */
type State = 'checking' | 'ask' | 'blocked' | 'off' | 'on';
const Context = createContext<{ state: State; at: Point | null; fix: () => void }>({ state: 'checking', at: null, fix: () => {} });
export const useLocation = () => useContext(Context);

export function metresBetween(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.sqrt(h)));
}

/** During a shift, sends the phone's position to the store every few seconds while the app is open. */
export function LocationProvider({ children }: { children: ReactNode }) {
  const { home } = useStore();
  const onShift = !!home?.rider.onShift;
  const [state, setState] = useState<State>('checking');
  const [at, setAt] = useState<Point | null>(null);
  const latest = useRef<Location.LocationObject | null>(null);

  const read = useCallback(async (permission: Location.LocationPermissionResponse) => {
    if (!permission.granted) return setState(permission.canAskAgain && !(Platform.OS === 'web' && permission.status === 'denied') ? 'ask' : 'blocked');
    setState((await Location.hasServicesEnabledAsync()) ? 'on' : 'off');
  }, []);
  const check = useCallback(() => { Location.getForegroundPermissionsAsync().then(read).catch(() => setState('off')); }, [read]);
  useEffect(() => {
    if (!onShift) return;
    check();
    const back = AppState.addEventListener('change', (now) => { if (now === 'active') check(); });
    return () => back.remove();
  }, [onShift, check]);

  // Location that was off may come back by itself.
  useEffect(() => {
    if (!onShift || state !== 'off') return;
    const timer = setInterval(check, 10000);
    return () => clearInterval(timer);
  }, [onShift, state, check]);

  useEffect(() => {
    if (!onShift || state !== 'on') return;
    let live = true;
    let watch: Location.LocationSubscription | undefined;
    let sent = 0;
    const failed = () => { if (live) setState('off'); };
    Location.watchPositionAsync({ accuracy: Location.Accuracy.High, timeInterval: 4000, distanceInterval: 0 }, (p) => {
      if (!live) return;
      latest.current = p;
      setAt({ lat: p.coords.latitude, lng: p.coords.longitude });
    }, failed).then((w) => { if (live) watch = w; else w.remove(); }, failed);
    const timer = setInterval(() => {
      const p = latest.current;
      if (!p || p.timestamp === sent) return;
      sent = p.timestamp;
      // A lost one does not matter, the next is seconds away.
      api('PUT', '/rider/location', { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }).catch(() => {});
    }, 4000);
    return () => { live = false; watch?.remove(); clearInterval(timer); latest.current = null; setAt(null); };
  }, [onShift, state]);

  const fix = useCallback(() => {
    if (state === 'ask') Location.requestForegroundPermissionsAsync().then(read).catch(() => setState('blocked'));
    else if (state === 'off' && Platform.OS === 'android') Location.enableNetworkProviderAsync().then(check, check);
    else if (Platform.OS === 'web') check();
    else Linking.openSettings().catch(() => {});
  }, [state, read, check]);

  return <Context.Provider value={useMemo(() => ({ state, at, fix }), [state, at, fix])}>{children}</Context.Provider>;
}

const problems = {
  ask: ['Share your location', 'Customers see you on the map while you bring their order. It stops when your shift ends.', 'Turn on location'],
  blocked: ['Location is not allowed', 'Customers cannot see you on the map. Allow location for this app in the settings.', Platform.OS === 'web' ? 'Check again' : 'Open settings'],
  off: ['Location is off', 'Turn on location on your phone, so customers can see you on the map.', Platform.OS === 'web' ? 'Check again' : 'Turn on location'],
};

/** Says what stops the location, and helps to fix it. Nothing when all is well. `small` is for on top of the map. */
export function LocationNote({ small }: { small?: boolean }) {
  const { state, fix } = useLocation();
  if (state === 'on' || state === 'checking') return null;
  const [title, text, button] = problems[state];
  if (small) {
    return <Pressable accessibilityRole="button" onPress={fix} style={[s.row, { backgroundColor: C.peach, borderRadius: 14, padding: 12, gap: 12 }]}><Icon name="pin" color={C.orange} /><View style={{ flex: 1 }}><T size={14} weight={700}>{title}</T><T size={13}>The customer cannot see you</T></View><T size={14} weight={700} color={C.orange}>{button}</T></Pressable>;
  }
  return <View style={[s.card, { padding: 16, gap: 14 }]}><View style={[s.row, { gap: 14 }]}><Icon name="pin" color={C.orange} size={28} /><View style={{ flex: 1 }}><T weight={700}>{title}</T><T size={14} color={C.mute}>{text}</T></View></View><Button title={button} onPress={fix} /></View>;
}

const FAR_METRES = 5000;
/** The demo store is at a fixed place. This brings it to the rider, so a ride can be tried anywhere. */
export function DemoStore() {
  const { home, act, busy } = useStore();
  const { at } = useLocation();
  if (!home?.demo || !at || home.order || home.offer) return null;
  const metres = metresBetween(at, home.storeAt);
  if (metres < FAR_METRES) return null;
  return <View style={[s.card, { padding: 16, gap: 14 }]}><View><T weight={700}>The demo store is {Math.round(metres / 1000).toLocaleString('en-IN')} km away</T><T size={14} color={C.mute}>Move it to where you are now, to try a ride with your real location.</T></View><Button title="Bring the store here" kind="line" busy={busy} onPress={() => act('POST', 'demo-store', at)} /></View>;
}
