import {appearance,headshot,validAvatar} from '../public/avatar.js';
import {rivalHeadshot} from '../public/rival-avatar.js';
import {Game,Mon} from '../public/engine.js';
import {restrictions} from '../public/battle-challenges.js';
// Use an isolated in-memory database. Rewards are never accepted from HTTP.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { story, battle, victory } from '../story.mjs';
import { matchmaking } from '../matchmaking.mjs';
import { DECKS, CARDS, MODERN_GROUPS } from '../public/cards.js';
import { existsSync } from 'node:fs';
import { portrait, product } from '../public/story-art.js';
import { rarity } from '../public/boosters.js';
import { regionMap } from '../public/kanto-map.js';
import { route, catalog, stock, deckError } from '../public/kanto.js';

import { trainerKit, equipment } from '../public/playmat.js';

assert.equal(new Set(route.map(r=>rivalHeadshot(r.name))).size,route.length);
for (const [index, trainer] of route.entries()) {
  assert.match(rivalHeadshot(trainer.name), /<svg/);
  const kit = trainerKit(index, trainer.name);
  assert.equal(kit.badge, trainer.badge);
  assert.ok(kit.badge || (kit.mark && kit.mark !== '★'), trainer.name);
  assert.ok(equipment(kit).box);
}

function checkBoosters(reward, set, count = 1) {
  assert.equal(reward.set, set);
  assert.equal(reward.cards.length, 11 * count);
  for (let i = 0; i < count; i++) {
    const pack = reward.cards.slice(i * 11, (i + 1) * 11);
    assert.equal(new Set(pack).size, 11);
    const counts = {};
    for (const id of pack) {
      const level = rarity(CARDS[id]);
      assert.equal(CARDS[id].set, set);
      counts[level] = (counts[level] || 0) + 1;
    }
    const energy = ({base1:2,base4:2,gym1:1,gym2:1})[set] || 0;
    assert.deepEqual(counts, { Common: 7-energy, ...(energy && {'Basic Energy':energy}), Uncommon: 3, Rare: 1 });
  }
}

// Make every opening card a Basic to avoid random bonus draws during setup.
const ids=restrictions.map(r=>r.id);
const bot={choose:(g,p,prompt)=>prompt.options[0].id,setupBench:()=>[]};
for(const hard of [false,true]) {
  for(let mask=0;mask<16;mask++) {
    const challenges=ids.filter((id,i)=>mask & (1<<i));
    const g=new Game({decks:['ash','ash'],controllers:[bot,bot],hard,challenges});
    for(const p of g.players) p.deck=Array.from({length:60},(_,uid)=>({...CARDS['base1-58'],uid:uid+1}));
    await g.setup();
    for(const p of g.players) {
      const limited=id=>p.idx===0 && challenges.includes(id);
      const initial=hard?(p.idx?8:5):7;
      assert.equal(p.hand.length+1,initial-(limited('shortHand')?2:0));
      p.bench=[new Mon({...CARDS['base1-46'],uid:100},0)];
      p.active.energy=[CARDS['base1-100'],CARDS['base1-100']];
      p.hand=[CARDS['base1-91'],CARDS['base1-100']];
      g.turn=4;
      const actions=g.legalActions(p);
      assert.equal(actions.some(a=>a.kind==='trainer'),!limited('noTrainers'));
      assert.equal(actions.some(a=>a.kind==='retreat'),!limited('noRetreat'));
      assert.equal(actions.some(a=>a.kind==='energy' && a.target===p.bench[0]),!limited('activeEnergy'));
      assert.ok(actions.some(a=>a.kind==='energy' && a.target===p.active));
      assert.ok(actions.some(a=>a.kind==='attack'));
    }
  }
}

