import Svg, { Path, SvgXml } from 'react-native-svg';
import { C } from './theme';

const pouch = (a: string, b: string) => `<path d="M28 22H68L74 84Q74 90 68 90H28Q22 90 22 84Z" fill="#FFFFFF"/><path d="M26 10H70L68 24H28Z" fill="${a}"/><path d="M25 50Q36 42 48 50T72 50L74 84Q74 90 68 90H28Q22 90 22 84Z" fill="${b}"/><circle cx="48" cy="38" r="7" fill="${a}"/>`;
const loaf = (a: string, b: string, c: string) => `<path d="M14 34Q8 14 30 14H66Q88 14 82 34V80Q82 86 76 86H20Q14 86 14 80Z" fill="${a}"/><path d="M21 36Q15 21 32 21H64Q81 21 75 36V79H21Z" fill="${b}"/><circle cx="38" cy="44" r="3" fill="${c}"/><circle cx="58" cy="56" r="3" fill="${c}"/><circle cx="40" cy="66" r="2.5" fill="${c}"/>`;

const art: Record<string, string> = {
  milk: pouch('#2F7FC1', '#5AA9E0'),
  cream: pouch('#C8553D', '#EFA08D'),
  bread: loaf('#B96F2E', '#F6D9A8', '#E3B977'),
  white: loaf('#D9A35F', '#FFF3DC', '#EFD9AE'),
  eggs: '<ellipse cx="28" cy="46" rx="13" ry="17" fill="#F3D3B0"/><ellipse cx="68" cy="46" rx="13" ry="17" fill="#F3D3B0"/><ellipse cx="48" cy="43" rx="14" ry="19" fill="#FBE4CB"/><path d="M8 52H88L80 82Q79 86 74 86H22Q17 86 16 82Z" fill="#7D8F86"/><path d="M8 52H88L86 60H10Z" fill="#96A79E"/>',
  banana: '<path d="M22 14L32 11Q34 52 82 58L85 66Q46 88 24 54Q14 36 22 14Z" fill="#F2B705"/><path d="M27 13Q28 58 84 62Q50 74 32 50Q22 34 27 13Z" fill="#FFD84A"/><path d="M21 7L30 5L32 13L22 16Z" fill="#6B4A16"/><path d="M81 57L88 60L85 67L80 66Z" fill="#6B4A16"/>',
  veg: '<circle cx="38" cy="58" r="27" fill="#E2412E"/><path d="M38 34L30 26M38 34L48 27M38 34V22" stroke="#2C7A3F" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M60 50Q56 28 74 20Q92 34 80 60Q74 82 66 86Q60 70 60 50Z" fill="#3E9A50"/>',
  onion: '<path d="M48 14Q46 26 30 34Q12 44 16 64Q22 86 48 86T80 64Q84 44 66 34Q50 26 48 14Z" fill="#B0486B"/><path d="M48 30Q34 44 36 62Q38 78 48 86Q58 78 60 62Q62 44 48 30Z" fill="#D27A98"/>',
  chips: '<path d="M20 12L28 16L36 12L44 16L52 12L60 16L68 12L76 16L72 48L76 84L68 88L60 84L52 88L44 84L36 88L28 84L20 88L24 48Z" fill="#E2541B"/><ellipse cx="48" cy="54" rx="18" ry="14" fill="#FFD36B"/><rect x="36" y="27" width="24" height="6" rx="3" fill="#FFFFFF"/>',
  cola: '<path d="M40 6H56V22Q66 30 66 42V84Q66 90 60 90H36Q30 90 30 84V42Q30 30 40 22Z" fill="#7A2E1D"/><rect x="38" y="4" width="20" height="9" rx="2" fill="#D1450B"/><rect x="30" y="46" width="36" height="22" fill="#FFFFFF"/>',
  rice: '<path d="M26 20H70Q82 50 76 84Q75 90 68 90H28Q21 90 20 84Q14 50 26 20Z" fill="#D8B98A"/><path d="M28 10H68L70 22H26Z" fill="#B8935B"/><rect x="32" y="42" width="32" height="28" rx="4" fill="#FFF7EA"/><ellipse cx="48" cy="56" rx="4" ry="8" fill="#D9A441"/>',
  soap: '<rect x="30" y="34" width="38" height="56" rx="8" fill="#4F8FBF"/><rect x="42" y="22" width="14" height="12" fill="#2E6891"/><rect x="36" y="14" width="24" height="8" fill="#2E6891"/><rect x="36" y="50" width="26" height="22" rx="3" fill="#E6F2FA"/>',
  baby: '<circle cx="48" cy="50" r="32" fill="#F6CDB0"/><path d="M48 18Q58 22 52 30" stroke="#7A4A2A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="37" cy="48" r="4" fill="#3B2A20"/><circle cx="59" cy="48" r="4" fill="#3B2A20"/><path d="M38 61Q48 71 58 61" stroke="#3B2A20" stroke-width="4" fill="none" stroke-linecap="round"/>',
  curd: '<path d="M18 34H78L72 80Q71 86 65 86H31Q25 86 24 80Z" fill="#FFFFFF"/><path d="M21 52H75L73 70H23Z" fill="#3E9A50"/><rect x="13" y="24" width="70" height="12" rx="5" fill="#2C7A3F"/><ellipse cx="48" cy="61" rx="12" ry="5" fill="#FFFFFF"/>',
  paneer: '<path d="M12 42L46 26L86 38L52 56Z" fill="#FFFDF6"/><path d="M12 42L52 56V84L12 68Z" fill="#F0E8D4"/><path d="M52 56L86 38V66L52 84Z" fill="#E2D7BC"/>',
  butter: '<path d="M14 46L26 34H84L74 46Z" fill="#FFE58A"/><rect x="14" y="46" width="60" height="28" fill="#FFD24D"/><path d="M74 46L84 34V62L74 74Z" fill="#E9B52E"/><rect x="34" y="46" width="40" height="28" fill="#DDE8F2"/><path d="M34 46L46 34H84L74 46Z" fill="#F2F7FB"/><path d="M74 46L84 34V62L74 74Z" fill="#B9CBDB"/>',
  cheese: '<path d="M10 50L70 22Q86 30 86 50Z" fill="#FFD966"/><path d="M10 50H86V78H10Z" fill="#F5B82E"/><circle cx="30" cy="64" r="6" fill="#D9971A"/><circle cx="56" cy="60" r="4" fill="#D9971A"/><circle cx="70" cy="70" r="5" fill="#D9971A"/>',
  buns: '<path d="M12 48Q12 22 48 22T84 48Z" fill="#D08A3E"/><rect x="10" y="50" width="76" height="8" rx="4" fill="#FFF0D2"/><path d="M12 60H84Q84 76 70 76H26Q12 76 12 60Z" fill="#C27A30"/><ellipse cx="36" cy="34" rx="3" ry="2" fill="#FFF0D2"/><ellipse cx="50" cy="30" rx="3" ry="2" fill="#FFF0D2"/><ellipse cx="62" cy="37" rx="3" ry="2" fill="#FFF0D2"/>',
  basket: '<path d="M30 38L42 14M66 38L54 14" stroke="#0B3D2E" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M12 42H84L77 78Q76 84 70 84H26Q20 84 19 78Z" fill="#D1450B"/><rect x="7" y="35" width="82" height="11" rx="5.5" fill="#FF8A3D"/><path d="M34 56V73M48 56V73M62 56V73" stroke="#FFE9DC" stroke-width="4" stroke-linecap="round"/>',
};

