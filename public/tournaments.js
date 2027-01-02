import {capacities,qualifiers} from './cup-format.js';
import {randomInt,randomUUID} from 'node:crypto';
import {CARDS,DECKS} from './cards.js';
import {deckError} from './kanto.js';
import {trainerName} from './progression.js';

const minute=60000, modes=['Limited','Unlimited','Draft'];
export const bots=['Gary','Red','Blue','Jeff','Lass','Ivy','Sam','Rex','Ada','Brock','Misty','Erika','Koga','Sabrina','Blaine','Giovanni'];
const cpuDecks=['zap','brushfire','overgrowth','blackout','water-blast','lightning-bug','power-reserve'];
const sets=['base1','base2','base3','base5'];
const energy=[97,98,99,100,101,102].map(n=>'base1-'+n);
const pick=a=>a[randomInt(a.length)];
function check(ok,msg='Tournament action unavailable.') { if(!ok) throw new RangeError(msg); }
function counts(cards) {
  const list={};
  for(const id of cards) list[id]=(list[id]||0)+1;
  return list;
}

// Ten evolution cores. Each has a second line and two supporting Basics.
export const starters=[
  [46,24,4,28,23,58,61], [63,42,2,65,64,49,48],
  [44,30,15,45,54,52,57], [43,32,1,50,29,58,61],
  [52,34,8,61,40,56,49], [59,38,13,41,25,53,48],
  [69,33,17,45,54,58,57], [55,37,11,61,40,47,48],
  [46,24,4,61,40,36,53], [63,42,2,61,40,56,41],
].map(([a,b,c,d,e,f,g])=>[a,a,a,a,b,b,c,d,d,d,e,e,f,f,g,g,
  91,91,91,92,92,93,94,94,95,95,81,82,84,88].map(n=>'base1-'+n));

function booster(set,pack) {
  const open=()=>pack({owned:{}},set);
  return open().map(id=>{
    // Sampling a random non-energy slot preserves the set's rarity distribution.
    while(CARDS[id].kind==='energy') id=pick(open());
    return id;
  });
}
function inventory(player) {
  const list=counts([...player.starter,...player.picks]);
  for(const id of energy) list[id]=60;
  return list;
}
function suggested(player) {
  const list=counts(player.starter);
  const types=player.starter.map(id=>CARDS[id].type);
  const sources=types.map(type=>energy.find(id=>CARDS[id].energyType===type)).filter(Boolean);
  // Use up to eight drafted trainers and compatible Basics, respecting reprints.
  let added=0;
  for(const id of player.picks) {
    const card=CARDS[id];
    if(card.kind!=='trainer' && !(card.stage===0 && (card.type==='Colorless' || types.includes(card.type)))) continue;
    const count=Object.keys(list).reduce((n,k)=>n+(CARDS[k].name===card.name?list[k]:0),0);
    if(count>=4) continue;
    list[id]=(list[id]||0)+1;
    if(++added===8) break;
  }
  for(let i=0;i<30-added;i++) {
    const id=sources[i%sources.length];
    list[id]=(list[id]||0)+1;
  }
  return list;
}

