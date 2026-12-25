import { ReactNode, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Offer, Order } from './api';
import { Icon, IconName } from './art';
import { inBackground, LocationNote, metresBetween, useLocation } from './location';
import { LiveMap } from './map';
import { useStore } from './store';
import { C, plural, rupees } from './theme';
import { Bottom, Button, ErrorText, Header, s, T, Thumb } from './ui';

export const distance = (metres: number) => (metres >= 1000 ? `${(metres / 1000).toFixed(1)} km` : `${metres} m`);
const place = (a: { line: string; area: string }) => `${a.line}, ${a.area}`;
const sheet = { marginTop: -24, backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24 } as const;

/** Further away than this, "I have reached" asks first. */
const FAR_METRES = 200;

/** The one thing to do now. The server decides which step that is, so nothing is lost if the app restarts. */
export function Job({ offer, order }: { offer: Offer | null; order: Order | null }) {
  if (!order) return offer && <NewOrder key={offer.id} offer={offer} />;
  if (order.status === 'returning') return <GoingBack order={order} />;
  if (order.status !== 'on_the_way') return <PickUp order={order} />;
  if (!order.reached) return <OnTheWay order={order} />;
  if (order.cod && !order.paidBy) return <Collect order={order} />;
  return <HandOver order={order} />;
}

function NewOrder({ offer }: { offer: Offer }) {
  const { act, busy, at, error, home } = useStore();
  const { at: me } = useLocation();
  const { bottom } = useSafeAreaInsets();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const left = Math.max(0, Math.round(offer.secondsLeft - Math.max(0, now - at) / 1000));
  const toStore = me && home ? metresBetween(me, home.storeAt) : null;
  const stops: [string, string, string, IconName, string][] = [['Pick up', home?.store ?? '', toStore === null ? '' : toStore < 150 ? 'You are here' : distance(toStore), 'bag', C.green], ['Deliver to', place(offer.address), distance(offer.metres), 'home', C.orange]];
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={{ flex: 1, minHeight: 200 }}>{home && <LiveMap store={home.storeAt} home={offer.address} label={`Map from the store to ${place(offer.address)}`} />}</View>
      <ScrollView style={[sheet, { flexGrow: 0, flexShrink: 1 }]} contentContainerStyle={{ padding: 16, paddingBottom: bottom + 12 }}>
        <View style={[s.row, { justifyContent: 'space-between', paddingHorizontal: 4 }]}><T size={26} weight={800} accessibilityLiveRegion="polite">New order</T><T size={26} weight={800}>{rupees(offer.pay)}</T></View>
        <T color={C.mute} style={{ paddingHorizontal: 4, marginBottom: 14 }}>#{offer.id}, {plural(offer.items, 'item')}, {offer.packed ? 'packed and ready' : 'being packed now'}</T>
        {stops.map(([label, name, right, icon, color]) => (
          <View key={label} style={[s.row, { backgroundColor: C.bg, borderRadius: 16, padding: 14, gap: 14, marginBottom: 12 }]}>
            <Round name={icon} color={color} />
            <View style={{ flex: 1 }}><T size={13} color={C.mute}>{label}</T><T weight={700}>{name}</T></View><T size={14} weight={600}>{right}</T>
          </View>
        ))}
        <ErrorText>{error}</ErrorText>
        <Button title="Accept order" busy={busy} disabled={left === 0} onPress={() => act('POST', `offers/${offer.id}/accept`)} />
        <T size={13} color={C.mute} align="center" style={{ marginTop: 8 }}>{left ? `Answer within ${plural(left, 'second')}` : 'Time is up. The order goes to another rider.'}</T>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => act('POST', `offers/${offer.id}/decline`)} style={{ padding: 14, alignSelf: 'center' }}><T size={16} weight={700} color={C.green}>Not now</T></Pressable>
      </ScrollView>
    </View>
  );
}

