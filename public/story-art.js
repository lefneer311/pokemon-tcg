// Unmodified OpenMoji SVGs. See vendor/openmoji for attribution and license.
export function illustration(code) {
  return `<img class="kt-icon" src="vendor/openmoji/${code}.svg" alt="">`;
}

export const portraits = {
  'Bug Catcher Sam': '1F466',
  'Lass Ivy': '1F467',
  'Brock': '1F477',
  'Youngster Ben': '1F9D2',
  'Fossil Hunter Cal': '1F9D4',
  'Gambler Lou': '1F935',
  'Misty': '1F469-200D-1F9B0',
  'Picnicker June': '1F471-200D-2640-FE0F',
  'Sailor Gus': '1F468-200D-2708-FE0F',
  'Lt. Surge': '1F482',
  'Hiker Finn': '1F468-200D-1F9B0',
  'Channeler Eve': '1F9D9-200D-2640-FE0F',
  'Rocker Ray': '1F468-200D-1F3A4',
  'Erika': '1F469-200D-1F33E',
  'Biker Rex': '1F6B4-200D-2642-FE0F',
  'Ranger May': '1F469-200D-1F692',
  'Koga': '1F977',
  'Beauty Kim': '1F469-200D-1F3A4',
  'Fisher Ned': '1F9D1-200D-1F33E',
  'Rocket Grunt': '1F9B9-200D-2642-FE0F',
  'Sabrina': '1F9DD-200D-2640-FE0F',
  'Swimmer Jan': '1F3CA-200D-2640-FE0F',
  'Explorer Sol': '1F575',
  'Swimmer Kai': '1F3CA-200D-2642-FE0F',
  'Scientist Ada': '1F469-200D-1F52C',
  'Blaine': '1F468-200D-1F9B2',
  'Ace Trainer Lee': '1F471-200D-2642-FE0F',
  'Tamer Vic': '1F468-200D-1F33E',
  'Giovanni': '1F468-200D-1F4BC',
  'Black Belt Jin': '1F94B',
  'Champion Gary': '1F9B8-200D-2642-FE0F',
};

const symbols = {
  base1: '2B50', base2: '1F334', base3: '1F9B4', base4: '1F48E',
  base5: '1F680', gym1: '1F3C5', gym2: '1F3C6',
  brushfire: '1F30B', overgrowth: '1F33F', zap: '26A1', blackout: '1F94A',
  'water-blast': '1F30A', 'power-reserve': '1F33A', lockdown: '1F980',
  bodyguard: '1F6E1', 'grass-chopper': '1F33E', 'hot-water': '2668',
  'lightning-bug': '1F41D', 'psych-out': '1F52E', thunderstorm: '26C8',
  devastation: '1F300', trouble: '1F40D', brock: '26F0', misty: '1F4A7',
  'gym-brock': '26F0', 'gym-misty': '1F4A7', 'lt-surge': '26A1',
  erika: '1F343', koga: '1F9EA', sabrina: '1F52E', blaine: '1F525',
  giovanni: '1F30D', ash: '1F31F',
};

export function product(key, pack = false, size = 10) {
  const symbol = Object.hasOwn(symbols, key) ? symbols[key] : '1F48E';
  const hue = parseInt(symbol.slice(-3), 16) * 47 % 360;
  return `<span class="kt-package ${pack ? 'foil' : 'box'}" style="--hue:${hue}">
    <small>KANTO</small>${illustration(symbol)}<small>${pack ? size + ' CARDS' : '60 CARDS'}</small>
  </span>`;
}
