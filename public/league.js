import { winCoins } from './kanto.js';

export const baseCoins = winCoins({}, false);
export const winnerCoins = winCoins({badge:true}, true);
export const tokens = { single:'1× booster', five:'5× boosters', ten:'10× boosters', deck:'Preconstructed deck' };
export const skins = {
  ocean: { kind:'back', name:'Midnight Current', colors:['102153','20d7ce'], symbol:'✦' },
  mint: { kind:'coin', name:'Jade coin', colors:['16735a','88ffce'] },
  nova: { kind:'back', name:'Supernova', colors:['471556','ff974b'], symbol:'☀' },
  iris: { kind:'coin', name:'Amethyst coin', colors:['62329e','efbaff'] },
};
export const tracks = {
  played: [
    [1,40], [2,60], [5,'ocean'], [10,200], [12,'mint'], [15,320], [25,'nova'], [40,'iris'],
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
  }
}
export function monthlyPrize(p,prize) {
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

export function backArt(id) {
  if (skins[id]?.kind!=='back') return '';
  const {colors:[dark,light],symbol}=skins[id];
  const rays=Array.from({length:24},(_,i)=>`<path transform="rotate(${i*15} 100 140)" d="M100 140L85 -44H115Z"/>`).join('');
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280">
    <rect width="200" height="280" rx="12" fill="#${dark}"/>
    <g fill="#${light}" opacity=".22">${rays}</g>
    <g stroke="#${light}" stroke-width="4" fill="none"><rect x="9" y="9" width="182" height="262" rx="9"/>
    <circle cx="100" cy="140" r="78"/><circle cx="100" cy="140" r="68" fill="#${dark}"/></g>
    <text x="100" y="171" font-size="95" text-anchor="middle" fill="#${light}">${symbol}</text></svg>`);
}
