// Stable IDs are stored in account profiles. The SVG is rendered locally.
export const covers = {
  summit: ['First Light','633579','ff7762','ffdf87','271e50','peaks'],
  tide: ['Moonlit Tide','103168','167eac','7efbe7','0b214b','sea'],
  grove: ['Emerald Grove','03454c','36b896','e3fe87','083b39','pine'],
  storm: ['Thunderhead','201959','6955cf','ffdc54','18143a','bolt'],
  ember: ['Caldera','700e36','f24132','ffc650','350d2a','lava'],
  orbit: ['Astral Gate','231558','8d3bd8','ff96db','140f38','ring'],
  dune: ['Amber Dunes','943453','fc9647','fff291','491e41','sand'],
  frost: ['Ice Spires','0a4287','40b6e3','e4ffff','102756','peaks'],
  jade: ['Jade Coast','023855','06a395','ffeda4','0a2943','sea'],
  dusk: ['Twilight Pines','2f185d','d64a87','ffdf90','241531','pine'],
  flash: ['High Voltage','005375','0bbfb4','fff456','0b2445','bolt'],
  forge: ['Obsidian Forge','241139','bb326e','ff844a','130c24','lava'],
  halo: ['Solar Rings','051d46','2167c5','68f7ff','090f35','ring'],
  rose: ['Rose Canyon','622263','e44e83','ffb886','3a114d','sand'],
  jadepeak: ['Cloud Temple','065572','45b99f','ffffc2','103441','peaks'],
  gold: ['Golden Strait','9f283c','ff7a42','ffe781','331533','sea']
};

const themes = {
  ash:'summit', brock:'dune', misty:'tide', brushfire:'ember', overgrowth:'grove', zap:'storm',
  blackout:'forge', 'water-blast':'jade', 'power-reserve':'halo', lockdown:'frost', bodyguard:'jadepeak',
  'grass-chopper':'grove', 'hot-water':'gold', 'lightning-bug':'flash', 'psych-out':'orbit',
  thunderstorm:'storm', devastation:'ember', trouble:'rose', 'gym-brock':'summit', 'gym-misty':'jade',
  'lt-surge':'flash', erika:'grove', sabrina:'orbit', koga:'dusk', blaine:'forge', giovanni:'dune'
};
const types = {Grass:'grove',Fire:'ember',Water:'tide',Psychic:'orbit',Lightning:'storm',Fighting:'dune',
  Colorless:'summit',Metal:'frost',Darkness:'forge',Dragon:'gold',Fairy:'rose'};
export function theme(key, type) {
  return themes[key] || types[type] || 'halo';
}

export const boxNameLimit = 20;

// Measure before XML escaping. Constrain long or unusually wide labels to the frame.
export function boxText(value, maxSize) {
  const letters = [...value.trim().toUpperCase()].slice(0, boxNameLimit);
  const width = letters.reduce((n,c)=>n+(/[MW@]|[^ -~]/.test(c) ? 1.05 : /[I .']/.test(c) ? .36 : .76),0);
  const size = Math.min(maxSize, 200 / width);
  const fit = size < maxSize ? ' textLength="200" lengthAdjust="spacingAndGlyphs"' : '';
  const text = letters.join('').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return `<tspan font-size="${size}"${fit}>${text}</tspan>`;
}

export function coverImage(id) {
  return `art/decks/cover-${id}.webp`;
}