function PickUp({ order: o }: { order: Order }) {
  const { act, busy, error } = useStore();
  const ready = o.status === 'packed';
  return (
    <Screen title="Pick up" order={o} foot={<><ErrorText>{error}</ErrorText><Button title={ready ? 'I have the bag' : 'Waiting for the bag'} disabled={!ready} busy={busy} onPress={() => act('POST', `orders/${o.id}/pickup`)} /></>}>
      <View style={[s.card, { backgroundColor: C.green, padding: 20, alignItems: 'center' }]} accessibilityLiveRegion="polite">
        {ready ? <><T color={C.onGreen}>Collect from slot</T><T size={76} weight={800} color={C.white}>{o.slot ?? '–'}</T><T weight={600} color={C.white}>Bag {o.id}</T></>
          : <View style={{ height: 146, justifyContent: 'center', alignItems: 'center', gap: 8 }}><Icon name="clock" color={C.bright} size={40} /><T size={20} weight={700} color={C.white}>The store is packing it</T><T color={C.onGreen}>The slot number shows here when it is ready</T></View>}
      </View>
      <T size={16} weight={700} style={{ margin: 4, marginTop: 8 }}>Check the bag</T>
      <View style={[s.card, { paddingHorizontal: 14 }]}>
        {o.items.map((i, n) => (
          <View key={i.productId} style={[s.row, { gap: 14, paddingVertical: 11 }, n > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
            <Thumb art={i.art} size={42} /><T weight={600} style={{ flex: 1 }}>{i.name}, {i.unit}</T><T size={17} weight={800}>{i.qty}</T>
          </View>
        ))}
      </View>
      <PayNote order={o} />
    </Screen>
  );
}

function OnTheWay({ order: o }: { order: Order }) {
  const { act, busy, error, home } = useStore();
  const { at: me, state } = useLocation();
  const metres = me ? metresBetween(me, o.address) : o.metresAway;
  const [asking, setAsking] = useState(false);
  const reached = () => act('POST', `orders/${o.id}/reached`);
  const { top, bottom } = useSafeAreaInsets();
  // Opens the phone's own maps app with the route. The map here shows the way as a straight line.
  const maps = () => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${o.address.lat},${o.address.lng}&travelmode=two-wheeler`);
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={{ flex: 1 }}>
        {home && <LiveMap store={home.storeAt} home={o.address} rider={me} top={top + (state === 'on' ? 110 : 180)} label={`Map to ${place(o.address)}`} />}
        <View style={{ position: 'absolute', top: top + 12, left: 16, right: 16, gap: 10 }}>
        <Pressable accessibilityRole="link" onPress={maps} style={[s.row, { backgroundColor: C.green, borderRadius: 16, padding: 14, gap: 14 }]}>
          <Icon name="route" color={C.white} size={30} /><View style={{ flex: 1 }}><T size={17} weight={700} color={C.white}>Open route in Maps</T><T size={14} color={C.onGreen}>{inBackground ? 'Turn-by-turn directions' : 'Your position pauses while Maps is open'}</T></View><Icon name="right" color={C.white} size={18} />
        </Pressable>
        <LocationNote small />
        </View>
      </View>
      <View style={[sheet, { padding: 16, paddingTop: 22, paddingBottom: bottom + 16 }]}>
        <View style={[s.row, { alignItems: 'flex-start', gap: 12, paddingHorizontal: 4 }]}>
          <View style={{ flex: 1 }}><T size={20} weight={700}>{place(o.address)}</T><T color={C.mute}>{o.address.landmark || o.customer?.name || `Order #${o.id}`}</T></View>
          <T size={20} weight={700}>{me ? '' : 'About '}{distance(metres)}</T>
        </View>
        <Contact order={o} style={{ marginVertical: 16 }} />
        <ErrorText>{error}</ErrorText>
        {asking && metres > FAR_METRES ? (
          <View accessibilityLiveRegion="polite" style={{ backgroundColor: C.peach, borderRadius: 16, padding: 16, gap: 14 }}>
            <View><T size={17} weight={700}>You are {distance(metres)} away</T><T size={14}>Have you really reached the customer? The store can see this distance.</T></View>
            <View style={{ flexDirection: 'row', gap: 10 }}><Button title="Not yet" kind="line" disabled={busy} onPress={() => setAsking(false)} style={{ flex: 1 }} /><Button title="Yes, I am here" busy={busy} onPress={reached} style={{ flex: 1 }} /></View>
          </View>
        ) : <Button title="I have reached" busy={busy} onPress={() => { if (me && metres > FAR_METRES) setAsking(true); else reached(); }} />}
        <T size={14} weight={600} color={C.green2} align="center" style={{ marginTop: 14 }}>Ride safely. Your safety comes first.</T>
      </View>
    </View>
  );
}

function Collect({ order: o }: { order: Order }) {
  const { act, busy, error, home } = useStore();
  const [method, setMethod] = useState<'cash' | 'upi'>('cash');
  const notes = [o.total, ...new Set([5000, 10000, 50000, 100000].map((n) => Math.ceil(o.total / n) * n))].filter((n, i, all) => all.indexOf(n) === i).slice(0, 4);
  const [given, setGiven] = useState(o.total);
  return (
    <Screen title="Collect payment" order={o} foot={<><ErrorText>{error}</ErrorText><Button title={method === 'cash' ? `I have collected ${rupees(o.total)}` : 'Demo: the customer has paid'} busy={busy} onPress={() => act('POST', `orders/${o.id}/collect`, { method })} /></>}>
      <View style={[s.card, { backgroundColor: C.green, padding: 20, alignItems: 'center' }]}>
        <T color={C.onGreen}>Collect from customer</T><T size={48} weight={800} color={C.white}>{rupees(o.total)}</T><T size={14} weight={600} color={C.white}>{o.address.line}, {plural(o.items.reduce((n, i) => n + i.qty, 0), 'item')}</T>
      </View>
      {/* UPI needs a payment provider, so outside the demo only cash is offered. */}
      {home?.demo && <><T size={16} weight={700} style={{ margin: 4, marginTop: 8 }}>How did they pay?</T>
        <View accessibilityRole="radiogroup" style={{ gap: 8 }}>
          {([['cash', 'Cash', 'cash'], ['upi', 'UPI', 'scan']] as const).map(([key, name, icon]) => {
            const on = method === key;
            return (
              <Pressable key={key} accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => setMethod(key)} style={[s.row, { height: 64, borderRadius: 14, borderWidth: 1.5, borderColor: on ? C.green : C.line, backgroundColor: on ? C.mint : C.white, paddingHorizontal: 18, gap: 16 }]}>
                <Icon name={icon} color={C.green} size={24} /><T size={16} weight={600} style={{ flex: 1 }}>{name}</T>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? C.orange : C.radio, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.orange }} />}</View>
              </Pressable>
            );
          })}
        </View></>}
      {method === 'cash' ? <>
        <T size={16} weight={700} style={{ margin: 4, marginTop: 8 }}>Change to give back</T>
        <View style={[s.card, { padding: 14, gap: 14 }]}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {notes.map((n) => <Pressable key={n} accessibilityRole="button" accessibilityLabel={`They gave ${rupees(n)}`} accessibilityState={{ selected: n === given }} onPress={() => setGiven(n)} style={{ flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: n === given ? C.green : C.line, backgroundColor: n === given ? C.green : C.white }}><T size={14} weight={700} color={n === given ? C.white : C.ink}>{rupees(n)}</T></Pressable>)}
          </View>
          <View style={[s.row, { justifyContent: 'space-between' }]}><T color={C.mute}>Give back</T><T size={20} weight={800} accessibilityLiveRegion="polite">{rupees(given - o.total)}</T></View>
        </View></>
        : <View style={{ backgroundColor: C.mint, borderRadius: 16, padding: 16, marginTop: 4 }}><T size={14} weight={600}>Demo payment. No real money moves. The QR code comes here once a payment provider is connected.</T></View>}
      <NotAvailable order={o} />
    </Screen>
  );
}

