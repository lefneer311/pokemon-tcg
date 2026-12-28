// Additional Classic rules. Every decision goes through the same controller
// as the original decks, including private hand and deck choices.
import { CARDS } from './cards.js';
import { Mon, isBasic, shuffle, isType } from './engine.js';

const basicEnergy = c => c.kind === 'energy' && !c.special;
const pokemon = c => c.kind === 'pokemon';
const trainer = c => c.kind === 'trainer';
const recoverable = c => pokemon(c) || basicEnergy(c);
const types = ['Grass','Fire','Water','Lightning','Psychic','Fighting'];
const both = g => g.players.flatMap(p => g.allMons(p));
const mon = (g,p,list,label) => g.pickMon(p,'target',list,label,{},label);
const card = (g,p,list,label,none=false) => g.pickCard(p,'pick',list,label,{},label,{none,unique:false});
const choose = (g,p,title,values) => g.pick(p,'choice','prompt.gen.title',title,
  values.map(value => ({id:String(value),label:{key:String(value)},ai:0})));
const yes = (g,p,text) => g.yesNo(p,text,{},text);
const toss = (g,atk) => g.flip('attack',{atk});
const take = (list,c) => list.splice(list.indexOf(c),1)[0];
const source = (g,p) => p.bench.length < (g.stadiumIs('gym1-124') ? 4 : 5);
const hasType = t => c => c.kind === 'energy' && isType(c.energyType,t);
const inPlay = (g,k) => both(g).some(m => m.card.powerKind === k && g.powerOn(m));
const canBreed = (g,m,c) => c.stage === 2 && m.card.stage === 0 && m.playedTurn < g.turn && g.turn > 2 &&
  Object.values(CARDS).some(mid => mid.name === c.evolvesFrom && mid.evolvesFrom === m.name);
