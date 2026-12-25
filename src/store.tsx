import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Vibration } from 'react-native';
import { api, Home, messageOf, Order, setToken, whenLoggedOut } from './api';
import { rupees } from './theme';

const KEY = 'rider-app';
type Store = {
  ready: boolean; token: string | null; home: Home | null; at: number; error: string | null; busy: boolean; notice: string | null;
  logIn: (token: string) => void; logOut: () => Promise<void>; reload: () => Promise<void>; clearNotice: () => void;
  /** Sends a change and loads the new state. Returns whether it worked; the reason is in `error`. */
  act: (method: 'POST' | 'PUT', path: string, body?: object) => Promise<boolean>;
};
const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [token, setSaved] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<{ home: Home | null; at: number }>({ home: null, at: 0 });
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const run = useRef(0);
  const working = useRef(false);
  const last = useRef<Order | null>(null);
  const delivered = useRef<number | null>(null);

  const forget = useCallback(() => {
    run.current++;
    last.current = null;
    setToken(null);
    setSaved(null);
    setState({ home: null, at: 0 });
    setError(null);
    setOffline(null);
    setNotice(null);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);
  useEffect(() => {
    whenLoggedOut(forget);
    AsyncStorage.getItem(KEY).then((value) => { setToken(value); setSaved(value); }).catch(() => {}).finally(() => setReady(true));
  }, [forget]);

  const reload = useCallback(async () => {
    const mine = ++run.current;
    try {
      const home = await api<Home>('GET', '/rider/home');
      if (mine !== run.current) return;
      const before = last.current;
      if (before && home.order?.id !== before.id) {
        setNotice(delivered.current === before.id ? `Delivered. ${rupees(before.pay)} added to your earnings.`
          : before.status === 'returning' ? `The store has the bag from order #${before.id}. Thank you.` : `Order #${before.id} is no longer with you. The store changed it.`);
      }
      last.current = home.order;
      setState({ home, at: Date.now() });
      setOffline(null);
    } catch (e) {
      if (mine === run.current) setOffline(messageOf(e));
    }
  }, []);
  useEffect(() => {
    if (!token) return;
    reload();
    const timer = setInterval(() => { if (!working.current) reload(); }, 3000);
    const back = AppState.addEventListener('change', (now) => { if (now === 'active') reload(); });
    return () => { clearInterval(timer); back.remove(); };
  }, [token, reload]);

  const offer = state.home?.offer?.id;
  useEffect(() => {
    if (!offer) return;
    setNotice(null);
    setError(null);
    Vibration.vibrate([0, 400, 200, 400]);
  }, [offer]);

  const act = useCallback<Store['act']>(async (method, path, body) => {
    if (working.current) return false;
    working.current = true;
    run.current++; // A poll that is already on its way would show the old state.
    setBusy(true);
    setError(null);
    let worked = false;
    try {
      await api(method, `/rider/${path}`, body ?? {});
      worked = true;
      if (path.endsWith('/deliver')) delivered.current = last.current?.id ?? null;
    } catch (e) {
      setError(messageOf(e));
    }
    if (path !== 'logout') await reload();
    working.current = false;
    setBusy(false);
    return worked;
  }, [reload]);

  const store = useMemo<Store>(() => ({
    ready, token, ...state, error: error ?? offline, busy, notice, act, reload, clearNotice: () => setNotice(null),
    logIn: (value) => { setToken(value); setSaved(value); AsyncStorage.setItem(KEY, value).catch(() => {}); },
    logOut: async () => { if (await act('POST', 'logout')) forget(); },
  }), [ready, token, state, error, offline, busy, notice, act, reload, forget]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error('StoreProvider is missing');
  return store;
}
