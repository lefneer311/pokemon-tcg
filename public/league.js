import {storyImages} from './cards.js';
import {gameArt,slug} from './artwork.js';
import { designs } from './atelier.js';
import { covers } from './deck-covers.js';
import { route, winCoins } from './kanto.js';

export const baseCoins = winCoins({}, false);
export const winnerCoins = winCoins({badge:true}, true);
export const tokens = { single:'1× booster', five:'5× boosters', ten:'10× boosters', deck:'Preconstructed deck' };
export const skins = {
  ocean: { kind:'back', name:'Midnight Current', colors:['102153','20d7ce'], symbol:'✦' },
  mint: { kind:'coin', name:'Jade coin', colors:['16735a','88ffce'] },
  nova: { kind:'back', name:'Supernova', colors:['471556','ff974b'], symbol:'☀' },
  iris: { kind:'coin', name:'Amethyst coin', colors:['62329e','efbaff'] },
};
// Cover and mint mark. Leaders share their badge ID across coins and sleeves.
const trainers = {
  'Bug Catcher Sam':['grove','✤'], 'Lass Ivy':['rose','✿'],
  Brock:['dune'], 'Youngster Ben':['summit','➤'], 'Fossil Hunter Cal':['jadepeak','◎'],
  'Gambler Lou':['gold','♠'], Misty:['jade'], 'Picnicker June':['grove','☀'],
  'Sailor Gus':['tide','⚓︎'], 'Lt. Surge':['flash'], 'Hiker Finn':['dune','▲'],
  'Channeler Eve':['orbit','☽'], 'Rocker Ray':['flash','♫'], Erika:['grove'],
  'Biker Rex':['forge','⚙︎'], 'Ranger May':['dusk','✥'], Koga:['dusk'],
  'Beauty Kim':['rose','♥'], 'Fisher Ned':['jade','≈'], 'Rocket Grunt':['forge','R'],
  Sabrina:['orbit'], 'Swimmer Jan':['frost','≋'], 'Explorer Sol':['frost','✳'],
  'Swimmer Kai':['jade','≋'], 'Scientist Ada':['halo','⚛︎'], Blaine:['ember'],
  'Ace Trainer Lee':['storm','♠'], 'Tamer Vic':['gold','✦'], Giovanni:['dune'],
  'Black Belt Jin':['jadepeak','✊︎'], 'Champion Gary':['gold','♛'],
  Lorelei:['frost','❄︎'], Bruno:['dune','✊︎'], Agatha:['dusk','☾'], Lance:['ember','♞'],
  Zapdos:['storm','ϟ'], Articuno:['frost','❄︎'], Moltres:['ember','☀'], Mewtwo:['orbit','◈'],
};

export function trainerKit(index, name) {
  const trainer=route[index];
  const [cover,mark]=trainers[name] || ['halo','★'];
  const id=slug(trainer?.badge || name);
  return { cover, title:name, badge:trainer?.badge, mark, trainer:true, coin:id+'-coin', box:slug(name)+'-box' };
}

export const accessories = [];
const leaders = [];
export const rematchLimit = 2;
for (const [index, {name,badge}] of route.entries()) {
  const {cover,mark} = trainerKit(index,name);
  const colors = [covers[cover][1], covers[cover][3]];
  const id = (badge || name).toLowerCase().replace(/[^a-z]+/g,'-');
  const coin = id+'-coin';
  skins[coin] = { kind:'coin', name:name+' coin', colors, badge, mark };
  if (badge) {
    leaders.push(coin);
    skins[badge] = {kind:'back', name:name+' · '+badge+' card back', colors, badge};
  } else {
    const box = id+'-box';
    skins[box] = {kind:'box', name:name+' box', cover, title:name};
    accessories.push({index, name, coin, box, cost:200});
  }
}

export const premium = [];
export const premiumCost = 1500;
for (const {id,name,colors,face,art} of designs) {
  const coin='mint-'+id, back='print-'+id;
  skins[coin]={kind:'coin', name:name+' coin', colors, face};
  skins[back]={kind:'back', name:name+' card back', colors, art};
  premium.push({coin,back});
}

