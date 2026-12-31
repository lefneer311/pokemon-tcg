import {rivalHeadshot} from './rival-avatar.js';
import { route } from './kanto.js';
import { covers, theme, coverImage, boxText } from './deck-covers.js';
import {bundledTrainer,trainerImage,slug,gameArt,versusArt} from './artwork.js';
import { storyImages, DECKS, CARDS } from './cards.js';
// Unmodified OpenMoji SVGs. See vendor/openmoji for attribution and license.
export function illustration(code) {
  return `<img class="kt-icon" src="vendor/openmoji/${code}.svg" alt="">`;
}

export function portrait(r) {
  // Move bundled portraits off the old week-long cache key once.
  const bundled = bundledTrainer(r.name);
  const image = trainerImage(storyImages,r.name) || (bundled && bundled+'?v=2');
  if (image) return `<img class="kt-icon kt-portrait" src="${image}" alt="">`;
  // Legendary encounters use the existing card illustration instead of a human trainer.
  const lead={Zapdos:'base3-15',Articuno:'base3-2',Moltres:'base3-12',Mewtwo:'base1-10'}[r.name];
  if (lead && CARDS[lead]) return `<img class="vs-legend" src="${CARDS[lead].img}" alt="">`;
  return rivalHeadshot(r.name).replace('class="trainer-face"', 'class="kt-icon kt-portrait trainer-face"');
}

const paintedGyms = new Set(['brock','misty','lt-surge','erika','koga','sabrina','blaine','giovanni']);
const paintedRoutes = new Set([
  'viridian-forest','viridian-forest-exit','route-3','mt-moon','route-4','route-6',
  'rock-tunnel','lavender-town','route-8','cycling-road','safari-zone',
  'route-15','route-12','route-19','seafoam-islands','route-21','route-22',
  'victory-road','indigo-plateau','cerulean-cave','route-2','cerulean-city','vermilion-city','cinnabar-island'
]);
const paintedBuildings = new Set([
  'ss-anne','silph-co','cinnabar-lab','power-plant','viridian-gym-entrance',
  'elite-four-i','elite-four-ii','elite-four-iii','elite-four-iv'
]);
export function environment({place,name,badge,chamber}) {
  const location=slug(place);
  const gym=badge && (storyImages['gyms-'+slug(name)] || storyImages['gyms-'+location] || storyImages['gyms-'+slug(badge)]);
  // Shared locations can have a separate expedition backdrop.
  if (chamber) return gameArt('routes',chamber);
  if (location==='laboratory') return storyImages['buildings-laboratory'] ||
    storyImages['routes-laboratory'] || storyImages['buildings-professor-oak-lab'] || storyImages['routes-professor-oak-lab'] || gameArt('buildings',location);
  return gym || storyImages['buildings-'+location] || storyImages['routes-'+location] ||
    (location==='viridian-forest-exit' && storyImages['routes-viridian-forest']) ||
    (badge && paintedGyms.has(slug(name)) && gameArt('gyms',slug(name))) ||
    (paintedBuildings.has(location) && gameArt('buildings',location)) ||
    (paintedRoutes.has(location) ? gameArt('routes',location) : '');
}

const symbols = {
  base1: '2B50', base2: '1F334', base3: '1F9B4', base4: '1F48E',
  base5: '1F680', gym1: '1F3C5', gym2: '1F3C6',
};

// Leaders share their gym deck. Other trainers have a separate shop reward.
const trainerBoxes = new Map(route.map(({name,badge,deck}) => {
  const id = slug(name)+'-box';
  return [id, badge ? deck : id];
}));

function paintedBox(src, title) {
  return `<span class="deck-case painted-box"><img src="${src}" alt="" loading="lazy">
    <svg aria-hidden="true" viewBox="0 0 240 324" preserveAspectRatio="none" text-anchor="middle">
      <rect x="6" y="6" width="228" height="312" rx="3" stroke="#ffe2a5" stroke-opacity=".65" fill="none"/>
      <text x="120" y="284" fill="#fff6df" font-weight="900">${boxText(title,21)}</text>
      <text x="120" y="306" fill="#ffdc95" font-size="11" letter-spacing="3">60 CARD DECK</text>
    </svg></span>`;
}

