import {gameArt} from './artwork.js';
import { route } from './kanto.js';

import { trades, expeditions } from './exchanges.js';

const optionalPlaces = {
  'Route 2': [142, 254], 'Cerulean City': [600, 117],
  'Vermilion City': [480, 371], 'Cinnabar Island': [200, 501],
  'Power Plant': [760, 195], 'Seafoam Islands': [398, 516],
  'Victory Road': [120, 166], 'Cerulean Cave': [476, 40],
};

// Locations use the same 800 × 600 grid as the coast and roads below.
// Optional label offsets keep adjacent stops legible in the city centers.
const places = {
  'Viridian Forest': [200, 238, 'Viridian Forest', 85, 5],
  'Viridian Forest exit': [200, 174, 'Forest exit', 68, 5],
  'Pewter City': [200, 90, 'Pewter', 0, -32],
  'Route 3': [286, 90, 'R3'],
  'Mt. Moon': [370, 90, 'Mt. Moon'],
  'Route 4': [452, 90, 'R4'],
  'Cerulean City': [540, 90, 'Cerulean', 0, -32],
  'Route 6': [540, 310, 'R6', -43, 5],
  'S.S. Anne': [610, 377, 'S.S. Anne', 0, -32],
  'Vermilion City': [540, 377, 'Vermilion'],
  'Rock Tunnel': [713, 141, 'Rock Tunnel', 0, -32],
  'Lavender Town': [713, 238, 'Lavender'],
  'Route 8': [623, 238, 'R8'],
  'Celadon City': [395, 238, 'Celadon', 0, -32],
  'Cycling Road': [353, 347, 'Cycling Rd', 71, 5],
  'Safari Zone': [458, 422, 'Safari Zone', -79, 5],
  'Fuchsia City': [458, 482, 'Fuchsia', 67, 6],
  'Route 15': [618, 482, 'R15'],
  'Route 12': [713, 361, 'R12'],
  'Silph Co.': [480, 238, 'Silph Co.', 0, -32],
  'Saffron City': [540, 238, 'Saffron'],
  'Route 19': [458, 550, 'R19'],
  'Seafoam Islands': [344, 550, 'Seafoam'],
  'Route 21': [200, 468, 'R21', -44, 5],
  'Cinnabar Lab': [260, 550, 'Lab'],
  'Cinnabar Island': [200, 550, 'Cinnabar', -72, 5],
  'Route 22': [81, 310, 'R22'],
  'Viridian Gym entrance': [141, 310, 'Gym gate', 0, -32],
  'Viridian City': [200, 310, 'Viridian', 67, 5],
  'Victory Road': [65, 208, 'Victory Rd'],
  'Elite Four I': [32, 148, ''],
  'Elite Four II': [32, 90, ''],
  'Elite Four III': [32, 32, ''],
  'Elite Four IV': [98, 32, ''],
  'Indigo Plateau': [98, 90, 'Gary', 0, 39],
};

