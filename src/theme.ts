export const C = {
  green: '#0B3D2E', green2: '#14543F', mint: '#DDEFE5', bg: '#F1F5F2', white: '#FFFFFF', ink: '#12211B', mute: '#5A6B63', line: '#DCE4DF',
  orange: '#D1450B', bright: '#FF8A3D', peach: '#FFE9DC', onGreen: '#BFD8CB', radio: '#8A9A92',
};
export const APP_NAME = 'Your app name';
export const rupees = (paise: number) => '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
