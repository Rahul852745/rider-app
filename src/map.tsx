import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { MapFrame } from './map-frame';
import { C } from './theme';
import { T } from './ui';

type Point = { lat: number; lng: number };

/** A street map with the store, the customer and, if known, the rider. `old` fades a rider who has not been seen for a while. */
export function LiveMap({ store, home, rider, old, label, top = 60, bottom = 78 }: { store: Point; home: Point; rider?: Point | null; old?: boolean; label: string; top?: number; bottom?: number }) {
  const [state, setState] = useState('loading');
  const [tries, setTries] = useState(0);
  // Some problems after loading, like one missing street tile, do not matter.
  const onState = useCallback((next: string) => setState((now) => (now === 'loading' || next === 'failed' ? next : now)), []);
  useEffect(() => {
    if (state !== 'loading') return;
    const timer = setTimeout(() => setState('failed'), 25000);
    return () => clearTimeout(timer);
  }, [state, tries]);
  const point = (p: Point) => ({ lat: p.lat, lng: p.lng });
  return (
    <View accessibilityLabel={label} style={{ flex: 1, backgroundColor: '#E3ECE6' }}>
      {state !== 'failed' && <MapFrame key={tries} onState={onState} places={{ store: point(store), home: point(home), rider: rider ? point(rider) : null, old: !!old, padding: { top, bottom, left: 50, right: 50 } }} />}
      {state !== 'ready' && (
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#E3ECE6' }}>
          {state === 'loading' ? <ActivityIndicator color={C.green} /> : <>
            <T color={C.mute}>The map could not load</T>
            <Pressable accessibilityRole="button" onPress={() => { setState('loading'); setTries(tries + 1); }} style={{ paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, backgroundColor: C.white }}><T weight={700} color={C.green}>Try again</T></Pressable>
          </>}
        </View>
      )}
    </View>
  );
}