function HandOver({ order: o }: { order: Order }) {
  const { act, busy, error } = useStore();
  const { bottom } = useSafeAreaInsets();
  const [code, setCode] = useState('');
  const complete = async () => { if (!(await act('POST', `orders/${o.id}/deliver`, { code }))) setCode(''); };
  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <Header title="Hand over" back={false} right={<T size={14} color={C.mute}>#{o.id}</T>} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ paddingHorizontal: 8 }}><T size={24} weight={700}>Ask for the 4-digit code</T><T color={C.mute}>The customer can see it in their app</T></View>
        <View accessible accessibilityLabel={`Code: ${code.split('').join(' ') || 'empty'}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 14, marginVertical: 8 }}>
          {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: 62, height: 70, borderRadius: 14, borderWidth: i === code.length ? 2 : 1, borderColor: i === code.length ? C.green : C.line, alignItems: 'center', justifyContent: 'center' }}><T size={29} weight={800}>{code[i] ?? ''}</T></View>)}
        </View>
        <PayNote order={o} />
        {!o.paidBy && <NotAvailable order={o} />}
        <ErrorText>{error}</ErrorText>
        <Button title="Complete delivery" disabled={code.length < 4} busy={busy} onPress={complete} />
      </ScrollView>
      <View style={{ backgroundColor: C.bg, padding: 8, paddingBottom: bottom + 8, flexDirection: 'row', flexWrap: 'wrap' }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((k) => (
          <View key={k || 'gap'} style={{ width: '33.33%', padding: 3 }}>
            {k !== '' && <Pressable accessibilityRole="button" accessibilityLabel={k === 'del' ? 'Delete last digit' : k} disabled={busy} onPress={() => setCode((c) => (k === 'del' ? c.slice(0, -1) : (c + k).slice(0, 4)))}
              style={({ pressed }) => ({ height: 54, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? C.line : k === 'del' ? C.bg : C.white })}>{k === 'del' ? <Icon name="del" size={26} /> : <T size={23} weight={600}>{k}</T>}</Pressable>}
          </View>
        ))}
      </View>
    </View>
  );
}

function GoingBack({ order: o }: { order: Order }) {
  const { home } = useStore();
  return (
    <Screen title="Bring the bag back" order={o}>
      <View style={[s.card, { padding: 28, alignItems: 'center', gap: 8 }]}>
        <Round name="refund" color={C.green} size={64} />
        <T size={20} weight={700} align="center" style={{ marginTop: 8 }}>Take bag {o.id} to {home?.store}</T>
        <T color={C.mute} align="center">Give it at the store desk. You can take new orders once the store has marked it as returned.</T>
      </View>
    </Screen>
  );
}

function Screen({ title, order, children, foot }: { title: string; order: Order; children: ReactNode; foot?: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title={title} back={false} right={<T size={14} color={C.mute}>#{order.id}</T>} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 8 }}>{children}</ScrollView>
      {foot && <Bottom>{foot}</Bottom>}
    </View>
  );
}
function Round({ name, color, size = 44 }: { name: IconName; color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} color={C.white} size={size * 0.46} /></View>;
}
function PayNote({ order: o }: { order: Order }) {
  const due = o.cod && !o.paidBy;
  const text = due ? `Collect ${rupees(o.total)} from the customer.` : o.paidBy === 'cash' ? `${rupees(o.total)} cash collected.` : o.paidBy === 'upi' ? 'Paid by UPI at the door.' : 'Already paid. No cash to collect.';
  return <View style={[s.row, { backgroundColor: due ? C.peach : C.mint, borderRadius: 16, padding: 16, gap: 14, marginTop: 4 }]}><Icon name={due ? 'cash' : 'check'} color={due ? C.orange : C.green} /><T size={14} weight={600} style={{ flex: 1 }}>{text}</T></View>;
}

function Contact({ order: o, style }: { order: Order; style?: StyleProp<ViewStyle> }) {
  const { home } = useStore();
  const [note, setNote] = useState(false);
  // Demo customers have made-up numbers, which could belong to a real person.
  const open = (kind: 'tel' | 'sms') => { if (home?.demo) setNote(true); else Linking.openURL(`${kind}:+91${o.customer?.phone}`).catch(() => {}); };
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {([['tel', 'Call customer', 'call'], ['sms', 'Message', 'chat']] as const).map(([kind, name, icon]) => (
          <Pressable key={kind} accessibilityRole="button" onPress={() => open(kind)} style={[s.row, { flex: 1, height: 50, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white, justifyContent: 'center', gap: 10 }]}><Icon name={icon} color={C.green} size={20} /><T size={14} weight={700}>{name}</T></Pressable>
        ))}
      </View>
      {note && <T size={13} color={C.mute} align="center" accessibilityLiveRegion="polite" style={{ marginTop: 8 }}>Demo: this would open your phone for +91 {o.customer?.phone}</T>}
    </View>
  );
}

function NotAvailable({ order: o }: { order: Order }) {
  const { act, busy } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <View style={[s.card, { borderWidth: 1, borderColor: C.line, marginTop: 4 }]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={[s.row, { padding: 16, gap: 14 }]}><Icon name="help" color={C.green} /><T size={14} weight={600} style={{ flex: 1 }}>Customer is not available</T><Icon name={open ? 'down' : 'right'} color={C.mute} size={18} /></Pressable>
      {open && <View style={{ padding: 16, paddingTop: 0, gap: 12 }}><T size={14} color={C.mute}>Call them and ring the bell first. If nobody comes, take the bag back to the store. This cannot be undone.</T><Contact order={o} /><Button title="Take the bag back" kind="line" busy={busy} onPress={() => act('POST', `orders/${o.id}/return`)} /></View>}
    </View>
  );
}