// Two gym months per quarter. Swap tiers six months later.
// Continuous indices keep the collections rotating across calendar years.
export function rotation(month) {
  const [year,m]=month.split('-').map(Number);
  const quarter=Math.floor((m-1)/3);
  const slot=quarter*2+(m-1)%3;
  const pair=(index,kind)=>[0,1].map(offset=>premium[(index*2+offset)%premium.length][kind]);
  const [mid,top]=m%3 ? [leaders[(slot+4)%8],leaders[slot]] : pair(year*4+quarter,'coin');
  const [early,late]=pair(year*12+m-1,'back');
  return {early,mid,late,top};
}

export const tracks = {
  played: [
    [1,40], [2,60], [5,'early'], [10,200], [12,'mid'], [15,320], [25,'late'], [40,'top'],
  ],
  wins: [
    [1,{single:1}], [2,{single:1}], [5,{single:3}], [7,{deck:1,single:2}],
    [8,{single:4}], [10,{single:6}], [12,{deck:1,single:4}], [20,{ten:1}],
  ],
};
export function label(prize) {
  if (typeof prize==='number') return prize+' coins';
  if (typeof prize==='string') return skins[prize].name;
  return Object.entries(prize).map(([key,count]) =>
    key==='single' ? count+' booster token'+(count===1?'':'s') : tokens[key]+' token'
  ).join(' + ');
}
export function season(p, month = new Date().toISOString().slice(0,7)) {
  p.tickets ??= {};
  p.styles ??= { unlocked:[], back:'', coin:'' };
  if (p.monthly?.month !== month) {
    p.monthly = { month, played:0, wins:0, priorStyles:[...p.styles.unlocked] };
  } else if (p.monthly.played>=5) {
    // Existing accounts may have reached this month's milestones on the old track.
    const featured=rotation(month);
    for (const [n,key] of tracks.played) {
      const id=featured[key];
      if (id && p.monthly.played>=n && !p.styles.unlocked.includes(id)) p.styles.unlocked.push(id);
    }
  }
}
export function monthlyPrize(p,prize) {
  if (typeof prize==='string') prize=rotation(p.monthly.month)[prize] ?? prize;
  return typeof prize==='string' && p.monthly.priorStyles?.includes(prize) ? 60 : prize;
}
export function award(p, result, month) {
  season(p,month);
  const win = result==='win', bonuses=[];
  let coins = win ? winnerCoins : baseCoins;
  for (const key of win ? ['played','wins'] : ['played']) {
    const total = ++p.monthly[key];
    const milestone = tracks[key].find(([n])=>n===total);
    if (!milestone) continue;
    const prize = monthlyPrize(p,milestone[1]);
    if (typeof prize==='number') coins+=prize;
    else if (typeof prize==='string') p.styles.unlocked.push(prize);
    else for (const [key,count] of Object.entries(prize)) {
      p.tickets[key]=(p.tickets[key] || 0)+count;
    }
    bonuses.push(label(prize));
  }
  p.coins+=coins;
  return { pvp:result, coins, bonuses };
}

export function coinArt(id) {
  const image=skins[id]?.kind==='coin' && skins[id].badge ? gameArt('coins',id) : storyImages['coins-'+(id || 'default')];
  return image ? `<img class="coin-art" src="${image}" alt="">` : '';
}

export function backArt(id) {
  if (!id) return storyImages['sleeves-default'] || '';
  if (skins[id]?.kind!=='back') return '';
  if (skins[id].badge) return gameArt('sleeves',slug(id));
  const mounted=storyImages['sleeves-'+slug(id)];
  if (mounted) return mounted;
  if (skins[id].art) return skins[id].art;
  const {colors:[dark,light],symbol}=skins[id];
  const rays=Array.from({length:24},(_,i)=>`<path transform="rotate(${i*15} 100 140)" d="M100 140L85 -44H115Z"/>`).join('');
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280">
    <rect width="200" height="280" rx="12" fill="#${dark}"/>
    <g fill="#${light}" opacity=".22">${rays}</g>
    <g stroke="#${light}" stroke-width="4" fill="none"><rect x="9" y="9" width="182" height="262" rx="9"/>
    <circle cx="100" cy="140" r="78"/><circle cx="100" cy="140" r="68" fill="#${dark}"/></g>
    <text x="100"  y="171" font-size="95" text-anchor="middle" fill="#${light}">${symbol}</text></svg>`);
}
