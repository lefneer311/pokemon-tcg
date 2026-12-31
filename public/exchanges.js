import { CARDS, DECKS } from './cards.js';
import { finish } from './boosters.js';
import { route } from './kanto.js';

export const values = { 'Basic Energy':1, Common:2, Uncommon:5, Rare:15, 'Holo rare':30, 'Secret rare':75 };
export const price = id => values[finish(CARDS[id])];

export const defaultReserve = 4;

// Decks share copies. Reserve the largest requirement for each printing.
export function available(p) {
  const free = {};
  const reserve = p.reserve ?? defaultReserve;
  for (const [id,n] of Object.entries(p.owned)) free[id] = Math.max(0,n-reserve);
  for (const deck of [...p.decks.map(key=>DECKS[key]), ...p.custom]) {
    for (const [id,n] of Object.entries(deck.list)) free[id] = Math.max(0,Math.min(free[id] || 0,(p.owned[id] || 0)-n));
  }
  for (const id of p.favorites) free[id] = 0;
  return free;
}

export function surplus(p, energy, keep) {
  const free = available(p), list = {};
  for (const [id,n] of Object.entries(p.owned)) {
    if (CARDS[id].set==='basep' || (finish(CARDS[id]) === 'Basic Energy') !== energy || p.trading.includes(id)) continue;
    const count = energy ? Math.min(free[id], n - keep) : free[id];
    if (count > 0) list[id] = count;
  }
  return list;
}

function after(name) {
  const index = route.findIndex(r=>r.name===name);
  if (index < 0) throw Error('Unknown encounter '+name);
  return index+1;
}
export const trades = [
  ['route2','Route 2','Collector Reed','Brock','Abra','base2-22'],
  ['cerulean','Cerulean City','Swimmer Tess','Misty','Poliwhirl','base1-31'],
  ['vermilion','Vermilion City','Bird Keeper Finn','Sailor Gus','Spearow','base1-27'],
  ['cinnabar','Cinnabar Island','Engineer Max','Scientist Ada','Raichu','base1-21'],
].map(([id,place,trainer,gate,want,give])=>({id,place,trainer,gate,want,give,unlock:after(gate)}));

// Side encounters use the normal server battle flow, outside the route sequence.
export const expeditions = [
  ['Power Plant','Koga','base3-15',100,20,58,'Follow the power lines across Route 10 after earning Surf.'],
  ['Seafoam Islands','Explorer Sol','base3-2',102,41,65,'Take the lower passage past the boulders to reach the frozen chamber.','seafoam-islands-frozen-chamber'],
  ['Victory Road','Giovanni','base3-12',98,36,60,'With all eight badges, descend into the fire cavern before the League.','victory-road-fire-cavern'],
  ['Cerulean Cave','Champion Gary','base1-10',101,31,49,'Return to Cerulean as Champion and explore the deepest chamber.'],
].map(([place,gate,id,energy,a,b,story,chamber],i)=>({
  place,gate,id,story,chamber,unlock:after(gate),index:route.length+i,
  enemy:{lead:id,list:{[id]:4,['base1-'+a]:4,['base1-'+b]:4,['base1-'+energy]:24,
    'base1-91':4,'base1-94':4,'base1-95':4,'base1-93':4,'base1-92':4,'base1-88':4}},
}));
