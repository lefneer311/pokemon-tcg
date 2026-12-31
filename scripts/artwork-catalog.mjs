// Run from the repository root with node scripts/artwork-catalog.mjs.
import {writeFile} from 'node:fs/promises';
import {slug,aliases,versusScenes} from '../public/artwork.js';
import {CARDS,DECKS} from '../public/cards.js';
import {route,stock} from '../public/kanto.js';
import {trades,expeditions} from '../public/exchanges.js';
import {skins,trainerKit} from '../public/league.js';
import {bots} from '../public/tournaments.js';

import {stickerIds} from '../public/stickers.js';

const rows=new Map();
function add(folder,key,label) {
  const name=folder+'/'+slug(key)+'.png';
  if (!rows.has(name)) rows.set(name,label);
}
add('scenes','academy','Solo battle introduction fallback');
for(const scene of versusScenes) add('scenes',scene,'Battle introduction');
add('maps','kanto-terrain','Kanto terrain beneath live routes');
for(const id of stickerIds) add('stickers',id,'Chat · '+id);
add('buildings','laboratory','Professor’s lab introduction');
for(const [i,r] of route.entries()) {
  add('trainers',r.name,r.name);
  const kit=trainerKit(i,r.name);
  add('coins',kit.coin,r.name+' coin');
  add('decks',kit.box,r.name+' box');
  if (r.badge) add('badges',r.badge,r.badge+' badge');
  if (r.badge) add('gyms',r.name,r.place+' · '+r.name);
}
for(const r of [...route,...trades,...expeditions]) {
  if (r.badge) continue;
  if (r.chamber) add('routes',r.chamber,r.place+' · '+CARDS[r.id].name);
  const indoor=/Lab|Silph|Gym|Elite Four|Anne|Power Plant/.test(r.place);
  add(indoor?'buildings':'routes',r.place,r.place);
}
for(const {trainer} of trades) add('trainers',trainer,trainer);
for(const {id} of expeditions) {
  const name=CARDS[id].name;
  add('trainers',name,name);
  add('decks',name+'-box',name+' box');
  add('coins',name+'-coin',name+' coin');
}
for(const name of bots) if(!aliases[slug(name)]) add('trainers',name,name);
for(const [id,d] of Object.entries(DECKS)) add('decks',id,d.name);
for(const set of stock) add('packs',set.id,set.name);
add('coins','default','Standard coin');
add('sleeves','default','Default card back');
for(const [id,item] of Object.entries(skins)) add(({back:'sleeves',coin:'coins',box:'decks'})[item.kind],id,item.name);
const csv=[['Path under assets','Usage'],...[...rows].sort(([a],[b])=>a.localeCompare(b))]
  .map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n');
await writeFile('docs/artwork.csv',csv+'\n');
