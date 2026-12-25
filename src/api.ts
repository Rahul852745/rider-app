import Constants from 'expo-constants';

export type Address = { label: string; line: string; area: string; landmark: string; lat: number; lng: number };
export type Offer = { id: number; packed: boolean; address: Address; metres: number; pay: number; items: number; secondsLeft: number };
export type Order = {
  id: number; status: 'confirmed' | 'packing' | 'packed' | 'on_the_way' | 'returning'; slot: number | null; address: Address;
  items: { productId: string; name: string; unit: string; art: string; qty: number }[]; total: number; pay: number; cod: boolean; paidBy: 'cash' | 'upi' | null;
  reached: boolean; metresAway: number; customer: { name: string; phone: string } | null;
};
export type Home = {
  demo: boolean; rider: { id: number; name: string; phone: string; onShift: boolean; cash: number }; store: string; storeAt: { lat: number; lng: number }; place: number | null;
  today: { deliveries: number; earned: number }; recent: { id: number; line: string; area: string; pay: number }[]; offer: Offer | null; order: Order | null;
};
export type Earnings = { days: { date: string; deliveries: number; amount: number }[]; week: number; cash: number };

/** In development the backend runs on the same computer as Expo. */
const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
const BASE = process.env.EXPO_PUBLIC_API_URL ?? `http://${host}:4000`;

let token: string | null = null;
let onLoggedOut = () => {};
export const setToken = (value: string | null) => { token = value; };
export const whenLoggedOut = (handler: () => void) => { onLoggedOut = handler; };

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function api<T = void>(method: 'GET' | 'POST' | 'PUT', path: string, body?: unknown): Promise<T> {
  const sentToken = token;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12000);
  let response: Response;
  let text: string;
  try {
    response = await fetch(BASE + path, {
      method, signal: abort.signal, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(sentToken ? { authorization: `Bearer ${sentToken}` } : {}) },
    });
    text = await response.text();
  } catch {
    throw new ApiError('Cannot reach the store. Check your internet and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* not JSON: handled as an error below */ }
  if (!response.ok) {
    if (response.status === 401 && sentToken && sentToken === token) onLoggedOut();
    throw new ApiError(data?.message ?? 'Something went wrong. Try again.', response.status);
  }
  return data as T;
}
export const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong. Try again.');