// Regional specialties differ from the energy types in the leaders' decks.
const gyms = {
  Boulder: ['Rock','#753c23','#f4ab56','<path d="M2 15 7 6l9-2 6 11-5 5H7Z"/><path fill="#ffdb94" d="m7 6 5 5 4-7Z"/><path fill="#b96232" d="m12 11 10 4-5 5H7Z"/>'],
  Cascade: ['Water','#055578','#4adfff','<path d="M12 2Q4 11 4 14a8 8 0 0 0 16 0q0-3-8-12Z"/><path d="M7 14q0 3 3 4" fill="none" stroke="white" stroke-width="2"/>'],
  Thunder: ['Electric','#282260','#ffe139','<path d="M12 2h8l-7 8h7L5 23l5-10H4Z"/>'],
  Rainbow: ['Grass','#07543e','#95ee53','<path d="M5 19Q0 7 21 3q0 20-16 16Z"/><path d="M3 22 16 9m-6 6v-5m2 3h4" stroke="#206332"/>'],
  Soul: ['Poison','#502063','#ed97ff','<path d="M3 11a9 9 0 1 1 18 0q0 5-5 6v4H8v-4q-5-1-5-6Z"/><g fill="#401646" stroke="none"><circle cx="8" cy="11" r="2.6"/><circle cx="16" cy="11" r="2.6"/><path d="m12 13 2 3h-4Z"/></g><path d="M11 21v-3m2 3v-3" stroke="#401646"/>'],
  Marsh: ['Psychic','#91205f','#ffadce','<path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="5" fill="#641755"/><circle cx="11" cy="10" r="2" fill="white" stroke="none"/>'],
  Volcano: ['Fire','#871e17','#ff6327','<path d="M11 1q7 4 6 10l3-3C29 25-3 27 5 9l2 3q5-4 4-11Z"/><path d="M12 11Q4 21 12 21t0-10" fill="#ffec6b" stroke="none"/>'],
  Earth: ['Ground','#69301f','#e79551','<path d="M2 16 12 21l10-5M2 11l10 5 10-5" fill="none" stroke-width="2.6"/><path d="m2 7 10-5 10 5-10 5Z"/><path d="m10 4 4 2-4 2 3 2" stroke="#753916" fill="none"/>'],
};

function emblem([,ground,ink,shape]) {
  return `<svg viewBox="-4 -4 32 32" aria-hidden="true">
    <circle cx="12" cy="12" r="15" fill="${ground}" stroke="#ffce72" stroke-width="1.6"/>
    <g fill="${ink}" stroke="#ffe8a8" stroke-linejoin="round" stroke-linecap="round">${shape}</g>
  </svg>`;
}

const icons = {
  trainer: ['Trainer','#07534e','#ffdf94','<path d="M3 20q1-6 9-6t9 6Z"/><circle cx="12" cy="9" r="4"/><path fill="#f86345" d="M6 9a6 6 0 0 1 12 0H3Z"/>'],
  league: ['Champion','#782441','#ffbf37','<path d="M3 7l5 4 4-8 4 8 5-4-3 11H6Z"/><path d="M6 21h12" stroke-width="2"/><circle cx="12" cy="14" r="2" fill="#c32c48"/>'],
  trade: ['Trade','#932558','#ffe6af','<path d="M2 7h13V3l7 6H2Zm20 10H9v4l-7-6h20Z" stroke-width="2"/>'],
  legendary: ['Legendary','#422487','#fff0aa','<path d="m12 1 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><path fill="#fc8130" d="m12 7 3 5-3 4-3-4Z"/>'],
};

