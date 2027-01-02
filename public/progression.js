import { CARDS } from './cards.js';
import { route, stock } from './kanto.js';

export const regions = [
  {id:'kanto', name:'Kanto', route},
  {id:'johto', name:'Johto', requires:'kanto'},
];

const sets = new Map(stock.map(({id})=>[id,Object.keys(CARDS).filter(k=>CARDS[k].set===id)]));
export function setRank(owned,id) {
  const cards = sets.get(id);
  if (!cards?.length || !cards.every(k=>owned[k]>=1)) return 0;
  return cards.every(k=>owned[k]>=4) ? 4 : 1;
}

const gyms = route.map((r,i)=>r.badge ? i : -1).filter(i=>i>=0);
const championTitles={Limited:'the Limitbreaker',Unlimited:'the Unlimited',Draft:'the Draft Champion'};
const collections=[
  ['Water','Without Fathom','the Unfathomable'],
  ['Fire','Wushu','the Fire Dragon'],
  ['Grass','Plants and stuff','the Evergreen'],
].map(([type,name,title])=>{
  const ids=Object.keys(CARDS).filter(id=>{
    const c=CARDS[id];
    return (sets.has(c.set) || c.set==='basep') && c.kind==='pokemon' && c.type===type;
  });
  return ['collection-'+type,name,'Own every '+type+' Pokémon printing, including promos',
    p=>ids.length>0 && ids.every(id=>p.owned[id]>=1),title,ids];
});
export const milestones = [
  ...collections,
  ...['Limited','Unlimited','Draft'].flatMap(mode=>['Champion','Runner-up','Bronze'].map((rank,i)=>[
    mode+(i+1),mode+' · '+rank,'Finish '+['first','second','third'][i]+' in a '+mode+' tournament',
    ()=>false,i===0?championTitles[mode]:undefined,
  ])),
  ['start','First steps','Win your first Journey battle',p=>p.progress>0],
  ['badge','Gym debut','Earn your first badge',p=>p.progress>gyms[0]],
  ['league','League qualified','Earn all eight Kanto badges',p=>p.progress>gyms.at(-1)],
  ['kanto','Indigo Plateau','Defeat Champion Gary',p=>p.regions.kanto.champion,'the Kanto Champion'],
  ['gilded','Gold rush','Upgrade a gym badge in Hard Mode',p=>p.regions.kanto.hardProgress>gyms[0]],
  ['master','Against the odds','Finish Kanto in Hard Mode',p=>p.regions.kanto.hardProgress>=route.length,'the Kanto Master'],
  ['build','Deck designer','Save a custom deck',p=>p.custom.length>0],
  ['trade','Fair exchange','Complete a player trade',p=>p.playerTrade],
  ['swap','Local connections','Trade with a Kanto trainer',p=>p.trades.length>0],
  ['hundred','Filling the binder','Own 100 different cards',p=>Object.values(p.owned).filter(n=>n>0).length>=100],
  ['set','Complete collection','Own every card in a Shop set',p=>stock.some(s=>setRank(p.owned,s.id)>0),'the Collector'],
  ['four','Golden collection','Own four of every card in a Shop set',p=>stock.some(s=>setRank(p.owned,s.id)===4),'the Curator'],
  ['promo','Black Star','Earn a promo card',p=>p.promos.length>0],
  ['album','Seeing stars','Earn all 53 Black Star promos',p=>p.promos.length>=53,'the Stargazer'],
  ['legends','Legendary encounters','Win all four legendary encounters',p=>p.legends.length>=4,'the Legend Seeker'],
  ['player','Friendly rivalry','Finish a Story PvP match',p=>p.monthly.played>0],
  ['win','Head to head','Win a Story PvP match',p=>p.monthly.wins>0],
  ['streak','Season veteran','Win 20 Story PvP matches in one month',p=>p.monthly.wins>=20,'the Ace'],
].map(([id,name,goal,test,title,ids])=>({id,name,goal,test,title,ids}));

export function advance(p) {
  p.regions ??= {};
  // Keep the original Kanto counter for existing saves and shop unlocks.
  for (const region of regions) {
    if (!region.route) continue;
    const state = p.regions[region.id] ??= {hard:false,hardProgress:0};
    const progress = region.id==='kanto' ? p.progress : state.progress || 0;
    if (progress>=region.route.length) state.champion=true;
  }
  p.unlockedRegions=regions.filter(r=>!r.requires || p.regions[r.requires]?.champion).map(r=>r.id);
  p.achievements ??= [];
  for (const m of milestones) {
    if (!p.achievements.includes(m.id) && m.test(p)) p.achievements.push(m.id);
  }
}

export function trainerName(p,name) {
  const title=milestones.find(m=>m.id===p.title && p.achievements.includes(m.id))?.title;
  const base=p.trainerName || name[0].toUpperCase()+name.slice(1);
  return title ? base+' '+title : base;
}

// The old route had Kai before Ada and Lee and Vic before Giovanni.
// Keep those wins as credits until the player reaches the relocated battles.
export const priorRoute = route.map(r => r.name);
priorRoute.splice(23, 6, 'Swimmer Kai', 'Scientist Ada', 'Blaine', 'Ace Trainer Lee', 'Tamer Vic', 'Giovanni');
export function migrateJourney(state, key) {
  const won = new Set(priorRoute.slice(0, state[key] || 0));
  state[key] = 0;
  while (won.delete(route[state[key]]?.name)) state[key]++;
  if (won.size) state.routeCredits = [...won];
}

export function clearStop(journey, key) {
  journey[key]++;
  const credits = journey.routeCredits;
  while (credits?.includes(route[journey[key]]?.name)) {
    credits.splice(credits.indexOf(route[journey[key]].name), 1);
    journey[key]++;
  }
  if (!credits?.length) delete journey.routeCredits;
}