export function Art({ name, size }: { name: string; size: number }) {
  return <SvgXml xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">${art[name] ?? art.basket}</svg>`} width={size} height={size} />;
}

const icons = {
  wallet: 'M3 7H20V20H3ZM3 7L16 3V7M15 13.5H16.5', help: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3C12.2 12.2 12 12.8 12 13.8M12 16.8V17', call: 'M5 3H9L11 8L8.5 10C9.5 12.5 11.5 14.5 14 15.5L16 13L21 15V19C21 20.5 20 21 19 21C10.5 20.5 3.5 13.5 3 5C3 4 3.5 3 5 3Z',
  chat: 'M4 4H20V16H11L6 20V16H4Z', scan: 'M3 8V4H7M17 4H21V8M21 16V20H17M7 20H3V16M7 8V16M11 8V16M14 8V16M17 8V16', del: 'M8 5H21V19H8L2 12ZM11.5 9L17 15M17 9L11.5 15', route: 'M7 21V10H18M13 5L18 10L13 15',
  search: 'M18 11a7 7 0 1 1-14 0a7 7 0 0 1 14 0M16.5 16.5L21 21', home: 'M3 11L12 3L21 11V20H14.5V14H9.5V20H3Z',
  grid: 'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z', bag: 'M5 8H19L20 21H4ZM8.5 10V7A3.5 3.5 0 0 1 15.5 7V10',
  user: 'M16 8a4 4 0 1 1-8 0a4 4 0 0 1 8 0M4 21C4 16.5 7.5 14.5 12 14.5S20 16.5 20 21', down: 'M6 9L12 15L18 9', right: 'M9 6L15 12L9 18',
  back: 'M20 12H4M11 5L4 12L11 19', pin: 'M12 21C7 15.5 5 12.5 5 9.5A7 7 0 0 1 19 9.5C19 12.5 17 15.5 12 21ZM14.5 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0',
  check: 'M5 12.5L10 17.5L19 7', close: 'M6 6L18 18M18 6L6 18', plus: 'M12 5V19M5 12H19', minus: 'M5 12H19',
  card: 'M3 5H21V19H3ZM3 10H21M7 15H11', cash: 'M2 6H22V18H2ZM14.5 12a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0', phone: 'M7 2H17V22H7ZM11 18.5H13',
  bell: 'M6 16V11A6 6 0 0 1 18 11V16L20 18H4ZM10 21H14', refund: 'M4 9H15A5 5 0 0 1 15 19H8M8 5L4 9L8 13', logout: 'M14 4H5V20H14M10 12H21M17 8L21 12L17 16',
  clock: 'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M12 7V12L15.5 14', work: 'M3 8H21V20H3ZM9 8V4H15V8', bin: 'M4 7H20M9 7V4H15V7M6 7L7 21H17L18 7',
  bike: 'M8.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0M20.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0M8.5 17H13L16 11L14 5H17M16 11L18 14.5M3.5 13Q5 10 8 10H12',
};
export type IconName = keyof typeof icons;
export const mapIcons = { bag: icons.bag, home: icons.home, bike: icons.bike };

export function Icon({ name, size = 22, color = C.ink, width = 2 }: { name: IconName; size?: number; color?: string; width?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={icons[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