process.env.STORY_DB = ':memory:';
// Advance the server clock between repeat gym fixtures without delaying workers.
const realNow=Date.now;
let offset=0;
Date.now=()=>realNow()+offset;
function rest(){offset+=61*60000}
const server = createServer((req, res) => (req.url === '/story' ? story : matchmaking)(req, res));
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let cookie = '';
async function post(path, op, fields = {}, status = 200) {
  const res = await fetch('http://127.0.0.1:' + server.address().port + '/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ op, ...fields }),
  });
  const data = await res.json();
  assert.equal(res.status, status, op + ' ' + data.error);
  if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
  return data;
}
const account = (...args) => post('story', ...args);
const match = (...args) => post('match', ...args);
const login = { name: 'Trainer', password: 'example password' };
const challenge = (index,rules) => battle({ headers: { cookie } }, 'ash', index,rules);
const list = DECKS.ash.list;
const { available, expeditions, trades, surplus } = await import('../public/exchanges.js');
try {
  await match('story', { deck: 'ash', index: 0 }, 400);
  const classic = catalog.flatMap(group => group.decks);
  assert.equal(classic.length, 26);
  assert.deepEqual(classic.slice().sort(), ['ash', ...stock.flatMap(s => s.decks),
    ...route.filter(r => r.badge).map(r => r.deck)].sort());
  assert.deepEqual(catalog.flatMap(g => g.set ? [g.set.id] : []).sort(), stock.map(s => s.id).sort());
  const modern = Object.keys(DECKS).filter(k => DECKS[k].format === 'modern' && MODERN_GROUPS.includes(DECKS[k].group));
  assert.deepEqual([...classic, ...modern].sort(), Object.keys(DECKS).sort());
  const map = regionMap(2);
  const types = ['Rock','Water','Electric','Grass','Poison','Psychic','Fire','Ground'];
  const gymPins = progress => regionMap(progress).match(/<button class="kt-pin gym [\s\S]*?<\/button>/g);
  const gyms = route.flatMap((r,i)=>r.badge ? [i] : []);
  assert.equal(gyms.length, types.length);
  gyms.forEach((index,n)=>{
    const next = gymPins(index)[n];
    assert.ok(next.includes(route[index].name+' · '+types[n]+' Gym · Next'));
    assert.doesNotMatch(next,/disabled/);
    assert.match(gymPins(index-1)[n],/Locked.*disabled/);
    assert.match(gymPins(index+1)[n],/gym Cleared/);
  });
  const images = [
    map, ...route.map(portrait),
    ...stock.map(s => product(s.id, true)), ...classic.map(key => product(key)),
  ];
  for (const markup of images) {
    for (const [, src] of markup.matchAll(/src="([^"]+)"/g)) {
      if (src.startsWith("data:image/svg+xml,")) { assert.match(decodeURIComponent(src), /<svg .*<\/svg>/s); continue; }
      assert.ok(existsSync(new URL('../public/' + src, import.meta.url)), src);
    }
  }
  assert.equal(map.match(/class="kt-pin /g).length, route.length);
  assert.equal(map.match(/ disabled/g).length, route.length - 3);
  assert.match(map, /kt-pin gym Next/);
  for (const q of [...trades,...expeditions]) {
    assert.ok(map.includes(`data-side="${q.id}"`));
    assert.ok(regionMap(q.unlock).includes(`kt-side-pin Open" data-side="${q.id}"`));
    assert.ok(regionMap(q.unlock,[q.id],[q.id]).includes(`kt-side-pin Complete" data-side="${q.id}"`));
  }
  for (const r of route) assert.ok(map.includes(r.place + ' · ' + r.name));
  const starter = await account('register', login);
  assert.match((await account('buyChallenger',{},400)).error,/Not enough coins/);
  await match('story',{deck:'ash',index:0,challenges:ids},400);
  await account('difficulty',{hard:true},400);
  await account('title',{id:'kanto'},400);
  const {setRank,advance,trainerName,milestones:goals}=await import('../public/progression.js');
  for(const [id,title] of [['Limited1','the Limitbreaker'],['Unlimited1','the Unlimited'],['Draft1','the Draft Champion']]) {
    assert.equal(trainerName({...starter,title:id,achievements:[id]},starter.name),'Trainer '+title);
  }
  for(const [type,name,title] of [
    ['Water','Without Fathom','the Unfathomable'],
    ['Fire','Wushu','the Fire Dragon'],
    ['Grass','Plants and stuff','the Evergreen'],
  ]) {
    const goal=goals.find(m=>m.name===name);
    const ids=Object.values(CARDS).filter(c=>c.kind==='pokemon' && c.type===type).map(c=>c.id);
    const profile=structuredClone(starter);
    profile.owned=Object.fromEntries(ids.map(id=>[id,1]));
    const promo=ids.find(id=>id.startsWith('basep-'));
    delete profile.owned[promo];
    advance(profile);
    assert.ok(!profile.achievements.includes(goal.id));
    profile.owned[promo]=1;
    advance(profile);
    profile.title=goal.id;
    assert.equal(trainerName(profile,starter.name),'Trainer '+title);
    delete profile.owned[promo];
    advance(profile);
    assert.ok(profile.achievements.includes(goal.id));
  }
  assert.deepEqual(route.slice(-5).map(r=>r.name),['Lorelei','Bruno','Agatha','Lance','Champion Gary']);
  for (const set of stock) {
    const keys=Object.keys(CARDS).filter(k=>CARDS[k].set===set.id);
    const full=Object.fromEntries(keys.map(k=>[k,4]));
    assert.equal(setRank(full,set.id),4);
    full[keys[0]]=1;
    assert.equal(setRank(full,set.id),1);
    delete full[keys[0]];
    assert.equal(setRank(full,set.id),0);
  }
  assert.deepEqual(starter.owned, list);
  await account('theme',{dark:'false'},400);
  await account('theme',{dark:true});
  assert.equal((await account('profile')).dark,true);
  assert.deepEqual(starter.decks, ['ash']);
  await account('register', login, 400);
  await account('sell',{id:'base1-44',count:1},400);
  await account('sell',{id:'basep-1',count:1},400);
  await account('trade',{id:'route2',card:'base1-43'},400);
  for (const q of expeditions) await assert.rejects(challenge(q.index));
  assert.equal(available({...starter,reserve:0,custom:[{list:{'base1-44':4}}],owned:{'base1-44':5}})['base1-44'],1);
  await account('pack', { id: 'base1' }, 400);
  await account('victory', { index: 0 }, 400);
  await account('save', { name: 'Bad', list: { ...list, 'base1-45': 3 } }, 400);
  await account('save', { name: 'Bad', list: { ...list, 'base1-45': 1 } }, 400);
  assert.match(deckError({ 'base1-45': 5 }, { 'base1-45': 5 }, CARDS), /four/);
  assert.match(deckError({ 'base1-98': 60 }, { 'base1-98': 60 }, CARDS), /Basic/);
  await account('save', { name:'Invalid', list, cover:'__proto__' }, 400);
  const saved = await account('save', { name: 'My deck', list, cover:'jade' });
  assert.equal(saved.custom[0].cover,'jade');
  const deck = saved.custom[0].id;
  const firstCookie = cookie;
  cookie = '';
  await account('login', { ...login, password: 'bad password' }, 400);
  assert.deepEqual((await account('login', login)).custom, saved.custom);
  assert.notEqual(cookie, firstCookie);
  await account('deckStyle',{id:deck,cover:'__proto__'},400);
  await account('deckStyle',{id:deck,box:'bug-catcher-sam-box'},400);
  const redesigned=await account('deckStyle',{id:deck,cover:'rose',box:''});
  assert.equal(redesigned.custom[0].cover,'rose');
  assert.equal(redesigned.deckStyles[deck].box,'');
  const restored=await account('save',{id:deck,name:'My deck',list,cover:'jade',designs:{box:null}});
  assert.equal(restored.custom[0].cover,'jade');
  assert.equal(restored.deckStyles[deck],undefined);
  await match('story', { deck, index: 1 }, 400);
  await match('story', { deck: 'misty', index: 0 }, 400);
  await account('accessory',{id:'bug-catcher-sam-box'},400);
  await account('design',{id:'mint-spire'},400);
  async function playCampaign(deck,rules=[]) {
    const { token } = await match('story', { deck, index: 0, challenges:rules });
    await match('sticker', { token, id: 'hello' }, 409);
    let seq = 0, finished = false;
    for (let i = 0; i < 500; i++) {
      const v = await match('poll', { token, seq, wait: true });
      assert.equal(v.opponent, route[0].name);
      assert.equal(v.seq, ++seq);
      if (v.result) {
        assert.ok(['win','loss','draw'].includes(v.result));
        assert.equal(!!v.reward, v.result === 'win');
        finished = true;
        break;
      }
      if (!v.prompt) continue;
      if (rules.length && v.prompt.kind==='action') {
        assert.ok(v.prompt.options.every(o=>!['trainer','retreat'].includes(o.kind)));
        assert.ok(v.prompt.options.every(o=>o.kind!=='energy' || o.target===v.mine.active.id));
      }
      const end = v.prompt.options.findIndex(o => o.label?.key === 'act.end');
      await match('move', { token, seq, index: v.prompt.kind === 'setup-bench' ? [] : Math.max(0, end) });
    }
    assert.ok(finished);
    await match('leave', { token });
  }
  await playCampaign(deck);
  const old = await challenge(0);
  const latest = await challenge(0);
  assert.equal(victory(old), null);
  const initial=victory(latest);
  assert.equal(victory(latest), null);
  if (!initial.daily) assert.deepEqual(victory(await challenge(0)),{coins:135,daily:50});
  assert.deepEqual(victory(await challenge(0)), { coins: 85 });
  assert.deepEqual(route.slice(21,31).map(r=>r.name), [
    'Swimmer Jan','Explorer Sol','Scientist Ada','Blaine','Swimmer Kai',
    'Giovanni','Tamer Vic','Ace Trainer Lee','Black Belt Jin','Lorelei'
  ]);
  const {priorRoute,migrateJourney,clearStop} = await import('../public/progression.js');
  for (const key of ['progress','hardProgress']) {
    for (let count=0; count<=route.length; count++) {
      const state = {[key]:count};
      migrateJourney(state,key);
      const remaining = route.filter(r=>!priorRoute.slice(0,count).includes(r.name));
      for (const trainer of remaining) {
        assert.equal(route[state[key]].name,trainer.name);
        clearStop(state,key);
      }
      assert.equal(state[key],route.length);
      assert.equal(state.routeCredits,undefined);
    }
  }
  let trainers = 0;
  for (const r of route) {
    if (r.badge) {
      if (r.name === 'Giovanni') assert.equal(trainers, 1);
      else assert.ok(trainers >= 2 && trainers <= 4);
      trainers = 0;
    } else trainers++;
  }
  const lab = route.findIndex(r => r.name === 'Scientist Ada');
  const milestones = new Map([
    ['Brock','base2'], ['Misty','base4'], ['Lt. Surge','gym1'], ['Biker Rex','base5'],
    ['Sabrina','gym2'], ['Scientist Ada','base3'],
  ]);
  let area = 'base1';
  for (let i = 1; i < route.length; i++) {
    area = milestones.get(route[i].name) || area;
    if (i <= lab) {
      await account('pack', { id: 'base3' }, 400);
      await account('deck', { id: 'thunderstorm' }, 400);
    }
    if (route[i].badge) await account('deck', { id: route[i].deck }, 400);
    const encounter=await challenge(i);
    if(route[i].featured) {
      await assert.rejects(challenge(route.length-1));
      const cards=encounter.enemy.list;
      assert.equal(deckError(cards,cards,CARDS),undefined);
      assert.ok(route[i].featured.every(id=>cards[id]));
    }
    const reward = victory(encounter);
    if (route[i].badge) {
      assert.equal(reward.deck, route[i].deck);
      assert.equal(reward.coins, 350);
      assert.deepEqual(victory(await challenge(i)), { coins: 320, daily:75 });
      await assert.rejects(challenge(i),/cooling down/);
      const rematch=()=>{rest();return battle({headers:{cookie}},route[i].deck,i)};
      assert.equal(victory(await rematch(),3).design,undefined);
      assert.ok(victory(await rematch(),2).design);
      assert.equal(victory(await rematch(),1).design,undefined);
      assert.ok((await account('profile')).styles.unlocked.includes(route[i].badge));
    } else checkBoosters(reward, area);
  }
  for (const s of stock) {
    const before = (await account('profile')).owned;
    const { reward, owned } = await account('pack', { id: s.id });
    checkBoosters(reward, s.id);
    for (const id of reward.cards) before[id] = (before[id] || 0) + 1;
    assert.deepEqual(owned, before);
  }
  let balance = (await account('profile')).coins;
  for (const count of [0, -1, 2, 25, 1.5, '5', null]) {
    await account('pack', { id: 'base1', count }, 400);
  }
  for (const [count, cost] of [[1,80], [5,400], [10,800], [24,1600], [36,2100]]) {
    const purchase = await account('pack', { id: 'base3', count, cost: 1 });
    assert.equal(purchase.coins, balance -= cost);
    checkBoosters(purchase.reward, 'base3', count);
  }
  const profile = await account('deck', { id: 'lockdown' });
  assert.equal(profile.coins, balance - 400);
  assert.equal(profile.progress, route.length);
  assert.ok(profile.decks.includes('lockdown'));
  assert.equal(profile.decks.length, 10);
  const again = await account('deck', { id: 'lockdown' });
  assert.equal(again.coins, profile.coins - 400);
  assert.equal(again.reward.repeat, true);
  assert.deepEqual(again.decks, profile.decks);
  const expected = { ...profile.owned };
  for (const [id, count] of Object.entries(DECKS.lockdown.list)) expected[id] += count;
  assert.deepEqual((await account('profile')).owned, expected);
  const spare = 'base3-49';
  assert.equal(again.reserve,4);
  for (const n of [1,4,5,9]) {
    const sample = {...again,owned:{[spare]:n},decks:[],custom:[]};
    assert.equal(available(sample)[spare],Math.max(0,n-4));
  }
  await account('sell',{id:spare,count:again.owned[spare]-3},400);
  for (const reserve of [-1,1.5,'4',10000]) await account('reserve',{reserve},400);
  await account('reserve',{reserve:0});
  assert.equal((await account('profile')).reserve,0);
  const mark = (flag,on)=>account('mark',{flag,on,id:spare});
  await mark('trading',true);
  const tagged = await mark('favorites',true);
  assert.ok(!tagged.trading.includes(spare));
  await account('sell',{id:spare,count:1},400);
  await mark('favorites',false);
  await account('sell',{id:spare,count:-1},400);
  const sold = await account('sell',{id:spare,count:2,price:10000});
  assert.equal(sold.coins,again.coins+4);
  assert.equal(sold.owned[spare],again.owned[spare]-2);
  const marked = await mark('trading',true);
  assert.equal(surplus(marked,false,4)[spare],undefined);
  await mark('trading',false);
  await account('reserve',{reserve:4});
  for (const energy of [false,true]) {
    const current=await account('profile');
    const extras=surplus(current,energy,1);
    assert.ok(Object.keys(extras).length);
    const fields={energy,keep:1,list:extras};
    const result=await account('bulk',fields);
    for (const [id,n] of Object.entries(extras)) {
      assert.equal(result.owned[id],current.owned[id]-n);
      assert.ok(result.owned[id]>=(energy?1:4));
    }
    await account('bulk',fields,400);
  }
  for (const q of expeditions) {
    const previous=await account('profile');
    const {token:ticket}=await match('story',{deck:'ash',index:q.index});
    let cursor=0, lead;
    for (let n=0;n<40 && !lead;n++) {
      const frame=await match('poll',{token:ticket,seq:cursor,wait:true});
      cursor=frame.seq;
      lead=frame.other.active?.stack[0].id;
      if (!lead && frame.prompt) await match('move',{token:ticket,seq:cursor,index:frame.prompt.kind==='setup-bench'?[]:0});
    }
    assert.equal(lead,q.id);
    await match('leave',{token:ticket});
    const attempt=await challenge(q.index);
    assert.equal(Object.values(attempt.enemy.list).reduce((a,b)=>a+b),60);
    assert.equal(victory(attempt).received,q.id);
    assert.equal(victory(attempt),null);
    assert.deepEqual(victory(await challenge(q.index)),{coins:135,daily:50});
    const next=await account('profile');
    assert.equal(next.owned[q.id],(previous.owned[q.id]||0)+1);
    assert.equal(next.progress,previous.progress);
  }
  await account('reserve',{reserve:0});
  // Buy two copies to guarantee spare printings regardless of pack rolls.
  for (let i=0;i<10;i++) {rest();victory(await challenge(2))}
  for (const id of ['zap','thunderstorm','water-blast']) {
    await account('deck',{id});
    await account('deck',{id});
  }
  for (const t of trades) {
    const before=await account('profile');
    const card=Object.keys(before.owned).find(key=>CARDS[key].name===t.want && available(before)[key]>0);
    assert.ok(card);
    const fields={id:t.id,card};
    if (t===trades[0]) {
      const original=t.give;
      try {
        t.give='basep-53';
        await account('trade',fields,400);
      } finally { t.give=original; }
    }
    const after=await account('trade',fields);
    assert.equal(after.owned[card]||0,before.owned[card]-1);
    assert.equal(after.owned[t.give],(before.owned[t.give]||0)+1);
    await account('trade',fields,400);
  }
  const { challenges, canReceiveTrade } = await import('../public/promos.js');
  for(const c of challenges.filter(c=>[31,53].includes(c.number))) assert.equal(route[c.index].name,'Champion Gary');
  assert.equal(new Set(challenges.map(c=>c.id)).size,53);
  const prior=(await account('profile')).owned['basep-3'] || 0;
  rest();
  assert.equal(victory(await challenge(2),2).promos,undefined);
  rest();
  const wrong = await battle({headers:{cookie}},'gym-brock',2);
  assert.equal(victory(wrong,1).promos,undefined);
  rest();
  assert.deepEqual(victory(await challenge(2),1).promos,['basep-3']);
  rest();
  assert.deepEqual(victory(await challenge(2),1).promos,['basep-3']);
  const repeated=await account('profile');
  assert.equal(repeated.owned['basep-3'],prior+2);
  assert.ok(canReceiveTrade(repeated,'basep-3'));
  assert.equal(repeated.promos.filter(id=>id==='basep-3').length,1);
  await account('sell',{id:'basep-3',count:1},400);
  const promoList={...list,'base1-98':7,'basep-3':1};
  await account('save',{id:deck,name:'Promo deck',list:promoList});
  const five={'base1-58':4,'basep-1':1};
  assert.match(deckError(five,five,CARDS),/four/);
  for (const c of challenges) {
    assert.equal(CARDS[c.id].name,c.name);
    if (route[c.index].badge) rest();
    const attempt = await battle({headers:{cookie}},c.deck,c.index);
    victory(attempt,c.limit);
  }
  const album = (await account('profile')).promos;
  assert.equal(album.length,53);
  assert.deepEqual(new Set(album),new Set(challenges.map(c=>c.id)));
  const look={coin:'bug-catcher-sam-coin',back:'Boulder'};
  await account('deckStyle',{id:deck,...look},400);
  await account('accessory',{id:'bug-catcher-sam-box'});
  await account('deckStyle',{id:'missing',...look},400);
  await account('deckStyle',{id:deck,...look,coin:'Boulder'},400);
  await account('deckStyle',{id:deck,...look});
  await account("deckStyle",{id:deck,...look,shortName:"x".repeat(21)},400);
  await account("deckStyle",{id:deck,...look,shortName:123},400);
  const labeled=await account("deckStyle",{id:deck,...look,shortName:"W".repeat(20)});
  assert.equal(labeled.deckStyles[deck].shortName,"W".repeat(20));
  await account("deckStyle",{id:"ash",...look,shortName:"  First light  "});
  await account('deckStyle',{id:'ash',...look});
  assert.equal((await challenge(0)).back,'Boulder');
  assert.equal((await challenge(0)).shortName,"First light");
  await account("deckStyle",{id:"ash",back:null,coin:null,shortName:""});
  assert.equal((await challenge(0)).shortName,undefined);
  assert.equal((await challenge(0)).back,'');
  const legacyAvatar=[1,2,0,2,3,1,4,3,2,5];
  assert.equal(headshot(legacyAvatar),headshot(appearance(legacyAvatar)));
  const avatar={...appearance("laboratory"),pose:9,frames:"#123456"};
  assert.ok(validAvatar(avatar));
  for (const bad of [null,[],legacyAvatar,{...avatar,pose:10},{...avatar,dye:"bad"},"bluff","missing",'__proto__'])
    await account('avatar',{avatar:bad},400);
  await account('avatar',{avatar});
  assert.deepEqual((await account('profile')).avatar,avatar);
  assert.deepEqual((await challenge(0)).avatar,avatar);
  const champion=await account('title',{id:'kanto'});
  assert.deepEqual(champion.unlockedRegions,['kanto','johto']);
  assert.ok(champion.regions.kanto.champion);
  const a = await match('join', { deck: 'ash', story:true });
  const b = await match('join', { deck: 'zap' });
  await match('preferences',{token:b.token,allow:true,deck},400);
  await match('preferences',{token:b.token,allow:true,deck:'gym-brock'},400);
  await match('preferences', { token:a.token, allow:false, deck:'gym-brock' });
  const limited=(await match('poll',{token:b.token})).lobby;
  assert.deepEqual(limited.players,[{id:a.lobby.id,format:'classic',invited:false}]);
  await match('preferences', { token: a.token, allow: false, deck }, 400);
  await match('preferences', { token: a.token, allow: true, deck });
  await match('select', { token: b.token, target: a.lobby.id }, 409);
  await match('select', { token: a.token, target: '*' });
  await match('select', { token: b.token, target: '*' });
  const wait = await match('poll', { token: b.token });
  assert.equal(wait.lobby.players[0].allow, true);
  assert.deepEqual(wait.lobby.players,[{id:a.lobby.id,format:'classic',allow:true,invited:false}]);
  assert.ok(!JSON.stringify(wait).includes(deck));
  assert.ok(!JSON.stringify(wait).includes('Promo deck'));
  assert.ok(!JSON.stringify(wait).includes('avatar'));
  await match('preferences', { token: b.token, allow: true });
  await match('select', { token: b.token, target: '*' });
  const {offer}=(await match('poll',{token:a.token})).lobby;
  for (const {token} of [a,b]) await match('ready',{token,offer:offer.id,accept:true});
  const opening = await match('poll', { token: a.token, wait: true });
  assert.equal(opening.prompt.kind, 'call');
  assert.equal(opening.equipment[0].title, 'Promo deck');
  assert.equal(opening.equipment[0].back,look.back);
  assert.equal(opening.equipment[0].coin,look.coin);
  const remote = await match('poll', { token: b.token, wait: true });
  assert.deepEqual(remote.equipment[1], { shortName:'W'.repeat(20), cover: opening.equipment[0].cover || 'halo', coin: look.coin, back:look.back });
  assert.equal(remote.equipment[0].key,'zap');
  assert.deepEqual(remote.intro,[...opening.intro].reverse());
  assert.deepEqual(remote.intro[1],{avatar,deckName:'Promo deck',npc:false});
  assert.equal(remote.intro[0].deckName,DECKS.zap.name);
  assert.equal(opening.display,'Trainer the Kanto Champion');
  assert.equal(remote.opponent,opening.display);
  await account('title',{id:''});
  for (const seat of [a,b]) await match('leave', { token: seat.token });
  const id='lass-ivy-box';
  const before=(await account('profile')).coins;
  const acquired=await account('accessory',{id});
  assert.equal(acquired.coins,before-200);
  assert.ok(acquired.styles.unlocked.includes('lass-ivy-coin'));
  await account('accessory',{id},400);
  assert.equal((await account('style',{kind:'box',style:id})).styles.box,id);
  assert.equal((await account('delete', { id: deck })).deckStyles[deck],undefined);
  for(const invalid of [null,'shortHand',['fake'],[ids[0],ids[0]],[...ids,ids[0]]])
    await assert.rejects(challenge(0,invalid));
  // Begin a new UTC day with challenges unlocked.
  offset+=86400000-Date.now()%86400000;
  assert.deepEqual(victory(await challenge(0,ids)),{coins:160,daily:50,challenge:{base:85,count:4,bonus:25,percent:30}});
  for(const [n,expected] of [85,90,95,105,110].entries()) {
    const before=(await account('profile')).coins;
    const fight=await challenge(0,ids.slice(0,n));
    const reward=victory(fight);
    assert.equal(reward.coins,expected);
    assert.equal((await account('profile')).coins,before+expected);
    assert.equal(victory(fight),null);
  }
  assert.equal(victory(await challenge(expeditions[0].index,ids)).coins,160);
  assert.deepEqual(victory(await challenge(2,ids)),{coins:395,daily:75,challenge:{count:4,base:245,bonus:75,percent:30}});
  await assert.rejects(challenge(2),/cooling down/);
  await account('difficulty',{hard:true});
  await assert.rejects(challenge(0,ids));
  await assert.rejects(challenge(1));
  for (const [i,r] of route.entries()) {
    const fight=await challenge(i);
    assert.equal(fight.hard,true);
    const upgraded=fight.enemy.list;
    assert.equal(deckError(upgraded,upgraded,CARDS),undefined,r.name);
    if (DECKS[r.deck]) assert.notDeepEqual(upgraded,DECKS[r.deck].list,r.name);
    const reward=victory(fight);
    assert.equal(reward.coins,r.badge?440:150);
    if (i===2) await assert.rejects(challenge(2),/cooling down/);
    assert.equal(reward.upgrade,r.badge);
    assert.equal(reward.cards.length,11);
  }
  for(const [n,expected] of [105,110,115,130,135].entries()) {
    const reward=victory(await challenge(0,ids.slice(0,n)));
    assert.equal(reward.coins,expected);
  }
  await playCampaign('ash',ids);
  const boosted=await challenge(2,ids);
  const normal=await account('difficulty',{hard:false});
  assert.deepEqual(victory(boosted),{coins:395,challenge:{count:4,base:305,bonus:90,percent:30}});
  assert.equal(normal.progress,route.length);
  assert.equal(normal.regions.kanto.hardProgress,route.length);
  assert.ok(normal.achievements.includes('master'));
  assert.equal((await challenge(1)).enemy,route[1].deck);
  // Freeze the server clock on Sunday, then cross the Monday boundary.
  const monday=new Date(Date.now());
  monday.setUTCHours(0,0,0,0);
  monday.setUTCDate(monday.getUTCDate()+8-(monday.getUTCDay() || 7));
  Date.now=()=>+monday-1;
  const preToken=await account('profile');
  await account('buyChallenger',{count:2},400);
  await account('buyChallenger',{ticket:'single'},400);
  const tokenPurchase=await account('buyChallenger');
  assert.equal(tokenPurchase.coins,preToken.coins-500);
  assert.equal(tokenPurchase.tickets.challenger,(preToken.tickets.challenger||0)+1);
  assert.equal(tokenPurchase.challengerAvailableAt,+monday);
  await account('buyChallenger',{},400);
  Date.now=()=>+monday;
  const renewed=await account('buyChallenger');
  assert.equal(renewed.coins,preToken.coins-1000);
  assert.equal(renewed.tickets.challenger,tokenPurchase.tickets.challenger+1);
  assert.equal(renewed.challengerAvailableAt,+monday+7*86400000);
  await account('buyChallenger',{},400);
  await account('logout');
  assert.deepEqual(await account('profile'), {});
  console.log('Story battle, accounts, economy, progression, deck rules and custom matchmaking passed');
} finally {
  Date.now=realNow;
  server.close();
}