export function deckBox(key, cover, name, reward, shortName) {
  const d = DECKS[key];
  const image = reward ? storyImages['decks-'+reward] : key && storyImages['decks-'+key];
  if (image && shortName) return paintedBox(image, shortName);
  if (image) return `<img class="kt-retail" src="${image}" loading="lazy" alt="">`;
  const art = reward ? trainerBoxes.get(reward) : Object.hasOwn(DECKS,key) && key;
  if (art) return paintedBox(`art/decks/${art}.webp`,shortName || DECKS[art]?.name || name || 'League');
  const design = Object.hasOwn(covers,cover) ? cover : theme(key,d?.types?.[0]);
  return paintedBox(coverImage(design),shortName || name || covers[design][0]);
}

export function product(key, pack = false) {
  if (!pack) return deckBox(key);
  const mounted = storyImages['packs-'+key];
  if (mounted) return `<img class="kt-retail" src="${mounted}" loading="lazy" alt="">`;
  const symbol = Object.hasOwn(symbols, key) ? symbols[key] : '1F48E';
  const hue = [...key].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,0);
  const rays = Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 50 50)" d="M50 50L42 -25H58Z"/>`).join('');
  return `<span class="kt-package foil" style="--hue:${hue}">
    <svg class="kt-rays" viewBox="0 0 100 100" aria-hidden="true" preserveAspectRatio="none">${rays}</svg>
    <small>KANTO</small>
    ${illustration(symbol)}
    <small>11 CARDS</small>
  </span>`;
}

const insignia = {
  Boulder: '<path fill="#889ba7" d="M10 2h12l8 8v12l-8 8H10l-8-8V10Z"/><path fill="#c8d5de" d="M11 8h10l4 4v8l-4 4H11l-4-4v-8Z"/>',
  Cascade: '<path fill="#26aefa" d="M16 1Q5 14 5 20a11 11 0 0 0 22 0Q27 14 16 1Z"/><path stroke="white" fill="none" d="M10 18q-2 6 4 8"/>',
  Thunder: '<path fill="#ffab28" d="m16 1 4 7 7-3-3 8 7 3-7 4 3 7-8-3-3 7-4-7-7 3 3-8-7-3 7-4-3-7 8 3Z"/><circle fill="#fff46e" cx="16" cy="16" r="7"/>',
  Rainbow: ['#fc615c','#ff9840','#ffdf46','#74d65c','#47cecf','#478be0','#a265da','#f678ae'].map((color,i)=>`<ellipse transform="rotate(${i*45} 16 16)" cx="16" cy="8" rx="4" ry="7" fill="${color}"/>`).join('')+'<circle cx="16" cy="16" r="5" fill="white"/>',
  Soul: '<path fill="#fd679b" d="M16 29Q1 18 2 11C3 2 13 2 16 9 20 2 29 2 30 11Q31 18 16 29Z"/><path stroke="white" d="M6 12q0-4 4-4" fill="none"/>',
  Marsh: '<circle cx="16" cy="16" r="14" fill="#e29a28"/><circle cx="16" cy="16" r="10" fill="#ffdf67"/>',
  Volcano: '<path fill="#ef5033" d="M17 1Q20 10 13 14L8 7Q-5 28 16 31Q35 28 26 10L23 15Z"/><path fill="#ffda44" d="M16 16Q4 29 16 30Q27 29 16 16Z"/>',
  Earth: '<path fill="#41c287" d="M4 28Q0 9 29 2Q28 31 4 28Z"/><path fill="none" d="M2 31 25 7M9 24v-9m6 3h9m-8-2V9"/>',
};
export const badgeIcon = (name, embedded=false) => !embedded
  ? `<svg width="27" height="27" viewBox="0 0 32 32" aria-hidden="true"><image href="${gameArt('badges',slug(name))}" width="32" height="32"/></svg>`
  : `<svg width="27" height="27" viewBox="0 0 32 32" stroke="#253858" stroke-width="1.3" aria-hidden="true">${insignia[name]}</svg>`;

export function matchupArt(opponent, encounter) {
  if (encounter) return environment(encounter) || gameArt('scenes','academy');
  return opponent.npc ? gameArt('scenes','academy') : versusArt();
}
