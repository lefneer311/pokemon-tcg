import { theme, coverImage } from './deck-covers.js';
import { storyImages, DECKS } from './cards.js';
// Unmodified OpenMoji SVGs. See vendor/openmoji for attribution and license.
export function illustration(code) {
  return `<img class="kt-icon" src="vendor/openmoji/${code}.svg" alt="">`;
}

// Original field-guide portraits and enamel gym emblems.
const seals = {
  Boulder:'M14 68L33 30 52 54 66 35 87 68Z',
  Cascade:'M50 18Q15 57 33 72Q50 88 67 72Q85 57 50 18Z',
  Thunder:'M51 18L27 56H48L42 82 75 42H54L65 18Z',
  Rainbow:'M50 51Q12 7 50 20Q88 7 50 51Q93 16 82 52Q93 89 50 51Q89 94 50 81Q11 94 50 51Q7 89 18 52Q7 16 50 51Z',
  Soul:'M50 78L22 47Q14 18 41 26L50 36 59 26Q86 18 78 47Z',
  Marsh:'M14 50Q50 7 86 50Q50 93 14 50ZM38 50A12 12 0 1 0 62 50A12 12 0 1 0 38 50',
  Volcano:'M50 80Q14 72 34 36L43 52 56 16Q99 76 50 80Z',
  Earth:'M20 76Q14 28 80 23Q82 86 30 76L64 39Z',
};
const ink = '#152740';
const palette = ['#199b85','#cf536d','#c37542','#336bae','#7651ac','#b64d30','#0788af','#548247'];
export function portrait(r,i) {
  const mounted = storyImages['trainers-'+r.name.toLowerCase().replaceAll('.','').replaceAll(' ','-')];
  if (mounted) return `<img class="kt-icon kt-portrait" src="${mounted}" alt="">`;
  const color = palette[i%8], skin = ['#f2ae76','#a95d43','#dd895e','#ffcf96'][i%4];
  const hair = ['#312139','#482d21','#d76e35','#1c3049','#704334'][i%5];
  const symbol = seals[r.badge];
  const badge = symbol
    ? `<path fill="${color}" stroke="#ffda74" stroke-width="5" d="M50 5L89 21 93 55 75 83 50 96 25 83 7 55 11 21Z"/>
      <path fill="#fff3b9" fill-rule="evenodd" stroke="${ink}" stroke-width="2" d="${symbol}"/>`
    : '';
  const frame = `<circle cx="50"  cy="50" r="47" fill="${color}"/>
      <path d="M10 59L71 10 82 23 17 77Z" fill="#fff" opacity=".18"/>
      <g stroke="${ink}" stroke-width="3" stroke-linejoin="round">
        <path fill="${ink}" d="M16 81Q50 57 84 81Q50 113 16 81Z"/>
        <path fill="${color}" d="M22 84L35 70 50 80 65 70 78 84Q50 105 22 84Z"/>
        <path fill="${skin}" d="M25 43Q11 40 20 56L26 58Q50 93 74 58L80 56Q89 40 75 43V29H25Z"/>
        <path fill="${hair}" d="${[
          'M23 46Q8 14 44 12Q70 5 82 38L64 33 70 44 45 29 34 40 32 33Z',
          'M24 51Q7 11 50 12Q92 12 76 51L62 29 34 42 38 33Z',
          'M26 45L15 23 30 25 35 11 49 20 63 10 66 21 83 19 74 45 60 31 40 37 34 32Z',
          'M23 46Q7 21 30 20Q48 0 62 18Q90 16 76 48L66 33Q50 43 32 33Z'
        ][i%4]}"/>
        ${[0,3,7,10,15,18,22].includes(i)?`<path fill="#ffd576" d="M15 36Q23 6 52 9Q75 8 83 36L92 40H9Z"/>`:''}
        ${[4,5,11,19,21,23,24,26].includes(i)?'<g fill="#cff4ff"><circle cx="38" cy="49" r="10"/><circle cx="62" cy="49" r="10"/><path d="M48 48h4"/></g>':''}
        <path stroke-linecap="round" stroke-width="5" d="M38 48v3M62 48v3"/>
        <path fill="none" stroke-linecap="round" d="M42 61q8 ${i%3?8:3} 16 -1"/>
      </g>`;
  return `<svg class="kt-icon kt-portrait" viewBox="0 0 100 100" aria-hidden="true">${frame}<g transform="translate(56 55) scale(.45)">${badge}</g></svg>`;
}

const symbols = {
  base1: '2B50', base2: '1F334', base3: '1F9B4', base4: '1F48E',
  base5: '1F680', gym1: '1F3C5', gym2: '1F3C6',
};

export function deckBox(key, cover, name) {
  const d = DECKS[key];
  const image = storyImages['decks-'+key];
  if (image) return `<img class="kt-retail" src="${image}" loading="lazy" alt="">`;
  const src = coverImage(cover || theme(key,d?.types?.[0]), name || d?.name, d ? key : cover || 'halo');
  return `<span class="deck-case"><img src="${src}" alt="" loading="lazy"></span>`;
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
export const badgeIcon = name => `<svg width="27" height="27" viewBox="0 0 32 32" stroke="#253858" stroke-width="1.3" aria-hidden="true">${insignia[name]}</svg>`;