async function move(g,p,from,to,n,filter,label,optional=false) {
  if (from===p.discard && to===p.hand && g.stadiumIs('basep-42')) return;
  for (let i=0;i<n;i++) {
    const c = await card(g,p,from.filter(filter),label,optional);
    if (!c) break;
    to.push(take(from,c));
  }
}
async function bench(g,p,from,c,damage=0) {
  if (!c || !source(g,p)) return;
  const m = new Mon(take(from,c),g.turn);
  m.damage = damage;
  p.bench.push(m);
  await g.hooks.onBench?.({p:p.idx,card:c});
}
function discardStadium(g) {
  if (!g.stadium) return;
  g.players[g.stadium.owner].discard.push(g.stadium.card);
  g.stadium=null;
}
function returnAll(g,p,m,to) {
  to.push(...g.removeFromPlay(p,m));
  if (to===p.deck) shuffle(to);
}
export function extraTrainer(g,p,c) {
  const o=g.opp(p), own=g.allMons(p), rest=p.hand.filter(x=>x!==c);
  switch (c.tkind) {
    case 'base1-70': case 'base3-62': return source(g,p);
    case 'base1-72': return own.some(m=>m.stack.length>1);
    case 'base1-74': return !g.stadiumIs('basep-42') && rest.length>=2 && p.discard.some(trainer);
    case 'base1-76': return !inPlay(g,'Prehistoric Power') && own.some(m=>rest.some(x=>canBreed(g,m,x)));
    case 'base1-78': return own.length>1;
    case 'base1-83': case 'gym1-109': return rest.length>=2;
    case 'base1-86': return source(g,o) && o.discard.some(isBasic);
    case 'base1-89': return source(g,p) && p.discard.some(isBasic);
    case 'base3-58': return p.bench.length>0;
    case 'base3-61': return p.discard.length>0;
    case 'base5-77': return p.discard.some(recoverable);
    case 'gym1-97': return rest.some(pokemon);
    case 'gym1-105': return !rest.length;
    case 'gym1-111': return !rest.some(isBasic);
    case 'gym1-113': return o.bench.length>0;
    case 'gym1-117': return own.some(m=>m.name.startsWith('Sabrina'));
    case 'gym1-122': return own.some(m=>m.energy.length);
    case 'gym2-101': return own.some(m=>m.name.startsWith('Brock'));
    case 'gym2-105': return own.some(m=>m.name.startsWith('Giovanni') && m.damage);
    case 'gym2-107': return source(g,p) && rest.length>0;
    case 'gym2-111': case 'gym2-118': return rest.length>0;
    case 'gym2-112': return rest.some(x=>x.attacks?.length);
    case 'gym2-115': return p.active.name.startsWith('Koga');
    default: return !c.stadium || !g.stadiumIs(c.stadium);
  }
}
export async function playExtra(g,p,c) {
  const o=g.opp(p), own=g.allMons(p), key=c.tkind;
  const pick = (list,text) => mon(g,p,list,text);
  const flip = () => toss(g,c.name);
  const discard = (n,to=p.discard) => move(g,p,p.hand,to,n,()=>true,to===p.deck?'Choose a card to shuffle back':'Choose a card to discard');
  const search = async (filter,n=1) => {
    await move(g,p,p.deck,p.hand,n,filter,'Choose from your deck',true);
    shuffle(p.deck);
  };
  if (c.stadium) {
    discardStadium(g);
    g.stadium={card:take(p.discard,c),owner:p.idx};
    if (key==='gym1-124') for (const q of [o,p]) if (q.bench.length>4)
      returnAll(g,q,await mon(g,q,q.bench,'Return one Pokémon to your hand'),q.hand);
    return;
  }
  switch (key) {
    case 'basep-16':
      for (const q of [p,o]) g.draw(q,await g.pickNumber(q,'drawN',Math.min(5,q.deck.length),'Computer Error · Draw up to five cards'));
      return true;
    case 'base1-70': case 'base3-62': await bench(g,p,p.discard,c); break;
    case 'base1-72': {
      const m=await pick(own.filter(x=>x.stack.length>1),'Choose a Pokémon to devolve');
      const stage=await card(g,p,m.stack.slice(1),'Discard this evolution and all later stages');
      p.discard.push(...m.stack.splice(m.stack.indexOf(stage)));
      m.status={}; m.effects={}; m.playedTurn=g.turn;
      break;
    }
    case 'base1-73': g.shuffleHandIn(o); g.draw(o,7); break;
    case 'base1-74': {
      const pool=p.discard.filter(x=>x!==c && trainer(x));
      await discard(2);
      p.hand.push(take(p.discard,await card(g,p,pool,'Recover a Trainer')));
      break;
    }
    case 'base1-76': {
      const target=await pick(own.filter(m=>p.hand.some(x=>canBreed(g,m,x))),'Choose a Basic to evolve');
      const next=await card(g,p,p.hand.filter(x=>canBreed(g,target,x)),'Choose a Stage 2');
      await g.perform(p,{kind:'evolve',target,card:next});
      break;
    }
    case 'base1-78': {
      const m=await pick(own,'Return a Basic to your hand');
      const [first,...rest]=g.removeFromPlay(p,m);
      p.hand.push(first); p.discard.push(...rest); await g.refillActive();
      break;
    }
    case 'base1-83': await discard(2,p.deck); shuffle(p.deck); g.draw(p); break;
    case 'base1-86': case 'base1-89': {
      const q=key==='base1-86'?o:p;
      const x=await card(g,p,q.discard.filter(isBasic),'Choose a Basic for the Bench');
      await bench(g,q,q.discard,x,q===p?10*Math.floor(x.hp/20):0);
      break;
    }
    case 'base3-58': returnAll(g,p,await pick(p.bench,'Return a Pokémon to the deck'),p.deck); break;
    case 'base3-61': if (await flip()) await move(g,p,p.discard,p.deck,1,x=>x!==c,'Choose the next card to draw'); break;
    case 'base5-15': for (const q of [p,o]) q.until.faceUp=true; break;
    case 'base5-16': {
      const x=await card(g,p,o.hand,'Inspect the opposing hand and choose a Trainer');
      const t=trainer(x||{})?x:await card(g,p,o.hand.filter(trainer),'Return a Trainer to the deck');
      if (t) { o.deck.push(take(o.hand,t)); shuffle(o.deck); }
      break;
    }
    case 'base5-74':
      if ((!source(g,p)&&!source(g,o)) || !(await yes(g,o,'Fill both Benches from the decks?'))) g.draw(p,2);
      else for (const q of [p,o]) {
        while (source(g,q)) {
          const x=await card(g,q,q.deck.filter(isBasic),'Choose another Basic',true);
          if (!x) break;
          await bench(g,q,q.deck,x);
        }
        shuffle(q.deck);
      }
      break;
    case 'base5-75': {
      let q=p;
      while (await flip()) q=g.opp(q);
      q.active.damage+=10; break;
    }
    case 'base5-77': await move(g,p,p.discard,p.deck,3,recoverable,'Recover Pokémon or basic Energy',true); shuffle(p.deck); break;
    case 'base5-78': p.until.gas=g.turn+1; break;
    case 'base5-79': if (await flip()) g.applyStatus(o.active,'asleep'); break;
    case 'gym1-19': if (await flip()) {
      const n=await g.pickNumber(p,'count',Math.min(3,o.hand.length),'How many cards to shuffle back?');
      o.deck.push(...shuffle(o.hand).splice(0,n)); shuffle(o.deck);
    } break;
    case 'gym1-97': case 'gym2-111': case 'gym2-112': {
      const category=key==='gym2-111', attack=key==='gym2-112';
      const x=await card(g,p,p.hand.filter(y=>category || (attack?y.attacks?.length:pokemon(y))),'Choose your quiz card');
      const answer=category?x.kind:attack?x.name:String(x.hp);
      const alternatives=category?['pokemon','trainer','energy']:attack?
        Object.values(CARDS).filter(y=>y.attacks?.some(a=>a.name===x.attacks[0].name)).map(y=>y.name):
        Array.from({length:12},(_,i)=>String((i+1)*10));
      const guess=await choose(g,o,category?'Guess the card category':attack?'Who uses '+x.attacks[0].name+'?':'Guess the HP of '+x.name,[...new Set([...alternatives,answer])]);
      g.draw(guess===answer?o:p,attack?3:2); break;
    }
    case 'gym1-99': case 'gym1-117': case 'gym2-101': case 'gym2-115': {
      const who=key==='gym2-101'?'Brock':key==='gym1-117'?'Sabrina':null;
      const m=who?await pick(own.filter(x=>x.name.startsWith(who)),'Choose a Pokémon'):p.active;
      m.tools.push({card:take(p.discard,c),expires:key.startsWith('gym1')?g.turn:Infinity}); break;
    }
    case 'gym1-105': g.draw(p,5); break;
    case 'gym1-109': await discard(2,p.deck); await search(x=>pokemon(x)&&x.name.startsWith('Erika'),2); break;
    case 'gym1-111': await search(isBasic); break;
    case 'gym1-112':
      if (await yes(g,o,'Both players take a Prize?')) {
        for (const q of [p,o]) await g.takePrize(q);
        if (!p.prizes.length || !o.prizes.length) g.setWinner(!p.prizes.length&&!o.prizes.length?'draw':p.prizes.length?o:p,'reason.prizes');
      } else g.draw(p);
      break;
    case 'gym1-113':
      if (!(await flip()) || !(await flip())) return true;
      returnAll(g,o,await pick(o.bench,'Return an opposing Pokémon to hand'),o.hand); break;
    case 'gym1-116': p.flags.recall=true; break;
    case 'gym1-119':
      if (!(await flip())) return true;
      o.until.hiddenHand=o.hand.splice(0); break;
    case 'gym1-122': for (const m of own) await move(g,p,m.energy,p.hand,m.energy.length,()=>true,'Return Energy from '+m.name,true); break;
    case 'gym1-123': {
      const q=await flip()?p:o;
      g.shuffleHandIn(q); g.draw(q,5); break;
    }
    case 'gym1-126': {
      const list=p.discard.filter(x=>x!==c);
      p.discard=[c]; p.deck.push(...list); shuffle(p.deck);
      p.discard.push(...p.deck.splice(-list.length || p.deck.length)); break;
    }
    case 'gym2-103': for (const m of both(g)) await g.heal(m,20); break;
    case 'gym2-105': await g.heal(await pick(own.filter(m=>m.name.startsWith('Giovanni')&&m.damage),'Choose who to heal'),999); p.discard.push(...p.hand.splice(0)); break;
    case 'gym2-107': {
      const x=await card(g,p,p.hand,'Place a card face down');
      const hidden=new Mon(take(p.hand,x),g.turn);
      hidden.effects.secret={src:'ability'};
      p.bench.push(hidden); break;
    }
    case 'gym2-108': {
      const x=p.prizes[await pickPrize(g,p)];
      await card(g,p,[x],'Inspect this Prize');
      if (p.hand.length && await yes(g,o,'Allow a Prize exchange?')) {
        const y=await card(g,p,p.hand,'Choose a replacement Prize');
        p.prizes[p.prizes.indexOf(x)]=y; p.hand[p.hand.indexOf(y)]=x;
      } else g.draw(p);
      break;
    }
    case 'gym2-116': {
      const x=await card(g,p,p.deck.slice(-7).filter(pokemon),'Choose a Pokémon from the top seven',true);
      if (x) p.hand.push(take(p.deck,x));
      shuffle(p.deck); break;
    }
    case 'gym2-118': await discard(1); await search(x=>basicEnergy(x)&&x.energyType==='Water',2); break;
    case 'gym2-120': if (await flip()) await search(()=>true); else p.until.noTrainersUntil=g.turn+2; break;
    case 'gym2-125': p.until.walls=g.turn+1; break;
    default: throw Error('Unknown Classic Trainer '+key);
  }
}

