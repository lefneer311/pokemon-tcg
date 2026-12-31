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

export function coverImage(id, title, key = id) {
  const [label,sky,mid,sun,ink,scene] = covers[id];
  let seed = [...key].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,1);
  const rand = n => Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const x = 78+rand(84);
  const ridge = (y,h,step) => `M0 300 ${repeat(240/step+1,i=>'L'+i*step+' '+(y-rand(h)))} V300Z`;
  const peaks = `<path d="M-20 238L${x} 110 270 241Z"/><path fill="#${sun}" d="M${x} 110l-43 51 29-17 10 11 4-22 31 20Z"/>`;
  const motifs = {
    peaks,
    pine: repeat(13,i=>`<path transform="translate(${i*21} 231) scale(${.4+rand(80)/100})" d="M0-122L-16-80H-8L-23-47H-15L-31-7H31L15-47H23L8-80H16Z"/>`),
    sea: repeat(4,i=>`<path transform="translate(${i*12-40} ${152+i*23})" stroke="#${sun}" stroke-width="3" d="M-20 40Q30 60 86 16T189 9Q150 6 168 33T310 0V110H-20Z"/>`),
    bolt: `<path fill="#${sun}" stroke="white" stroke-width="3" d="M153 38L56 157H107L79 228 187 103H130Z"/>`,
    lava: `<path d="M-20 242L98 127H142L265 242Z"/><path fill="#${sun}" d="M98 127H142L179 166 136 141 148 170 120 138 81 195 101 145 62 166Z"/>`+
      repeat(24,()=>`<circle fill="#${sun}" cx="${76+rand(90)}" cy="${58+rand(66)}" r="${1+rand(3)}"/>`),
    ring: `<g transform="rotate(-27 ${x} 108)" fill="none" stroke="#${sun}"><ellipse cx="${x}" cy="108" rx="109" ry="18" stroke-width="6"/><ellipse cx="${x}" cy="108" rx="121" ry="25" stroke-width="2"/></g>`,
    sand: repeat(4,i=>`<path fill="${i%2?'#'+ink:'#'+sky}" d="M0 ${136+i*25}q55 ${i%2?-50:54} 126 6t123 -8v108H0Z"/>`)
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 324">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#${sky}"/><stop offset=".48" stop-color="#${mid}"/><stop offset=".68" stop-color="#${sun}"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0H240V324H0Z"/>
    <g fill="white">${repeat(36,()=>`<circle cx="${rand(240)}" cy="${rand(132)}" r="${rand(16)/10}"/>`)}</g>
    <circle cx="${x}" cy="108" r="61" fill="#${sun}" opacity=".18"/>
    <circle cx="${x}" cy="108" r="49" fill="#${sun}"/>
    <path fill="#${sky}" opacity=".65" d="${ridge(203,65,30)}"/>
    <g fill="#${ink}">${motifs[scene]}<path d="${ridge(253,37,20)}"/><path d="M0 251H240V324H0Z"/></g>
    <g fill="none" stroke="#${sun}"><rect x="9" y="9" width="222" height="306" rx="5"/><path d="M28 247H104L120 237 136 247H212"/></g>
    <g text-anchor="middle" font-family="sans-serif" font-weight="900">
      <text x="120" y="278" fill="white">${boxText(title || label,27)}</text>
      <text x="120" y="300" fill="#${sun}" font-size="10" letter-spacing="3">60 CARD DECK</text>
    </g></svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg).replaceAll("'",'%27');
}