export function schedule(now) {
  const d=new Date(now);
  d.setDate(d.getDate()+(5-d.getDay()+7)%7);
  d.setHours(17,30,0,0);
  if(+d<now) d.setDate(d.getDate()+7);
  const week=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/604800000);
  return {start:+d,mode:modes[week%3]};
}
export function create(mode,end,capacity=16) {
  check(capacities.includes(capacity),'Choose 16 to 128 players in steps of eight.');
  check(modes.includes(mode),'Select a tournament format.');
  return {id:randomUUID(),mode,end,capacity,doubleElimination:true,phase:'Registration',players:[],rounds:[],step:0,
    fee:mode==='Draft'?800:500,prizes:mode==='Draft'?[1200,500,300]:[4000,2400,1600]};
}
export function enter(t,name,p,data) {
  check(t.phase==='Registration' && t.players.length<(t.capacity??16) && !t.players.some(x=>x.name===name));
  const player={name,label:trainerName(p,name),avatar:p.avatar};
  if(t.mode!=='Draft') {
    const custom=p.custom.find(d=>d.id===data.deck);
    check(p.decks.includes(data.deck) || (t.mode==='Unlimited' && custom),'Choose an eligible deck.');
    player.deck=custom?structuredClone(custom):data.deck;
  }
  if(data.payment==='challenger') {
    check(p.tickets.challenger>0,'No challenger tokens left.');
    p.tickets.challenger--;
  } else {
    check(data.payment==='coins' && p.coins>=t.fee,'Insufficient coins.');
    p.coins-=t.fee;
  }
  t.players.push(player);
}
function shuffle(a) {
  for(let i=a.length-1;i>0;i--) {
    const j=randomInt(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function deal(t,pack) {
  for(const p of t.players) p.hand=booster(sets[Math.floor(t.step/11)],pack);
}
function round(t,ids,now) {
  const early=t.capacity>16?qualifiers(t.capacity):[];
  const qualifier=early[t.rounds.length];
  if(qualifier && !t.rounds.length) {
    // The roster was shuffled before drafting. Byes are not wins.
    t.byes=ids.splice(2*(ids.length-qualifier.survivors));
  }
  // Only legacy events reseed after the opening round.
  if(!t.rounds.length || (!t.doubleElimination && t.rounds.length<3)) {
    // Start with the shuffled roster or previous winners in bracket order.
    // Each exchange converts a human pair and a CPU pair into two mixed games.
    const humanPairs=[],cpuPairs=[];
    for(let i=0;i<ids.length;i+=2) {
      const a=t.players[ids[i]],b=t.players[ids[i+1]];
      if(!a.bot && !b.bot) humanPairs.push(i);
      if(a.bot && b.bot) cpuPairs.push(i);
    }
    while(humanPairs.length && cpuPairs.length) {
      const a=humanPairs.shift(),b=cpuPairs.shift();
      const left=Math.min(a,b)+1,right=Math.max(a,b);
      [ids[left],ids[right]]=[ids[right],ids[left]];
    }
  }
  t.phase='Battle';
  t.end=now+12*minute;
  const games=[];
  for(let i=0;i<ids.length;i+=2) {
    const seats=ids.slice(i,i+2);
    games.push({id:randomUUID(),seats,score:[0,0],joined:seats.filter(k=>t.players[k].bot)});
  }
  if(qualifier) {
    for(const game of games) {
      game.stage=qualifier.name;
      game.knockoutPlace=qualifier.survivors+1;
    }
  } else if(early.length) {
    const n=t.rounds.length-early.length;
    games.forEach((g,i)=>g.stage=n===1 && i===1?'Lower semifinal':
      ['Semifinals','Upper final','Lower final','Grand final','Reset final'][n]);
  } else if(t.doubleElimination) {
    const n=t.rounds.length;
    const upperCount=[8,4,0,2,0,1,0];
    games.forEach((g,i)=>g.stage=n===8?'Reset final':n===7?'Grand final':
      i<upperCount[n]?['Upper 1','Upper 2','','Upper semifinal','','Upper final'][n]:
      ['','Lower 1','Lower 2','Lower 3','Lower 4','Lower 5','Lower final'][n]);
  }
  t.rounds.push(games);
}
// Each wave is a barrier. Cross upper drops into the opposite lower
// half to keep recent opponents apart. Resting players retain their seat.
function nextDouble(r) {
  const wins=games=>games.map(g=>g.winner);
  const losses=games=>games.map(g=>g.loser);
  const cross=(lower,drops)=>lower.flatMap((g,i)=>[g.winner,drops[i^1].loser]);
  switch(r.length) {
    case 1: return [...wins(r[0]),...losses(r[0])];
    case 2: return cross(r[1].slice(4),r[1]);
    case 3: return [...wins(r[1].slice(0,4)),...wins(r[2])];
    case 4: return cross(r[3].slice(2),r[3]);
    case 5: return [...wins(r[3].slice(0,2)),...wins(r[4])];
    case 6: return [r[5][1].winner,r[5][0].loser];
    case 7: return [r[5][0].winner,r[6][0].winner];
    case 8: {
      const final=r[7][0];
      if(final.winner===final.seats[1]) return final.seats;
      break;
    }
  }
}

export function decide(game,winner,reason) {
  if(game.winner!=null) return;
  check(game.seats.includes(winner));
  Object.assign(game,{winner,reason,loser:game.seats.find(i=>i!==winner)});
}
export function breakTie(game,reason) {
  const [a,b]=game.score;
  const both=game.joined.length===1 ? game.joined : game.seats;
  decide(game,a===b?pick(both):game.seats[a>b?0:1],a!==b?reason:both.length===1?'Walkover':'Coin toss');
}
export function advanceEvent(t,now,{pack,credit}) {
  const due=now>=t.end;
  if(t.phase==='Registration' && due) {
    if(!t.players.length) { t.phase='Cancelled'; return; }
    let i=0;
    while(t.players.length<(t.capacity??16)) {
      const label=bots[i%bots.length]+(i<bots.length?'':' '+(1+Math.floor(i/bots.length)));
      t.players.push({bot:true,label,deck:pick(cpuDecks)});
      i++;
    }
    shuffle(t.players);
    if(t.mode!=='Draft') return round(t,t.players.map((_,i)=>i),now);
    for(const p of t.players) {
      const starter=pick(starters).slice();
      // One wildcard alongside the Stage 2 and Professor Oak.
      starter[27]=pick(['base1-71','base1-74','base1-77','base1-79']);
      Object.assign(p,{starter,picks:[]});
    }
    t.phase='Study';
    t.end=now+5*minute;
  } else if(t.phase==='Study' && due) {
    t.phase='Draft';
    deal(t,pack);
    t.end=now+minute;
  } else if(t.phase==='Draft' && (due || t.players.every(p=>p.bot || p.choice!=null))) {
    const hands=t.players.map(p=>{
      p.picks.push(p.hand.splice(p.choice??randomInt(p.hand.length),1)[0]);
      delete p.choice;
      return p.hand;
    });
    t.step++;
    if(t.step===44) {
      t.phase='Build';
      t.end=now+5*minute;
      for(const p of t.players) p.suggested=suggested(p);
    } else {
      if(t.step%11===0) deal(t,pack);
      else t.players.forEach((p,i)=>p.hand=hands[(i+hands.length-1)%hands.length]);
      t.end=now+minute;
    }
  } else if(t.phase==='Build' && (due || t.players.every(p=>p.bot || p.ready))) {
    for(const p of t.players) {
      const list=p.ready || p.suggested;
      p.deck={id:randomUUID(),name:'Draft · '+CARDS[p.starter[6]].name,list,cover:'halo'};
      if(!p.bot) {
        const cards=counts([...p.starter,...p.picks]);
        for(const id of energy) if(list[id]) cards[id]=list[id];
        credit(p,'Draft collection',0,cards);
      }
    }
    round(t,t.players.map((_,i)=>i),now);
  } else if(t.phase==='Battle') {
    const games=t.rounds.at(-1);
    if(due) for(const game of games) if(game.winner==null) breakTie(game,'Prizes');
    if(games.some(g=>g.winner==null)) return;
    if(t.capacity>16) {
      const cutoff=qualifiers(t.capacity).length;
      if(t.rounds.length<=cutoff) {
        const next=games.map(g=>g.winner);
        if(t.rounds.length===1) next.push(...t.byes);
        return round(t,next,now);
      }
      // The final four mirror the last waves of the 16-player bracket.
      const finals=t.rounds.slice(cutoff);
      if(finals.length===1) return round(t,[...games.map(g=>g.winner),...games.map(g=>g.loser)],now);
      if(finals.length===2) return round(t,[games[1].winner,games[0].loser],now);
      if(finals.length===3) return round(t,[finals[1][0].winner,games[0].winner],now);
      const final=games[0];
      if(finals.length===4 && final.winner===final.seats[1]) return round(t,final.seats,now);
      t.podium=[final.winner,final.loser,finals[2][0].loser];
    } else if(t.doubleElimination) {
      const next=nextDouble(t.rounds);
      if(next) return round(t,next,now);
      t.podium=[games[0].winner,games[0].loser,t.rounds[6][0].loser];
    } else if(t.rounds.length===4) {
      t.podium=[games[0].winner,games[0].loser,games[1].winner];
    }
    if(t.podium) {
      t.phase='Finished';
      t.finished=now;
      t.podium.forEach((id,i)=>{
        const p=t.players[id];
        if(!p.bot) credit(p,t.mode+' · place '+(i+1),t.prizes[i],{},t.mode+(i+1));
      });
    } else {
      const next=games.map(g=>g.winner);
      if(t.rounds.length===3) next.push(...games.map(g=>g.loser));
      round(t,next,now);
    }
  }
}
export function draftAction(t,p,data) {
  check(p && !p.bot);
  if(data.op==='pickCard') {
    check(t.phase==='Draft' && t.step===data.step && p.choice==null && Number.isInteger(data.index) && p.hand[data.index]);
    p.choice=data.index;
  } else {
    check(t.phase==='Build' && !p.ready);
    const error=deckError(data.list,inventory(p),CARDS);
    check(!error,error);
    p.ready=data.list;
  }
}
export function activeGame(t,i) {
  return t?.phase==='Battle' && t.rounds.at(-1).find(g=>g.winner==null && g.seats.includes(i));
}
export function view(t,name,now) {
  const next=schedule(now);
  if(!t) return {next,now};
  const {id,phase,mode,fee,prizes,end,step,rounds,podium}=t;
  const i=name==null?-1:t.players.findIndex(p=>p.name===name);
  const p=t.players[i];
  const game=activeGame(t,i);
  const draft=p && ['Study','Draft','Build'].includes(phase);
  return {next,now,id,phase,capacity:t.capacity??16,byes:t.byes,doubleElimination:t.doubleElimination,mode,fee,prizes,end,step,rounds,podium,finished:t.finished,
    roster:t.players.map(p=>({label:p.label,bot:p.bot,avatar:p.avatar})),seat:i,
    game:game?.id,deck:typeof p?.deck==='string'?DECKS[p.deck].name:p?.deck?.name,
    ...(draft && {starter:p.starter,picks:p.picks,hand:p.hand,chosen:p.choice,
      set:sets[Math.floor(step/11)],pool:phase==='Build'?inventory(p):undefined,
      suggested:p.suggested,ready:!!p.ready})};
}