const repeatable = new Set(['Damage Swap','Energy Trans','Strange Behavior']);
export function extraPower(g,p,m) {
  const o=g.opp(p), own=g.allMons(p), foes=g.allMons(o);
  const k=m.card.powerKind;
  if (!k || !g.powerOn(m) || (!repeatable.has(k) && p.flags.powers[m.id])) return false;
  switch (k) {
    case '[Join]': return p.deck.some(pokemon) && [...'JOIN'].every(letter=>p.bench.some(x=>x.name==='Unown ['+letter+']'));
    case 'Special Delivery': return p.deck.length>0;
    case 'Solar Power': return [p.active,o.active].some(x=>x.conditions().length);
    case 'Damage Swap': return own.some(x=>x.damage && own.some(y=>x!==y && y.hpLeft>10));
    case 'Energy Trans': return own.length>1 && own.some(x=>x.energy.some(hasType('Grass')));
    case 'Buzzap': return own.length>1;
    case 'Shift': return both(g).some(x=>x!==m && x.card.type!=='Colorless');
    case 'Heal': return own.some(x=>x.damage);
    case 'Peek': case 'Trickery': return true;
    case 'Step In': return m!==p.active;
    case 'Curse': return foes.length>1 && foes.some(x=>x.damage);
    case 'Strange Behavior': return m.hpLeft>10 && own.some(x=>x!==m && x.damage);
    case 'Cowardice': return m.playedTurn<g.turn;
    case 'Evolutionary Light': return !!p.deck.length;
    case 'Gather Fire': case 'Soak Up': return own.some(x=>x!==m && x.energy.some(hasType(k==='Gather Fire'?'Fire':'Grass')));
    case 'Fragrance Trap': return o.bench.length>0;
    case 'Natural Healing': return !!m.damage;
    case 'Shapeshift': return p.hand.some(x=>x.stage>0);
    default: return false;
  }
}
export async function activate(g,p,m,k) {
  const o=g.opp(p), own=g.allMons(p);
  const pick=(list,title)=>mon(g,p,list,title);
  switch (k) {
    case '[Join]': {
      const found=await card(g,p,p.deck.filter(pokemon),'Choose a Pokémon',true);
      if (found) {
        await g.pickCard(o,'show',[found],'Unown found '+found.name,{},'Revealed Pokémon',{none:true});
        p.hand.push(take(p.deck,found));
      }
      shuffle(p.deck);
      break;
    }
    case 'Special Delivery':
      g.draw(p,1);
      await move(g,p,p.hand,p.deck,1,()=>true,'Return a card to the top of your deck');
      break;
    case 'Solar Power':
      for (const x of [p.active,o.active]) for (const status of ['asleep','confused','paralyzed','poisoned']) delete x.status[status];
      break;
    case 'Damage Swap': case 'Strange Behavior': case 'Curse': {
      const group=k==='Curse'?g.allMons(o):own;
      const valid=x=>k==='Curse'||(x.hpLeft>10&&(k!=='Strange Behavior'||x===m));
      const src=await pick(group.filter(x=>x.damage&&group.some(y=>y!==x&&valid(y))),'Move a damage counter from');
      const dest=await pick(group.filter(x=>x!==src&&valid(x)),'Move the counter to');
      src.damage-=10; dest.damage+=10; break;
    }
    case 'Gather Fire': case 'Soak Up': case 'Energy Trans': {
      const type=k==='Gather Fire'?'Fire':'Grass';
      for (let i=0;i<(k==='Soak Up'?2:1);i++) {
        const targets=own.filter(x=>(k==='Energy Trans'||x!==m)&&x.energy.some(hasType(type)));
        if (!targets.length || (i && !(await yes(g,p,'Move another Energy?')))) break;
        const src=await pick(targets,'Move Energy from');
        const dst=k==='Energy Trans'?await pick(own.filter(x=>x!==src),'Move Energy to'):m;
        await move(g,p,src.energy,dst.energy,1,hasType(type),'Choose Energy to move');
      }
      break;
    }
    case 'Buzzap': {
      const dst=await pick(own.filter(x=>x!==m),'Attach two Energy to');
      const type=await choose(g,p,'Choose an Energy type',types);
      m.damage=m.maxHp;
      const electrode=m.card;
      await g.handleKOs(p);
      if (p.discard.includes(electrode)) {
        take(p.discard,electrode);
        dst.energy.push({...electrode,buzz:type,kind:'energy',energyType:type,provides:2,special:'buzz'});
      }
      break;
    }
    case 'Shift': m.used.shift=await choose(g,p,'Choose a new type',[...new Set(both(g).filter(x=>x!==m).map(x=>x.card.type).filter(t=>t!=='Colorless'))]); break;
    case 'Heal': if (await toss(g,k)) await g.heal(await pick(own.filter(x=>x.damage),'Heal 10 damage'),10); break;
    case 'Natural Healing': await g.heal(m,10); break;
    case 'Step In': g.swapActive(p,m); break;
    case 'Fragrance Trap': if (await toss(g,k)) g.swapActive(o,await pick(o.bench,'Choose the new opposing Active')); break;
    case 'Cowardice': {
      const [first,...rest]=g.removeFromPlay(p,m);
      p.hand.push(first); p.discard.push(...rest); await g.refillActive(); break;
    }
    case 'Evolutionary Light': await move(g,p,p.deck,p.hand,1,x=>x.stage>0,'Find an evolution',true); shuffle(p.deck); break;
    case 'Shapeshift': {
      const x=await card(g,p,p.hand.filter(x=>x.stage>0),'Choose a form');
      m.stack.push(take(p.hand,x)); m.used.shape=true; break;
    }
    case 'Peek': {
      const opts={'Your deck':p.deck.at(-1),'Opponent deck':o.deck.at(-1),'Opponent hand':o.hand[Math.floor(Math.random()*o.hand.length)],'Your Prize':p.prizes[Math.floor(Math.random()*p.prizes.length)]};
      const key=await choose(g,p,'Peek at one card',Object.keys(opts).filter(k=>opts[k]));
      await card(g,p,[opts[key]],'Peek'); break;
    }
    case 'Trickery': {
      const i=await pickPrize(g,p);
      [p.prizes[i],p.deck[p.deck.length-1]]=[p.deck.at(-1),p.prizes[i]]; break;
    }
  }
}
async function pickPrize(g,p) {
  return Number(await g.pick(p,'choice','prompt.gen.title','Choose one Prize',
    p.prizes.map((c,i)=>({id:String(i),label:{key:'Prize '+(i+1)},ai:0}))));
}
export async function evolved(g,p,m) {
  for (const q of [p,g.opp(p)]) for (const x of g.allMons(q)) {
    if (x.card.powerKind!=='Chain Reaction' || !g.powerOn(x) || !await yes(g,q,'Use Chain Reaction?')) continue;
    const next=await card(g,q,q.deck.filter(c=>c.evolvesFrom===x.name),'Evolve Eevee',true);
    if (next) { x.stack.push(take(q.deck,next)); x.effects={}; x.status={}; x.playedTurn=g.turn; }
    shuffle(q.deck);
  }
  if (!g.powerOn(m)) return;
  const o=g.opp(p);
  switch (m.card.powerKind) {
    case 'Summon Minions':
      for (let i=0;i<2 && source(g,p);i++) {
        const x=await card(g,p,p.deck.filter(isBasic),'Bench a Basic from the deck',true);
        if (!x) break;
        await bench(g,p,p.deck,x);
      }
      shuffle(p.deck); break;
    case 'Sneak Attack': {
      const x=await g.pickMonOrNone(p,'target',g.allMons(o),'Choose a target for Sneak Attack');
      if (x) x.damage+=g.damageCalc(m,x,10).d;
      break;
    }
    case 'Reel In': await move(g,p,p.discard,p.hand,3,pokemon,'Recover a Pokémon',true); break;
  }
}
export async function reaction(g,q,m,a) {
  const k=m.card.powerKind;
  if (!g.powerOn(m,{always:true})) return;
  switch (k) {
    case 'Strikes Back': a.damage+=10; break;
    case 'Restless Sleep': if (m.status.asleep) a.damage+=20; break;
    case 'Shock Blast': if (!(await toss(g,k))) { m.damage+=20; a.damage+=20; } break;
    case 'Energy Drain': if (await toss(g,k)) await move(g,q,a.energy,g.opp(q).discard,1,()=>true,'Remove an Energy'); break;
    case 'Fortitude': if (!m.hpLeft && await toss(g,k)) m.damage=m.maxHp-10; break;
    case 'Final Beam': if (!m.hpLeft && await toss(g,k)) a.damage+=g.damageCalc(m,a,20*g.countType(m,'Water')).d; break;
  }
}
export async function classicRoll(g,p,a,d,atk,base) {
  const fx=atk.fx,o=g.opp(p);
  const flip=()=>toss(g,atk.name);
  const heads=async n=>{
    let h=0;
    for (let i=0;i<n;i++) if (await flip()) h++;
    return h;
  };
  if (fx.catPunch) {
    if (await flip()) base=20;
    else if (o.bench.length) await g.spread(a,[[await mon(g,o,o.bench,'Choose who takes 20 damage'),20]]);
  }
  if (fx.comeback) {
    const total=both(g).length, hits=await heads(total);
    base=10*hits;
    a.damage+=10*(total-hits);
  }
  if (fx.hyperFlame) {
    if (await flip()) {
      if (!a.energy.some(hasType('Fire'))) return null;
      await move(g,p,a.energy,p.discard,1,hasType('Fire'),'Discard Fire Energy');
    } else if (a.energy.length) p.discard.push(...a.energy.splice(0));
    else return null;
  }
  if (fx.birthday && await yes(g,p,'Is today your birthday?') && await flip()) base+=50;
  if (fx.marill) base+=10*Math.min(2,Math.max(0,a.energyTypes.length-atk.cost.length));
  if (fx.metalPincer) for (let i=0;i<20 && await flip();i++) base+=10;
  if (fx.seething) base+=10*await heads(a.damage/10);
  if (fx.burningFire) {
    const pool=g.allMons(p).flatMap(x=>x.energy.filter(hasType('Fire')));
    while (pool.length) {
      const en=await card(g,p,pool,'Discard Fire Energy for 10 more damage',true);
      if (!en) break;
      take(pool,en);
      p.discard.push(take(g.allMons(p).find(x=>x.energy.includes(en)).energy,en));
      base+=10;
    }
  }
  if (fx.bolt && d.used.rod) base+=20;
  if (fx.pulled && d.damage) base=10;
  if (fx.emptyEnergy) p.discard.push(...a.energy.splice(0));
  if (fx.hydro) base+=Math.min(40,20*Math.max(0,g.extraWater(a,atk)));
  if (fx.magnetism) base+=p.bench.filter(x=>['Magnemite','Magneton','Dark Magneton'].includes(x.name)).length*10;
  if (fx.partners) base+=g.allMons(p).filter(x=>x.name===fx.partners).length*20;
  if (fx.group) {
    if (source(g,p) && await yes(g,p,'Search for another Zubat?')) {
      await bench(g,p,p.deck,p.deck.find(x=>x.name===a.name));
      shuffle(p.deck);
    }
    base=10*g.allMons(p).filter(x=>x.name===a.name).length;
  }
  if (fx.lariat && g.allMons(p).some(x=>x.name==="Giovanni's Nidoking") && await flip()) base+=50;
  if (fx.poisonPower && a.status.poisoned) base=40;
  if (fx.powerBall) base+=10*await heads(3);
  if (fx.benchFlips) base=20*await heads(o.bench.length);
  if (fx.spirits) base=30*await heads(g.allMons(p).filter(x=>/^Sabrina's (Gastly|Haunter|Gengar)$/.test(x.name)).length);
  if (fx.pendulum) base=20*await heads(d.counters);
  if (fx.roaring || fx.fireball || fx.discharge) {
    const pool=a.energy.filter(hasType(fx.discharge?'Lightning':'Fire'));
    const n=fx.roaring?pool.length:await heads(pool.length);
    base=fx.roaring?20+20*n:atk.base*n;
    for (const x of pool.slice(0,fx.fireball?n:pool.length)) p.discard.push(take(a.energy,x));
  }
  if (fx.lava) {
    const cards=p.deck.splice(-5);
    p.discard.push(...cards);
    base=20*cards.filter(hasType('Fire')).length;
  }
  if (fx.esp) {
    const n=await heads(3);
    if (n===1) g.draw(p);
    if (n===2) base=20;
    if (n===3 && d.card.attacks.length) {
      const pool=d.card.attacks.filter(x=>!x.fx.esp && !x.fx.metronome);
      if (pool.length) {
        const name=await choose(g,p,'Choose an attack',pool.map(x=>x.name));
        await g.resolveAttack(p,pool.find(x=>x.name===name));
        return null;
      }
    }
  }
  if (fx.randomESP && !(await flip())) { g.applyStatus(a,'confused'); return null; }
  if (fx.juxtapose && a.damage<d.maxHp && d.damage<a.maxHp && await flip()) [a.damage,d.damage]=[d.damage,a.damage];
  if (a.card.powerKind==='Frenzy' && a.status.confused && g.powerOn(a,{always:true}) && base>0) base+=30;
  if (a.effects.giant && atk.name==='Pound') base=30;
  return base;
}

export async function classicAfter(g,p,a,d,atk,fx,heads,blocked) {
  const o=g.opp(p), expires=g.turn+1;
  const flip=()=>toss(g,atk.name);
  const pick=(list,label)=>mon(g,p,list,label);
  const spread=(list,n)=>g.spread(a,list.map(x=>[x,n]));
  const discard=(type,n)=>move(g,p,a.energy,p.discard,n,type?hasType(type):()=>true,'Discard Energy');
  const search=async(filter,n=1)=>{
    await move(g,p,p.deck,p.hand,n,filter,'Find a card',true);
    shuffle(p.deck);
  };
  if (fx.growl && !blocked) a.effects.growl={expires,source:d.id,n:fx.growl};
  if (fx.absorb) await move(g,p,p.discard,a.energy,2,c=>c.kind==='energy','Attach Energy from discard',true);
  if (fx.devolve) {
    const targets=both(g).filter(x=>x.stack.length>1 && !(blocked && x===d));
    if (targets.length) {
      const m=await pick(targets,'Choose a Pokémon to devolve');
      g.ownerOf(m).hand.push(m.stack.pop());
      m.status={}; m.effects={}; m.playedTurn=g.turn;
    }
  }
  if (fx.energyControl && o.bench.length && await flip()) {
    const foes=g.allMons(o).filter(x=>!blocked || x!==d);
    const from=foes.filter(x=>x.energy.some(basicEnergy));
    if (from.length && foes.length>1) {
      const src=await pick(from,'Move basic Energy from');
      const dst=await pick(foes.filter(x=>x!==src),'Move Energy to');
      await move(g,p,src.energy,dst.energy,1,basicEnergy,'Choose basic Energy');
    }
  }
  if (fx.texture) {
    if (await yes(g,p,'Change resistance?')) a.effects.resist={type:await choose(g,p,'Choose resistance',types)};
    if (!blocked && d.card.weakness && await yes(g,p,'Change weakness?')) d.effects.weak={type:await choose(g,p,'Choose weakness',types)};
  }
  if (fx.diamondDust && await flip()) {
    if (!blocked) g.applyStatus(d,'paralyzed');
    await spread(o.bench,10);
  }
  if (fx.lightningBurn) {
    if (!await flip()) a.damage+=30;
    else if (o.bench.length) await spread([await pick(o.bench,'Choose who takes 30 damage')],30);
  }
  if (fx.paint && !blocked && await flip()) d.used.shift=await choose(g,p,'Choose type',types);
  if (fx.protectBench) p.until.protectBench=expires;
  if (fx.findBaby && source(g,p)) {
    const baby=await card(g,p,p.deck.filter(c=>c.baby),'Bench a Baby Pokémon',true);
    if (baby) await bench(g,p,p.deck,baby);
    shuffle(p.deck);
  }
  if (fx.spin && p.bench.length && a===p.active) g.swapActive(p,await pick(p.bench,'Choose your new Active'));
  if (fx.painSplit && !blocked) d.damage+=a.damage;
  if (fx.rod) {
    const pool=g.allMons(o).filter(x=>!x.used.rod && (!blocked || x!==d));
    if (pool.length) (await pick(pool,'Place a Lightning Rod marker')).used.rod=true;
  }
  if (fx.bolt) for (const x of both(g)) if (x!==d && x.used.rod) await spread([x],g.damageCalc(a,x,20).d);
  if (fx.convertRes || fx.convertWeak && d.card.weakness && !blocked) {
    const type=await choose(g,p,fx.convertRes?'Choose resistance':'Choose weakness',types);
    if (fx.convertRes) a.effects.resist={type}; else d.effects.weak={type};
  }
  if (fx.friendlyFire) await spread(p.bench,fx.friendlyFire);
  if (fx.chain && d.card.type!=='Colorless') await spread([...p.bench,...o.bench].filter(m=>m.card.type===d.card.type),10);
  if (fx.blizzard) await spread(await flip()?o.bench:p.bench,10);
  if (fx.petal && g.multiHeads>=2 || fx.tailsConfuse && !(await flip())) g.applyStatus(a,'confused');
  if (fx.flipWhirlwind && o.bench.length && d.hpLeft && !blocked && await flip())
    g.swapActive(o,await mon(g,o,o.bench,'Choose the new Active'));
  if (fx.prophecy) {
    const q=await yes(g,p,'Reorder your deck instead of the opposing deck?')?p:o;
    const top=q.deck.splice(-3);
    await move(g,p,top,q.deck,top.length,()=>true,'Place a card on top. Last chosen is drawn first.');
  }
  if (fx.wildfire) {
    const n=await g.pickNumber(p,'count',a.energy.filter(hasType('Fire')).length,'How many Fire Energy to discard?');
    await discard('Fire',n);
    if (n) o.discard.push(...o.deck.splice(-n));
  }
  if (fx.recover || fx.scavenge)
    await move(g,p,p.discard,p.hand,fx.recover||1,fx.recover?c=>c.kind==='energy':trainer,'Choose a card to recover',!!fx.recover);
  if (fx.magnetic && !blocked && o.bench.length && d.energy.some(basicEnergy)) {
    const dst=await pick(o.bench,'Choose an Energy recipient');
    await move(g,p,d.energy,dst.energy,1,basicEnergy,'Move an Energy');
  }
  if (fx.burnOnHit && heads!==false) await discard('Fire',1);
  if (fx.redistribute || fx.electricCurrent) {
    const list=fx.redistribute?[...a.energy]:a.energy.filter(hasType('Lightning')).slice(0,1);
    for (const x of list) {
      const dest=await pick(p.bench,'Move '+x.name+' to a Benched Pokémon');
      (dest?dest.energy:p.discard).push(take(a.energy,x));
    }
  }
  if (fx.thirdEye || fx.kindle) {
    await discard(null,1);
    if (fx.thirdEye) g.draw(p,await g.pickNumber(p,'count',3,'How many cards to draw?'));
  }
  if (fx.shock) {
    if (!(await flip())) a.damage+=fx.shock;
    else if (!blocked) g.applyStatus(d,'paralyzed');
  }
  if (fx.pillar && o.bench.length && a.energy.some(hasType('Fire')) && await yes(g,p,'Discard Fire Energy for 10 Bench damage?')) {
    await discard('Fire',1);
    await spread([await pick(o.bench,'Choose the target')],10);
  }
  if (fx.rapid || fx.lunar && await flip()) {
    const list=fx.rapid?[a]:p.bench;
    const x=await card(g,p,p.deck.filter(c=>list.some(m=>m.name===c.evolvesFrom)),'Choose an evolution',true);
    if (x) {
      const m=await pick(list.filter(y=>y.name===x.evolvesFrom),'Choose the Pokémon to evolve');
      m.stack.push(take(p.deck,x)); m.effects={}; m.status={}; m.playedTurn=g.turn;
    }
    shuffle(p.deck);
  }
  if (fx.mixOpponent) shuffle(o.deck);
  if (fx.mixSelf) shuffle(p.deck);
  if (fx.surpriseThunder && await flip()) await spread(o.bench,await flip()?20:10);
  if (fx.fairy && await flip()) {
    while (g.allMons(p).length>1) {
      const x=await g.pickMonOrNone(p,'target',g.allMons(p),'Return a Pokémon to hand');
      if (!x) break;
      returnAll(g,p,x,p.hand);
    }
  }
  if (fx.charge) await move(g,p,p.discard,a.energy,2,hasType('Lightning'),'Attach a Lightning Energy',true);
  for (const key of ['wall','counter','deflect']) if (fx[key]) a.effects[key]={expires};
  if (fx.images) a.effects.images={};
  if (fx.amplify) await g.spread(a,g.allMons(o).filter(x=>x.damage).map(x=>[x,10]),{counters:true});
  if (fx.restTurn) a.effects.cooldownAll={expires:g.turn+2};
  if (fx.findBasicEnergy) await search(basicEnergy);
  if (fx.pod) await search(x=>/^(Misty's )?Tentac(ool|ruel)$/.test(x.name),p.deck.length);
  if (fx.pollen) {
    let n=0;
    for (let i=0;i<3;i++) if (await flip()) n+=10;
    for (const m of g.allMons(p)) if (n) await g.heal(m,n);
  }
  if (!blocked && (fx.randomESP || fx.distort && (await flip() || await flip()))) g.applyStatus(d,'confused');
  if (fx.wake && !blocked) delete d.status.asleep;
  if (fx.nap && await flip()) { await g.heal(a,30); g.applyStatus(a,'asleep'); }
  if (fx.chargeRecoil) a.damage+=20*(4-g.multiHeads);
  if (fx.loop) await move(g,p,a.energy,p.hand,1,hasType('Psychic'),'Return Psychic Energy');
  if (fx.sleight) {
    const before=p.hand.length;
    await move(g,p,p.hand,p.deck,3,()=>true,'Return a card to your deck',true);
    await search(basicEnergy,before-p.hand.length);
  }
  if (fx.growth && await flip()) await move(g,p,p.hand,a.energy,2,hasType('Grass'),'Attach Grass Energy',true);
  if (fx.storm && await flip() && await flip()) await spread(both(g).filter(x=>x!==a),20);
  if (fx.intimidate && !blocked && d.maxHp<=50) d.effects.noAttack={target:a.id,expires};
  if (fx.giant && await flip()) a.effects.giant={};
  if (fx.kerzap && heads) await discard('Lightning',a.energy.filter(hasType('Lightning')).length);
  if (fx.loseEnergy && !(await flip())) p.discard.push(...a.energy.splice(0));
  if (fx.superRemoval && await flip()) for (const m of g.allMons(o)) if (m!==d||!blocked)
    await move(g,p,m.energy,o.discard,1,()=>true,'Remove Energy from '+m.name);
  if (fx.electroburn) a.damage+=10*g.countType(a,'Lightning');
  if (fx.loseFire && !(await flip())) await discard('Fire',a.energy.filter(hasType('Fire')).length);
  if (fx.overhead && p.bench.length && !(await flip())) await spread([await pick(p.bench,'Choose who takes 20')],20);
  if (fx.poisonPower && a.status.poisoned && !blocked) g.applyStatus(d,'poisoned');
  if (fx.aerial && heads) a.effects.shield={kind:'all',expires};
  if (fx.voltage && await flip()) o.until.noTrainers=expires;
  if (fx.flare && !(await flip())) a.damage+=30;
  if (fx.darkWave) p.until.gas=expires;
  if (fx.damageShift && !blocked) for (const x of g.allMons(p)) if (x.damage) { x.damage-=10; d.damage+=10; }
  if (fx.breakStadium) discardStadium(g);
  if (fx.errand && await flip()) await search(trainer);
  if (fx.surprise && o.hand.length) {
    const x=o.hand[Math.floor(Math.random()*o.hand.length)];
    await card(g,p,[x],'Return this card to the deck');
    o.deck.push(take(o.hand,x)); shuffle(o.deck);
  }
  if (fx.invigorate) {
    const pool=g.players.filter(q=>source(g,q)).flatMap(q=>q.discard.filter(isBasic));
    const x=await card(g,p,pool,'Choose a Basic to revive');
    if (x) {
      const q=g.players.find(q=>q.discard.includes(x));
      await bench(g,q,q.discard,x,Math.floor(x.hp/20)*10);
    }
  }
  if (fx.darts) {
    const m=await pick(g.allMons(o),'Choose a target');
    let n=0;
    for (let i=0;i<3;i++) if (await flip()) n+=10;
    await spread([m],n);
  }
  if (fx.pranks && await flip()) await move(g,p,o.discard,o.deck,1,()=>true,'Choose next opposing draw');
  if (fx.therapy) for (const x of both(g)) await g.heal(x,10);
  if (fx.spore && await flip()) {
    if (!blocked) g.applyStatus(d,'poisoned');
    await spread(o.bench,10);
  }
  if (fx.ink && !blocked && await flip()) d.effects.sandAttack={expires};
  if (fx.bubbles && !(await flip())) a.effects.cooldown={atk:atk.name,expires:g.turn+2};
  if (fx.messenger) { returnAll(g,p,a,p.deck); await search(x=>pokemon(x)&&x.name!==a.name); }
  if (fx.boomerang && await flip()) returnAll(g,p,a,p.hand);
  if (fx.takeAway) returnAll(g,p,a,p.deck);
  if (!blocked && d.hpLeft && o.active===d) {
    if (fx.hurricane) returnAll(g,o,d,o.hand);
    if (fx.takeAway || fx.fling || fx.night && await flip() && await flip()) returnAll(g,o,d,o.deck);
  }
}

export { inPlay };
export function revealSecret(g,p,m) {
  delete m.effects.secret;
  if (!isBasic(m.card)) p.discard.push(...g.removeFromPlay(p,m));
}