export function regionMap(progress, completedTrades = [], legends = []) {
  const locations = route.map(r => places[r.place]);
  const labels = locations.map(([x,y,label,dx=0,dy=39]) =>
    `<text x="${x+dx}" y="${y+dy}">${label}</text>`).join('');
  const pins = route.map((r, i) => {
    const [x,y] = locations[i];
    const kind = r.badge ? 'gym' : r.place === 'Indigo Plateau' ? 'league' : 'trainer';
    const state = i < progress ? 'Cleared' : i === progress ? 'Next' : 'Locked';
    const gym = gyms[r.badge];
    const title = `${i+1}. ${r.place} · ${r.name}${gym ? " · "+gym[0]+" Gym" : ""} · ${state}`;
    return `<button class="kt-pin ${kind} ${state}" style="left:${x/8}%;top:${y/6}%"
      title="${title}" aria-label="${title}" ${i > progress ? 'disabled' : ''}>
      ${emblem(gym || (r.featured
        ? ['Elite','#28346e','#ffe69c',`<text x="12" y="18" text-anchor="middle" font-size="16" font-weight="bold">${r.place.split(" ").at(-1)}</text>`]
        : icons[kind]))}</button>`;
  }).join('');
  const optional = [...trades, ...expeditions].map(q => {
    const [x,y] = optionalPlaces[q.place];
    const done = (q.want ? completedTrades : legends).includes(q.id);
    const state = done ? 'Complete' : progress < q.unlock ? 'Locked' : 'Open';
    const title = `Optional · ${q.place} · ${q.trainer || 'Legendary battle'} · ${done && !q.want?'Rematch':state}`;
    return `<button class="kt-side-pin ${state}" data-side="${q.id}" style="left:${x/8}%;top:${y/6}%"
      title="${title}" aria-label="${title}" aria-pressed="false">${emblem(q.want ? icons.trade : icons.legendary)}</button>`;
  }).join('');
  return `<div class="kt-atlas" role="group" aria-label="Kanto battle map">
    <div class="kt-terrain">
    <svg viewBox="0 0 800 600" aria-hidden="true">
      <defs>
        <pattern id="waves" width="42" height="24" patternUnits="userSpaceOnUse">
          <path d="M3 12q6 6 12 0t12 0" fill="none" stroke="#fff" opacity=".35" stroke-width="2"/>
        </pattern>
        <pattern id="pines" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M6 1 0 15h12ZM22 16l-6 14h12Z" fill="#47966d"/>
        </pattern>
        <path id="roads" d="M200 408V90H713V482H353V238H713M540 90V377H610M98 90V32H32V148L65 208V310H200M458 422V482"/>
      </defs>
      <rect width="800" height="600" fill="#74cbe8"/>
      <rect width="800" height="600" fill="url(#waves)"/>
      <g stroke="#f9e9ad" stroke-width="9" stroke-linejoin="round" fill="#bde195">
        <path d="M-10 480H84L116 442H236L262 416V389L310 350V277H378V320L415 359H476L516 393H570V334H648L680 366V438H510L480 413H440L407 448H364V488L390 511H749V312L777 276V195L816 160V-10H-10Z"/>
        <path d="M159 548l30-25h78l22 27-15 23H178ZM313 550l22-21 32 5 8 25-47 6Z"/>
      </g>
      <path fill="#85c581" d="M0 0H800V50L749 92H625L590 44H217L124 141H0ZM95 183l55-54h110l66 59-29 89H156Z"/>
      <path fill="url(#pines)" d="M101 174l42-38h122l64 55-39 78H150ZM366 256h92l38 56-41 22h-53ZM5 348h122v65H5ZM580 133h88v70h-88Z"/>
      <g fill="#9e9879" stroke="#777c69" stroke-width="3" stroke-linejoin="round">
        <path d="M296 76l44-55 21 28 27-41 56 68Z M652 162l35-56 24 35 33-64 36 85Z M8 188l29-56 18 25 30-42 28 73Z"/>
      </g>
      <path fill="#fffae4" d="M326 41l14-18 14 19-14-6ZM371 38l17-28 22 28-21-8ZM731 107l13-27 12 27-12-7Z"/>
      <image href="${gameArt('maps','kanto-terrain')}" width="800" height="600" preserveAspectRatio="none"/>
      <use href="#roads" stroke="#be935b" stroke-width="16" fill="none" stroke-linejoin="round"/>
      <use href="#roads" stroke="#fff2bc" stroke-width="10" fill="none" stroke-linejoin="round"/>
      <path d="M200 408V550H458V482M610 377H713" fill="none" stroke="#edfcff" stroke-width="6" stroke-dasharray="10 7"/>
      <circle cx="200" cy="408" r="8" fill="#e77742" stroke="white" stroke-width="3"/>
      <g text-anchor="middle" font-size="15" font-weight="800" fill="#173c4b" stroke="#fffde9" stroke-width="4" paint-order="stroke" stroke-linejoin="round">
        <text x="139" y="413">Pallet Town</text>${labels}
      </g>
      <text x="598" y="569" fill="#ffefbf" stroke="#123e54" stroke-width="4" paint-order="stroke" font-size="24" font-weight="900" letter-spacing="6">KANTO</text>
    </svg>
    ${pins}${optional}</div></div>`;
}
