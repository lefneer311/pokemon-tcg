import {openingCall,registrationCall,commentary} from './public/cup-commentary.js';
import { validAvatar } from './public/avatar.js';
import {restrictions,challengeReward} from './public/battle-challenges.js';
import {poster,preview,standings} from './public/cup-art.js';
import {capacities,eliminated} from './public/cup-format.js';
import * as cup from './public/tournaments.js';
import { advance, milestones, trainerName, priorRoute, migrateJourney, clearStop } from './public/progression.js';
import { season, award, skins, tokens, accessories, rematchLimit, premium, premiumCost } from './public/league.js';
import { defaultReserve, available, surplus, price, trades, expeditions } from './public/exchanges.js';
import { covers, boxNameLimit } from './public/deck-covers.js';
import { createHash, randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { canReceiveTrade, earnedPromos } from './public/promos.js';
import { DECKS, CARDS } from './public/cards.js';
import { slotsFor, finish } from './public/boosters.js';
import { eliteDecks, route, rewardSet, winCoins, stock, prices, bundles, deckError } from './public/kanto.js';

import {defaults,validRules,cooldowns,recordWin,creditPvP} from './public/rematches.js';

let db;
function rematchRules() {
  const row=db.prepare('SELECT rules FROM rematch_settings WHERE id=1').get();
  return row ? JSON.parse(row.rules) : defaults;
}
async function connect() {
  if (db) return;
  const { DatabaseSync } = await import('node:sqlite');
  if (db) return;
  const file = process.env.STORY_DB || '.story/story.sqlite';
  mkdirSync(dirname(file), { recursive: true });
  const conn = new DatabaseSync(file);
  conn.exec(`CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, hash BLOB, profile TEXT);
    CREATE TABLE IF NOT EXISTS bug_reports(id INTEGER PRIMARY KEY, name TEXT, body TEXT NOT NULL, stamp INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS notices(id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL, posted INTEGER NOT NULL, broadcast INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS broadcasts ON notices(broadcast,id);
    CREATE TABLE IF NOT EXISTS inbox(name TEXT NOT NULL, id INTEGER NOT NULL, PRIMARY KEY(name,id));
    CREATE INDEX IF NOT EXISTS recipients ON inbox(id);
    CREATE TABLE IF NOT EXISTS cup_archive(id TEXT PRIMARY KEY, mode TEXT, finished INTEGER,
      placements TEXT NOT NULL, small TEXT NOT NULL, hires TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS cup_desk(id INTEGER PRIMARY KEY CHECK(id=1), enabled INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS cup_calls(id INTEGER PRIMARY KEY, event TEXT, kind TEXT, title TEXT, body TEXT, posted INTEGER, UNIQUE(event,kind));
    CREATE TABLE IF NOT EXISTS cup(id INTEGER PRIMARY KEY,state TEXT);
    CREATE TABLE IF NOT EXISTS offers(id TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL, cards TEXT NOT NULL, want TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS offers_expiry ON offers(expires);
    CREATE TABLE IF NOT EXISTS ledger(id INTEGER PRIMARY KEY, name TEXT, stamp INTEGER, event TEXT, delta INTEGER, balance INTEGER, cards TEXT);
    CREATE INDEX IF NOT EXISTS ledger_player ON ledger(name,id);
    CREATE TABLE IF NOT EXISTS cup_settings(id INTEGER PRIMARY KEY CHECK(id=1), capacity INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS rematch_settings(id INTEGER PRIMARY KEY CHECK(id=1), rules TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS administrator(id INTEGER PRIMARY KEY CHECK(id=1), verifier TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT, expires INTEGER);`);
  initBroadcasts(conn);
  db = conn;
  archiveCup(bracket());
}
function check(ok, message = 'Invalid request.') {
  if (!ok) throw new RangeError(message);
}
// In auto mode only Caddy exposes a port. It overwrites X-Forwarded-Proto.
// Distinct names keep HTTP logins from replacing or shadowing Secure cookies.
function sessionName(req,kind) {
  if(process.env.STORY_SECURE!=='auto') return 'tcg_'+kind;
  return (req.headers['x-forwarded-proto']==='https'?'__Secure-tcg_':'tcg_http_')+kind;
}
function sessionToken(req,kind) {
  const key=sessionName(req,kind)+'=';
  const value=req.headers.cookie?.split(/; */).find(c=>c.startsWith(key))?.slice(key.length);
  return /^[a-f0-9]{64}$/.test(value) ? value : '';
}
function setSession(req,res,kind,value,age) {
  const key=sessionName(req,kind);
  const secure=process.env.STORY_SECURE==='1' || key.startsWith('__Secure-');
  const path=kind==='admin'?'/api/admin':'/api';
  res.setHeader('Set-Cookie',key+'='+value+'; HttpOnly; SameSite=Strict; Path='+path+'; Max-Age='+age+(secure?'; Secure':''));
}
const cookie=req=>sessionToken(req,'session');
function current(req) {
  return db.prepare('SELECT name FROM sessions WHERE token=? AND expires>?').get(cookie(req), Date.now())?.name;
}
// Original saves counted wins along the shorter route. Resume immediately
// after the last cleared trainer, preserving every earned badge and shop gate.
const originalRoute = ['Bug Catcher Sam', 'Brock', 'Youngster Ben', 'Misty', 'Picnicker June', 'Lt. Surge', 'Hiker Finn', 'Erika', 'Biker Rex', 'Koga', 'Rocket Grunt', 'Sabrina', 'Swimmer Kai', 'Scientist Ada', 'Blaine', 'Ace Trainer Lee', 'Giovanni', 'Black Belt Jin', 'Champion Gary'];
function read(name) {
  const p = JSON.parse(db.prepare('SELECT profile FROM users WHERE name=?').get(name).profile);
  if (!p.routeVersion) {
    if (p.progress) {
      const last = priorRoute.indexOf(originalRoute[p.progress - 1]);
      check(last >= 0, 'Unknown campaign progress.');
      p.progress = last + 1;
    }
  } else if (p.routeVersion===2) {
    // Only a win over Gary cleared all 31 battles on the previous route.
    if (p.progress===31) p.progress=route.length;
    if (p.regions?.kanto?.hardProgress===31) p.regions.kanto.hardProgress=route.length;
  }
  if (!p.routeVersion || p.routeVersion < 4) {
    migrateJourney(p, 'progress');
    if (p.regions?.kanto) migrateJourney(p.regions.kanto, 'hardProgress');
    p.routeVersion = 4;
  }
  season(p);
  p.promos ??= [];
  if (!p.promoInventory) {
    for (const id of p.promos) p.owned[id] ??= 1;
    p.promoInventory = true;
  }
  for (const key of ['favorites','trading','wishlist','trades','legends']) p[key] ??= [];
  p.reserve ??= defaultReserve;
  p.keepEnergy ??= 24;
  advance(p);
  return p;
}
function save(name, p) {
  advance(p);
  db.prepare('UPDATE users SET profile=? WHERE name=?').run(JSON.stringify(p), name);
}
function record(name,event,delta,balance,cards) {
  db.prepare('INSERT INTO ledger(name,stamp,event,delta,balance,cards) VALUES(?,?,?,?,?,?)')
    .run(name,Date.now(),event,delta,balance,JSON.stringify(cards));
}
function atomic(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result=fn();
    db.exec('COMMIT');
    return result;
  } catch (err) { db.exec('ROLLBACK'); throw err; }
}
function settle(name,p,event,delta,cards) {
  atomic(()=>{
    save(name,p);
    record(name,event,delta,p.coins,cards);
  });
}
function deckStyle(p,key) {
  const {box,coin,back}=p.styles;
  return {avatar:p.avatar,box,coin,back,...p.deckStyles?.[key]};
}

// Resolve the session once at join and verify that it is still valid at settlement.
export async function entrant(req, story, deck) {
  if (!story && !cookie(req)) return;
  await connect();
  const name=current(req);
  const profile=name && read(name);
  if (story) check(profile?.decks.includes(deck),'Select an unlocked deck.');
  if (profile) return { name, avatar:profile.avatar, display:profile.title ? trainerName(profile,name) : undefined, token:cookie(req), story, ...(story ? deckStyle(profile,deck) : {box:profile.styles.box,coin:profile.styles.coin}) };
}

// Only called on a worker's terminal frame. Commit both accounts together.
export function settleMatch(players, views) {
  if (!players.some(x=>x?.story) || players[0]?.name===players[1]?.name) return;
  if (!views.every(v=>v.phase==="over" && ["reason.prizes","reason.deckout","reason.noPokemon","reason.both"].includes(v.reason?.key))) return;
  const results=views.map(v=>v.result).sort().join(',');
  if (!['loss,win','draw,draw'].includes(results)) return;
  const month=new Date().toISOString().slice(0,7);
  db.exec('BEGIN IMMEDIATE');
  try {
    players.forEach((entry,i)=>{
      if (!entry?.story) return;
      const {name,token}=entry;
      if (!db.prepare('SELECT 1 FROM sessions WHERE name=? AND token=? AND expires>?').get(name,token,Date.now())) return;
      const p=read(name);
      const reward=award(p,views[i].result,month);
      creditPvP(p.rematches,rematchRules(),Date.now());
      save(name,p);
      record(name,['Multiplayer',reward.pvp,...reward.bonuses].join(' · '),reward.coins,p.coins,{});
      views[i].reward=reward;
    });
    db.exec('COMMIT');
  } catch (err) { db.exec('ROLLBACK'); throw err; }
}
function grant(p, key) {
  if (!p.decks.includes(key)) p.decks.push(key);
  for (const [id, n] of Object.entries(DECKS[key].list)) p.owned[id] = (p.owned[id] || 0) + n;
}
const pools = new Map(stock.map(({ id }) => {
  const cards = Object.values(CARDS).filter(c => c.set === id);
  return [id, Object.groupBy(cards, finish)];
}));

function pack(p, set) {
  const cards = [];
  for (const [level, count] of Object.entries(slotsFor(set))) {
    // Jungle, Fossil and Team Rocket have no printed basic Energy.
    if (!count) continue;
    // Game odds per rare slot. Rocket's secret replaces a holo one time in 24.
    let tier = level;
    if (level === 'Rare' && randomInt(3) === 0)
      tier = set === 'base5' && randomInt(24) === 0 ? 'Secret rare' : 'Holo rare';
    const pool = pools.get(set)[tier] ?? [];
    if (pool.length < count) throw Error(`Insufficient ${level} cards in ${set}`);
    const choices = pool.slice();
    for (let i = 0; i < count; i++) {
      const [card] = choices.splice(randomInt(choices.length), 1);
      cards.push(card.id);
      p.owned[card.id] = (p.owned[card.id] || 0) + 1;
    }
  }
  return cards;
}

const trainers = {
  bugs: { 'base1-45':4, 'base1-54':4, 'base2-33':2, 'base1-69':4, 'base1-33':4, 'base1-17':2 },
  birds: { 'base1-57':4, 'base1-22':4, 'base1-27':4, 'base1-48':4, 'base2-62':4 },
};
function opponent(key) {
  if (Object.hasOwn(eliteDecks,key)) return {list:eliteDecks[key]};
  if (!Object.hasOwn(trainers, key)) return key;
  return { list: { ...trainers[key], 'base1-91':4, 'base1-94':4, 'base1-88':2,
    'base1-95':2, 'base1-81':4, 'base1-99':24 } };
}

// Keep the original evolution lines and replace excess Energy with draw and disruption.
function enhancedDeck(deck) {
  const list = { ...(typeof deck==='string' ? DECKS[deck] : deck).list };
  const energy=Object.keys(list).filter(id=>CARDS[id].kind==='energy' && !CARDS[id].special);
  const tools=['base1-91','base1-92','base1-93','base1-84','base1-88'];
  for (let n=0; n<8; n++) {
    const remove=energy.sort((a,b)=>(list[b]||0)-(list[a]||0))[0];
    if (!list[remove] || energy.reduce((sum,k)=>sum+(list[k]||0),0)<=16) break;
    const add=tools.find(id=>Object.keys(list).reduce((sum,k)=>
      sum+(CARDS[k].name===CARDS[id].name ? list[k] : 0),0)<4);
    if (!add) break;
    if (!--list[remove]) delete list[remove];
    list[add]=(list[add]||0)+1;
    tools.push(tools.splice(tools.indexOf(add),1)[0]);
  }
  return {list};
}

// Resolve private lists on the server. The worker receives a snapshot for this battle.
export async function battle(req, key, index, challenges=[]) {
  await connect();
  const name = current(req);
  check(name, 'Sign in first.');
  const p = read(name);
  const deck = p.decks.includes(key) ? key : p.custom.find(d => d.id === key);
  check(deck);
  const style=deckStyle(p,key);
  check(Array.isArray(challenges) && challenges.length<=restrictions.length &&
    new Set(challenges).size===challenges.length &&
    challenges.every(id=>restrictions.some(r=>r.id===id)), 'Invalid battle challenges.');
  if (index === undefined) check(!challenges.length);
  if (index === undefined) return { deck, style };
  const quest = expeditions.find(q=>q.index===index);
  const {hard,hardProgress}=p.regions.kanto;
  // Legendary encounters always use Standard rules. First wins grant a card only.
  if (challenges.length) {
    const cleared=hard && !quest ? hardProgress : p.progress;
    check(cleared>=route.length && (!quest || p.legends.includes(quest.id)),
      'Defeat the champion in this difficulty before accepting challenges.');
  }
  if (quest) check(p.progress >= quest.unlock);
  else check(Number.isInteger(index) && index >= 0 && index <= (hard ? hardProgress : p.progress) && route[index]);
  if (!quest && route[index].badge && index < (hard ? hardProgress : p.progress)) {
    const locks=cooldowns(p.rematches,rematchRules(),route[index].badge,Date.now());
    check(!locks.global && !locks.leader,'Gym rematch cooling down. Check Journey for remaining time and trainer wins.');
  }
  const id = randomUUID();
  p.active = id;
  save(name, p);
  if (quest) return { ...style,challenges,deck,enemy:quest.enemy,label:CARDS[quest.id].name,name,id,index};
  const enemy=opponent(route[index].deck);
  const enemyTitle=DECKS[route[index].deck]?.name || ({
    bugs:'Forest Swarm',birds:'High Flyers',lorelei:'Glacial Tide',bruno:'Iron Fist',agatha:'Midnight Haunt',lance:'Dragon Flight'
  })[route[index].deck] || route[index].name+' League';
  return { ...style, deck, hard, challenges, enemyTitle, enemy: hard ? enhancedDeck(enemy) : enemy, label: route[index].name, name, id, index };
}

// Only called from a completed server worker. A newer battle supersedes an old one.
export function victory({ name, id, index, deck, hard, challenges=[] }, prizesTaken) {
  if (!db.prepare('SELECT 1 FROM users WHERE name=?').get(name)) return null;
  const p = read(name);
  if (!id || p.active !== id) return null;
  delete p.active;
  const quest = expeditions.find(q=>q.index===index);
  if (quest) {
    if (p.progress < quest.unlock) return null;
    if (p.legends.includes(quest.id)) {
      const reward=challengeReward(winCoins({},true),challenges.length);
      recordWin(p,rematchRules(),quest.id,'legend',false,reward,Date.now());
      p.coins+=reward.coins;
      settle(name,p,quest.place+' rematch',reward.coins,{});
      return reward;
    }
    p.legends.push(quest.id);
    p.owned[quest.id] = (p.owned[quest.id] || 0)+1;
    settle(name,p,quest.place,0,{[quest.id]:1});
    return {received:quest.id};
  }
  const r = route[index];
  const state=p.regions.kanto;
  const first = index === (hard ? state.hardProgress : p.progress);
  if (first) {
    clearStop(hard ? state : p, hard ? 'hardProgress' : 'progress');
  }
  const reward=challengeReward(winCoins(r,!first,hard),challenges.length);
  recordWin(p,rematchRules(),r.badge || r.name,r.badge?'gym':'trainer',first,reward,Date.now());
  const {coins}=reward;
  p.coins+=coins;
  if (!first && r.badge && deck===r.deck && prizesTaken<=rematchLimit && !p.styles.unlocked.includes(r.badge)) {
    p.styles.unlocked.push(r.badge);
    reward.design = skins[r.badge].name;
  }
  const earned = earnedPromos(index, deck, prizesTaken);
  if (earned.length) {
    for (const key of earned) {
      if (!p.promos.includes(key)) p.promos.push(key);
      p.owned[key] = (p.owned[key] || 0) + 1;
    }
    reward.promos = earned;
  }
  if (first && index===route.length-1) reward.champion=hard ? 'Kanto Master' : 'Kanto Champion';
  if (first && hard && r.badge) reward.upgrade=r.badge;
  if (first && !hard && r.badge) {
    grant(p, r.deck);
    reward.deck = r.deck;
  } else if (first) {
    reward.set = rewardSet(index).id;
    reward.cards = pack(p, reward.set);
  }
  const cards = reward.deck ? {...DECKS[reward.deck].list} : {};
  for (const key of [...(reward.cards || []), ...earned]) cards[key] = (cards[key] || 0)+1;
  settle(name,p,'Victory · '+r.name,coins,cards);
  return reward;
}

function removeCopies(p,id,n) {
  p.owned[id] -= n;
  if (!p.owned[id]) delete p.owned[id];
}
// Listings hold the actual cards outside the owner's spendable inventory.
// Every move of those cards and its ledger entries commit together.
const fortnight = 14 * 86400000;
function creditCards(p,cards) {
  for (const [id,n] of Object.entries(cards)) p.owned[id]=(p.owned[id] || 0)+n;
}
function release(row,reason) {
  const p=read(row.owner), cards=JSON.parse(row.cards);
  creditCards(p,cards);
  const {deck}=JSON.parse(row.want);
  if(deck) p.custom.push({...deck,list:cards});
  save(row.owner,p);
  record(row.owner,reason,0,p.coins,cards);
  db.prepare('DELETE FROM offers WHERE id=?').run(row.id);
}
function expireOffers() {
  const now=Date.now();
  if (!db.prepare('SELECT 1 FROM offers WHERE expires<=? LIMIT 1').get(now)) return;
  atomic(()=>{
    for (const row of db.prepare('SELECT * FROM offers WHERE expires<=?').all(now)) release(row,'Trade expired');
  });
}
function tradeBoard(name) {
  const offers=db.prepare(`SELECT o.* FROM offers o JOIN users u ON u.name=o.owner
    WHERE o.expires>? AND NOT coalesce(json_extract(u.profile,'$.suspended'),0)
    ORDER BY o.expires`).all(Date.now()).map(row=>({
      id:row.id, mine:row.owner===name, expires:row.expires,
      cards:JSON.parse(row.cards), want:JSON.parse(row.want)
    }));
  return {offers,demand:wishlistCounts(name)};
}
function wishlistCounts(name) {
  const demand=db.prepare(`SELECT w.value AS card, count(DISTINCT u.name) AS total
    FROM users u, json_each(u.profile,'$.wishlist') w
    WHERE u.name<>? AND NOT coalesce(json_extract(u.profile,'$.suspended'),0)
    GROUP BY w.value ORDER BY total DESC`).all(name);
  return Object.fromEntries(demand.map(r=>[r.card,r.total]));
}
const printing=id=>typeof id==='string' && Object.hasOwn(CARDS,id) &&
  (CARDS[id].set==='basep' || stock.some(s=>s.id===CARDS[id].set));
const copies=n=>Number.isInteger(n) && n>=1 && n<=4;
function postOffer(name,{cards,want,deckId}) {
  const p=read(name);
  let deck;
  if(deckId) {
    const index=p.custom.findIndex(d=>d.id===deckId);
    check(index>=0 && !locked(name,deckId),'Deck unavailable or locked for tournament.');
    const [selected]=p.custom.splice(index,1);
    cards=selected.list;
    deck={id:selected.id,name:selected.name,cover:selected.cover};
  }
  check(cards && typeof cards==='object' && !Array.isArray(cards));
  const entries=Object.entries(cards);
  check(deck || entries.length>=1 && entries.length<=10,'Offer 1–10 distinct cards.');
  const free=available(deck?{...p,reserve:0}:p);
  for (const [id,n] of entries) {
    check(printing(id) && (deck || copies(n)) && free[id]>=n,deck?"Cards needed by another deck or marked favorite.":'Offer up to four spare copies per printing.');
  }
  check(want && typeof want.kind==='string');
  const {kind,count}=want;
  const request={kind,count,deck};
  if (kind==='card') {
    check(printing(want.id) && copies(count) && !Object.hasOwn(cards,want.id),'Request a different card, up to four copies.');
    check(canReceiveTrade(p,want.id),'Complete the promo challenge first.');
    request.id=want.id;
  } else {
    check(kind==='coins' || Object.hasOwn(tokens,kind));
    check(Number.isSafeInteger(count) && count>0 && count<=999999999,'Enter a positive whole amount up to 999,999,999.');
  }
  for (const [id,n] of entries) removeCopies(p,id,n);
  save(name,p);
  const expires=Date.now()+fortnight;
  db.prepare('INSERT INTO offers VALUES(?,?,?,?,?)').run(randomUUID(),name,expires,JSON.stringify(cards),JSON.stringify(request));
  record(name,'Trade posted',0,p.coins,Object.fromEntries(entries.map(([id,n])=>[id,-n])));
}
function playerTrade(name,data) {
  if (data.op==='postOffer') return postOffer(name,data);
  check(typeof data.id==='string');
  const row=db.prepare('SELECT * FROM offers WHERE id=? AND expires>?').get(data.id,Date.now());
  check(row,'This offer is no longer available. Refresh the board.');
  if (data.op==='cancelOffer') {
    check(row.owner===name);
    return release(row,'Trade cancelled');
  }
  check(row.owner!==name,'You cannot accept your own listing.');
  const buyer=read(name), seller=read(row.owner);
  check(!seller.suspended && !buyer.suspended,'Trade unavailable.');
  const cards=JSON.parse(row.cards), want=JSON.parse(row.want);
  const {kind,count,id}=want;
  for (const key of Object.keys(cards)) check(canReceiveTrade(buyer,key),'Complete the promo challenge first.');
  const received={...cards}, payment={};
  let coins=0;
  if (kind==='card') {
    check(canReceiveTrade(seller,id) && available(buyer)[id]>=count,'Insufficient spare copies.');
    removeCopies(buyer,id,count);
    payment[id]=count;
    received[id]=-count;
    creditCards(seller,payment);
  } else {
    const from=kind==='coins'?buyer:buyer.tickets;
    const to=kind==='coins'?seller:seller.tickets;
    check(from[kind]>=count,'Insufficient coins or tokens.');
    check((to[kind]||0)+count<=999999999,'Recipient balance limit reached.');
    from[kind]-=count;
    to[kind]=(to[kind]||0)+count;
    if (kind==='coins') coins=count;
  }
  creditCards(buyer,cards);
  if(want.deck) {
    delete seller.deckStyles?.[want.deck.id];
    buyer.custom.push({...want.deck,id:randomUUID(),list:cards});
  }
  const free=available(buyer);
  buyer.trading=buyer.trading.filter(key=>free[key]>0);
  (seller.tradeNotices ??= []).push({id:row.id,cards,want,stamp:Date.now()});
  buyer.playerTrade = seller.playerTrade = true;
  save(row.owner,seller);
  save(name,buyer);
  const event=kind==='card'?'Player trade':`Player trade · ${count} × ${tokens[kind] || 'coins'}`;
  record(name,event,-coins,buyer.coins,received);
  record(row.owner,event,coins,seller.coins,payment);
  db.prepare('DELETE FROM offers WHERE id=?').run(row.id);
}

function exchange(p,data) {
  const {id,op} = data;
  const free = available(p);
  if (op === 'mark') {
    const {flag,on} = data;
    check(['favorites','trading','wishlist'].includes(flag) && typeof on === 'boolean');
    check(typeof id === 'string' && Object.hasOwn(CARDS,id) && CARDS[id].set && (flag==='wishlist' || p.owned[id]));
    if (flag==='trading' && on) check(free[id]>0,'No unreserved copies.');
    p[flag] = p[flag].filter(key=>key!==id);
    if (on) p[flag].push(id);
    return;
  }
  if (op === 'trade') {
    const trade = trades.find(t=>t.id===id);
    const key = data.card;
    check(trade && p.progress >= trade.unlock && !p.trades.includes(id),'Trade unavailable.');
    check(typeof key==='string' && free[key]>0 && CARDS[key].name===trade.want,'Select an available copy.');
    check(canReceiveTrade(p,trade.give),'Complete the promo challenge before receiving this card.');
    removeCopies(p,key,1);
    p.trades.push(id);
    p.owned[trade.give] = (p.owned[trade.give] || 0)+1;
    return {received:trade.give, event:'Trade · '+trade.trainer, changes:{[key]:-1,[trade.give]:1}};
  }
  let list;
  if (op === 'sell') {
    check(typeof id==='string' && Number.isSafeInteger(data.count) && data.count>0 && data.count<=free[id] && CARDS[id].set!=='basep','Copies unavailable or reserved.');
    list = {[id]:data.count};
  } else {
    check(op==='bulk' && typeof data.energy==='boolean');
    check(Number.isSafeInteger(data.keep) && data.keep>=0 && data.keep<=9999);
    list = surplus(p,data.energy,data.keep);
    const keys = Object.keys(list);
    check(keys.length && data.list && keys.length === Object.keys(data.list).length &&
      keys.every(key=>data.list[key]===list[key]),'Collection changed. Review the sale again.');
    if (data.energy) p.keepEnergy = data.keep;
  }
  let proceeds = 0;
  const changes = {};
  for (const [key,n] of Object.entries(list)) {
    removeCopies(p,key,n);
    proceeds += price(key)*n;
    changes[key] = -n;
  }
  p.coins += proceeds;
  return {proceeds,event:'Shop buyback',changes};
}
function payAccessory(p, ticket, cost, name) {
  if (ticket !== undefined) {
    check(ticket==='accessory' && p.tickets.accessory>0,'No matching accessory token available.');
    p.tickets.accessory--;
    return 'Redeemed accessory token · '+name;
  }
  check(p.coins>=cost, 'Not enough coins.');
  p.coins-=cost;
  return name;
}
function saveDesigns(p,id,data) {
  const overrides={};
  const label = data.shortName === undefined ? p.deckStyles?.[id]?.shortName ?? '' : data.shortName;
  check(typeof label === 'string' && label.length <= boxNameLimit && !/[\p{Cc}\p{Cs}]/u.test(label),
    `Use up to ${boxNameLimit} characters for the deck box.`);
  if (label.trim()) overrides.shortName = label.trim();
  for (const kind of ['coin','back','box']) {
    const value=data[kind] === undefined ? p.deckStyles?.[id]?.[kind] ?? null : data[kind];
    if (value===null) continue; // Follow the account setting, including future changes.
    check(value==='' || (p.styles.unlocked.includes(value) && skins[value]?.kind===kind), 'Select an unlocked design.');
    overrides[kind]=value;
  }
  p.deckStyles ??= {};
  if (Object.keys(overrides).length) p.deckStyles[id]=overrides;
  else delete p.deckStyles[id];
}

function buyChallenger(name, data) {
  const p=read(name), now=Date.now();
  check((data.count===undefined || data.count===1) && data.ticket===undefined,'Buy one challenger token with coins.');
  check(!(p.challengerAvailableAt>now),'Challenger token already purchased this week.');
  check(p.coins>=prices.challenger,'Not enough coins.');
  const next=new Date(now);
  next.setUTCHours(0,0,0,0);
  next.setUTCDate(next.getUTCDate()+7-(next.getUTCDay()+6)%7);
  p.challengerAvailableAt=next.getTime();
  p.coins-=prices.challenger;
  p.tickets.challenger=(p.tickets.challenger ?? 0)+1;
  save(name,p);
  record(name,'Challenger token',-prices.challenger,p.coins,{});
}

function edit(p, data, account) {
  const { op, id, list, name } = data;
  if (op==='avatar') {
    check(validAvatar(data.avatar),'Invalid trainer appearance.');
    p.avatar=data.avatar;
    return;
  }
  if (op==='difficulty') {
    check(p.regions.kanto.champion && typeof data.hard==='boolean','Finish Kanto first.');
    p.regions.kanto.hard=data.hard;
    return;
  }
  if (op==='title') {
    check(id==='' || (p.achievements.includes(id) && milestones.some(m=>m.id===id && m.title)),'Title locked.');
    p.title=id;
    return;
  }
  if (op==='readTrade') {
    p.tradeNotices=(p.tradeNotices || []).filter(n=>n.id!==id);
    return;
  }
  if (op==='theme') {
    check(typeof data.dark==='boolean');
    p.dark=data.dark;
    return;
  }
  if (op==='design') {
    check(premium.some(pair=>pair.coin===id || pair.back===id));
    check(!p.styles.unlocked.includes(id), 'Already owned.');
    const event=payAccessory(p,data.ticket,premiumCost,skins[id].name);
    p.styles.unlocked.push(id);
    // Buying a design before its milestone converts that award to coins.
    (p.monthly.priorStyles ??= []).push(id);
    return {design:skins[id].name,event};
  }
  if (op==='accessory') {
    const item = accessories.find(a=>a.box===id);
    check(item && p.progress>item.index, 'Defeat this trainer first.');
    check(!p.styles.unlocked.includes(id), 'Already owned.');
    const design=item.name+' box and coin';
    const event=payAccessory(p,data.ticket,item.cost,design);
    p.styles.unlocked.push(item.box,item.coin);
    return {design,event};
  }
  if (op==='deckStyle') {
    check(p.decks.includes(id) || p.custom.some(d=>d.id===id), 'Select an owned deck.');
    const custom=p.custom.find(d=>d.id===id);
    if (data.cover!==undefined && data.cover!==custom?.cover) {
      check(custom && typeof data.cover==='string' && Object.hasOwn(covers,data.cover),'Unknown deck cover.');
      check(!locked(account,id),'Deck locked for tournament.');
      custom.cover=data.cover;
    }
    saveDesigns(p,id,data);
    return;
  }
  if (op==='style') {
    const {kind,style}=data;
    check(['coin','back','box'].includes(kind) && (style==='' || (p.styles.unlocked.includes(style) && skins[style]?.kind===kind)));
    p.styles[kind]=style;
    return;
  }
  if (op === 'pack' || op === 'deck') {
    const set = stock.find(s => op === 'pack' ? s.id === id : s.decks.includes(id));
    check(set && p.progress >= set.unlock, 'Stock is locked.');
    const count = data.count === undefined ? 1 : data.count;
    const bundle = bundles.find(b => b.count === count);
    check(bundle && (op === 'pack' || count === 1), 'Invalid quantity.');
    const cost = op === 'pack' ? bundle.cost : prices.deck;
    let event;
    if (data.ticket !== undefined) {
      const ticket=op==='deck' ? 'deck' : ({1:'single',5:'five',10:'ten'})[count];
      check(ticket && ticket===data.ticket && p.tickets[ticket]>0,'No matching token available.');
      p.tickets[ticket]--;
      event='Redeemed '+tokens[ticket]+' · '+(op==='deck' ? DECKS[id].name : set.name);
    } else {
      check(p.coins >= cost, 'Not enough coins.');
      p.coins -= cost;
    }
    if (op === 'pack') {
      const cards = Array.from({ length: count }, () => pack(p, id)).flat();
      return { cards, count, set: id, event };
    }
    const repeat = p.decks.includes(id);
    grant(p, id);
    return { deck: id, repeat, event };
  }
  if (op === 'reserve') {
    check(Number.isInteger(data.reserve) && data.reserve >= 0 && data.reserve <= 9999);
    p.reserve = data.reserve;
    return;
  }
  if (['mark','trade','sell','bulk'].includes(op)) return exchange(p,data);
  const i = p.custom.findIndex(d => d.id === id);
  if (i>=0) check(!locked(account,id),'Deck locked for tournament.');
  if (op === 'delete') {
    check(i >= 0);
    p.custom.splice(i, 1);
    delete p.deckStyles?.[id];
    return;
  }
  check(op === 'save' && (i >= 0 || !id));
  check(typeof name === 'string' && name.trim() && name.length <= 32, 'Enter a deck name.');
  const error = deckError(list, p.owned, CARDS);
  check(!error, error);
  check(i >= 0 || p.custom.length < 20, 'Limit of 20 custom decks.');
  const cover = data.cover ?? p.custom[i]?.cover ?? 'halo';
  check(typeof cover === 'string' && Object.hasOwn(covers,cover), 'Unknown deck cover.');
  const deckId=id || randomUUID();
  if (data.designs) saveDesigns(p,deckId,data.designs);
  p.custom[i < 0 ? p.custom.length : i] = { id: deckId, name: name.trim(), list, cover };
}

let hashing = 0;
async function authenticate(req, data, res) {
  const name = String(data.name).toLowerCase();
  check(typeof data.name === 'string' && /^[a-z0-9_-]{3,24}$/.test(name), 'Use 3–24 letters, numbers, underscores or hyphens.');
  check(typeof data.password === 'string' && data.password.length >= 8 && data.password.length <= 128, 'Use 8–128 characters for the password.');
  const row = db.prepare('SELECT salt,hash FROM users WHERE name=?').get(name);
  const salt = row?.salt || randomBytes(16).toString('hex');
  check(hashing < 4, 'Server busy. Try again shortly.');
  hashing++;
  let hash;
  try { hash = await promisify(scrypt)(data.password, salt, 64); }
  finally { hashing--; }
  if (data.op === 'register') {
    const p = { trainerName:data.name, routeVersion: 4, coins: 0, progress: 0, owned: {}, decks: [], custom: [] };
    grant(p, 'ash');
    check(db.prepare('INSERT OR IGNORE INTO users VALUES(?,?,?,?)').run(name, salt, hash, JSON.stringify(p)).changes, 'Trainer name taken.');
  } else {
    // Recheck after scrypt in case an administrator revoked access mid-login.
    const latest = db.prepare('SELECT hash FROM users WHERE name=?').get(name);
    check(latest && timingSafeEqual(latest.hash, hash) && !read(name).suspended, 'Incorrect name or password, or account suspended.');
  }
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token, name, Date.now() + 2592000000);
  setSession(req,res,'session',token,2592000);
  return name;
}

// Account delivery persists until acknowledged. Anonymous arcade tabs follow
// only broadcasts sent while connected, using a per-tab sequence cursor.
function announce({recipient,message}) {
  check(typeof message==='string' && message.trim() && message.length<=500,'Enter 1–500 characters.');
  check(typeof recipient==='string' && (recipient==='*' || db.prepare('SELECT 1 FROM users WHERE name=?').get(recipient)),'Choose a valid recipient.');
  return atomic(()=>{
    const now=Date.now();
    db.prepare('DELETE FROM notices WHERE posted<? AND NOT EXISTS (SELECT 1 FROM inbox WHERE inbox.id=notices.id)').run(now-86400000);
    const {lastInsertRowid}=db.prepare('INSERT INTO notices(body,posted,broadcast) VALUES(?,?,?)').run(message.trim(),now,Number(recipient==='*'));
    return db.prepare("INSERT INTO inbox(name,id) SELECT name,? FROM users WHERE ?='*' OR name=?").run(lastInsertRowid,recipient,recipient).changes;
  });
}
// Ephemeral browser heartbeats. Never trust a client-supplied account name.
const activityTabs = new Map();
const modes = ['menu','match','multiplayer'];
function expireTabs(now) {
  for (const [id,row] of activityTabs) if (now-row.seen >= 90000) activityTabs.delete(id);
}
function heartbeat(req,name,info) {
  if (!info || typeof info.tab!=='string' || !/^[a-f0-9]{32}$/.test(info.tab) || !modes.includes(info.mode)) return;
  const now=Date.now();
  expireTabs(now);
  if (activityTabs.size>=2048 && !activityTabs.has(info.tab)) return;
  activityTabs.set(info.tab,{name,token:name ? cookie(req) : undefined,mode:info.mode,
    attention:info.hidden?'Background':info.idle?'Idle':'Active',seen:now});
}
function livePlayers() {
  const now=Date.now(), players=new Map();
  expireTabs(now);
  const valid=db.prepare('SELECT 1 FROM sessions WHERE token=? AND name=? AND expires>?');
  for (const [id,row] of activityTabs) {
    if (row.name && !valid.get(row.token,row.name,now)) {
      activityTabs.delete(id);
      continue;
    }
    // A second tab in the menu must never hide a running match.
    const key=row.name ? 'account:'+row.name : id, prev=players.get(key);
    const rank=modes.indexOf(row.mode);
    if (prev && (prev.rank>rank || (prev.rank===rank && prev.seen>row.seen))) continue;
    players.set(key,{rank,seen:row.seen,name:row.name || 'Guest · '+id.slice(0,6),
      mode:row.mode,attention:row.attention,seconds:Math.floor((now-row.seen)/1000)});
  }
  return [...players.values()].sort((a,b)=>b.rank-a.rank || a.name.localeCompare(b.name))
    .map(({rank,seen,...player})=>player);
}

function notices(name,{ack,after}) {
  if(ack!==undefined) {
    check(name && Number.isSafeInteger(ack));
    db.prepare('DELETE FROM inbox WHERE name=? AND id=?').run(name,ack);
  }
  if(name) {
    const notice=db.prepare('SELECT id,body,posted FROM inbox JOIN notices USING(id) WHERE name=? ORDER BY id LIMIT 1').get(name);
    return {notice,account:true};
  }
  const cursor=db.prepare('SELECT coalesce(max(id),0) AS n FROM notices WHERE broadcast=1').get().n;
  const notice=Number.isSafeInteger(after) && after>=0 ?
    db.prepare('SELECT id,body,posted FROM notices WHERE broadcast=1 AND id>? AND posted>? ORDER BY id LIMIT 1').get(after,Date.now()-86400000) : undefined;
  return {notice,cursor};
}

export async function story(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  try {
    check(req.method === 'POST' && req.headers['content-type'] === 'application/json');
    let body = '';
    for await (const chunk of req) { body += chunk; check(body.length <= 16384); }
    const data = JSON.parse(body);
    check(data && typeof data.op === 'string');
    await connect();
    let name = current(req), reward;
    if (['watch','unwatch','channels','replay','replays'].includes(data.op)) {
      check(name,'Sign in to watch matches.');
      return res.end(JSON.stringify(broadcasts(name,data,event=>{
        const t=bracket();
        if(t?.id===event) check(!stillCompeting(t,t.players.findIndex(p=>p.name===name)),
          'Watching and replays unlock after your last match in this tournament.');
      })));
    }
    if (data.op==='appearance') return res.end(JSON.stringify({avatar:name ? read(name).avatar : undefined}));
    if (data.op==='reportBug') {
      const body=typeof data.body==='string' ? data.body.trim() : '';
      check(body && Array.from(body).length<=300,'Enter a report of 1–300 characters.');
      const now=Date.now();
      const recent=db.prepare('SELECT count(*) AS n FROM bug_reports WHERE stamp>? AND name IS ?').get(now-60000,name??null);
      check(recent.n < (name ? 5 : 20),'Too many reports. Try again in a minute.');
      db.prepare('INSERT INTO bug_reports(name,body,stamp) VALUES(?,?,?)').run(name??null,body,now);
      return res.end('{"reported":true}');
    }
    if(data.op==='notices') {
      heartbeat(req,name,data.presence);
      const result=notices(name,data);
      // Older clients and administrative notices keep their original contract.
      if (data.stadium && !result.notice && deskEnabled()) {
        const rows=db.prepare('SELECT id,event,kind,title,body,posted FROM cup_calls WHERE id IN (SELECT id FROM cup_calls ORDER BY id DESC LIMIT 2) AND posted>? ORDER BY id DESC').all(Date.now()-120000);
        const latest=rows[0];
        if (latest && (name || ['open','five','fifteen','full','cancel'].includes(latest.kind))) {
          const previous=rows[1];
          if (name && previous?.event===latest.event && previous.posted===latest.posted && /^(rules|recap-)/.test(previous.kind))
            latest.body=previous.body+' '+latest.body;
          result.stadium=latest;
        }
      }
      return res.end(JSON.stringify(result));
    }
    if (name || data.op==='login') expireOffers();
    if(data.op==='cupHistory' || data.op==='cupImage') {
      check(name);
      if(data.op==='cupHistory') return res.end(JSON.stringify(historyPage(data)));
      check(typeof data.id==='string');
      const image=db.prepare('SELECT hires FROM cup_archive WHERE id=?').get(data.id);
      check(image,'Tournament unavailable.');
      return res.end(JSON.stringify(image));
    }
    if(data.op==='cupStatus') {
      check(name);
      return res.end(JSON.stringify(withBroadcasts(cupSummary(name))));
    }
    if (['enterCup','pickCard','buildCup'].includes(data.op)) {
      check(name);
      atomic(()=>participate(name,data));
    } else if (['postOffer','cancelOffer','acceptOffer'].includes(data.op)) {
      check(name,'Sign in again.');
      atomic(()=>playerTrade(name,data));
    } else if (data.op === 'logout') {
      db.prepare('DELETE FROM sessions WHERE token=?').run(cookie(req));
      name = undefined;
    } else if (['register','login'].includes(data.op)) {
      name = await authenticate(req, data, res);
    } else if (data.op==='buyChallenger') {
      check(name,'Sign in again.');
      atomic(()=>buyChallenger(name,data));
    } else if (data.op !== 'profile') {
      check(name, 'Sign in again.');
      const p = read(name);
      const before = p.coins;
      reward = edit(p, data,name);
      const free = available(p);
      p.trading = p.trading.filter(key=>free[key]>0);
      if (reward) {
        const {event,changes,...receipt} = reward;
        const cards = changes || (reward.deck ? {...DECKS[reward.deck].list} : {});
        for (const key of reward.cards || []) cards[key] = (cards[key] || 0)+1;
        settle(name,p,event || (reward.deck ? DECKS[reward.deck].name+' deck' : reward.count+' boosters · '+reward.set),p.coins-before,cards);
        reward = receipt;
      } else save(name,p);
    }
    if (!name) return res.end('{}');
    const { active, ...profile } = read(name);
    res.end(JSON.stringify({ name, ...profile, rematchRules:rematchRules(),serverTime:Date.now(), reward, tournament:data.cup ? withBroadcasts(cupSummary(name)) : undefined, demand:data.demand===true ? wishlistCounts(name) : undefined, board:data.board===true ? tradeBoard(name) : undefined }));
  } catch (err) {
    const userError = err instanceof RangeError || err instanceof SyntaxError;
    if (!userError) console.error(err);
    res.statusCode = userError ? 400 : 500;
    res.end(JSON.stringify({ error: userError ? err.message : 'Save storage unavailable. Check server logs.' }));
  }
}

// One operator, independent of self-registered players. Restart revokes access.
let operator;
let attempts = [];
const digest = value => createHash('sha256').update(value).digest();
// v1 fixes the work factor so a malformed configuration cannot dictate memory use.
const hashFormat = /^scrypt-v1:([a-f0-9]{32}):([a-f0-9]{128})$/;
let verifying = false, setupCode;
const derive = (password,salt) => promisify(scrypt)(password, salt, 64,
  { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });

async function verifyOperator(password, secret) {
  const match = hashFormat.exec(secret);
  if (!match) return timingSafeEqual(digest(password),digest(secret)); // legacy deployments
  verifying = true;
  try {
    const candidate = await derive(password, Buffer.from(match[1],'hex'));
    return timingSafeEqual(candidate,Buffer.from(match[2],'hex'));
  } finally { verifying = false; }
}

// Only null permits setup. Broken settings and inaccessible files fail closed.
function operatorSecret() {
  const encoded = process.env.TCG_ADMIN_PASSWORD_HASH;
  if (encoded !== undefined) return hashFormat.test(encoded) ? encoded : '';
  const row = db.prepare('SELECT verifier FROM administrator WHERE id=1').get();
  if (row) return hashFormat.test(row.verifier) ? row.verifier : '';
  if (process.env.TCG_ADMIN_PASSWORD !== undefined) return process.env.TCG_ADMIN_PASSWORD;
  if (!process.env.STORY_DB || process.env.STORY_DB === ':memory:') return null;
  try { return readFileSync(resolve(dirname(process.env.STORY_DB), 'admin-password'), 'utf8').trimEnd(); }
  catch (error) { return error.code === 'ENOENT' ? null : ''; }
}

async function setupAdmin(data,res,fail) {
  if (!setupCode || setupCode.until <= Date.now()) {
    setupCode = {value:randomBytes(8).toString('hex'), until:Date.now()+900000};
    console.log('Admin setup code (15 minutes):',setupCode.value);
  }
  if (data.op === 'list') return res.end(JSON.stringify({setup:true}));
  if (data.op !== 'setup') return fail(403,'Complete administrator setup first.');
  check(typeof data.code === 'string' && timingSafeEqual(digest(data.code.trim()),digest(setupCode.value)),
    'Invalid or expired setup code. Check the latest app logs.');
  check(typeof data.password === 'string' && data.password.trim().length >= 16 &&
    Buffer.byteLength(data.password) <= 512, 'Use at least 16 characters and at most 512 bytes.');
  check(data.password === data.confirmation,'Passwords do not match.');
  if (verifying) return fail(409,'Setup in progress. Refresh to sign in.');
  verifying = true;
  try {
    const salt = randomBytes(16);
    const key = await derive(data.password,salt);
    const verifier = 'scrypt-v1:' + salt.toString('hex') + ':' + key.toString('hex');
    if (operatorSecret() !== null || !db.prepare('INSERT OR IGNORE INTO administrator VALUES(1,?)').run(verifier).changes)
      return fail(409,'Administrator already configured. Sign in.');
    setupCode = null;
    return res.end(JSON.stringify({created:true}));
  } finally { verifying = false; }
}

function summary(name) {
  const p = read(name);
  return { name, coins:p.coins, tickets:p.tickets, progress:p.progress, suspended:!!p.suspended };
}

export async function admin(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json');
  const fail = (code,error) => { res.statusCode=code; res.end(JSON.stringify({error})); };
  try {
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json' ||
        req.headers['x-tcg-admin'] !== '1' || !['same-origin','none',undefined].includes(req.headers['sec-fetch-site']))
      return fail(403,'Invalid admin request.');
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) { body += chunk; check(body.length <= 4096); }
    const data = JSON.parse(body);
    check(data && typeof data.op === 'string');
    await connect();
    const secret = operatorSecret();
    if (secret === null) return await setupAdmin(data,res,fail);
    if (secret.length < 16) return fail(503,'Administration is disabled. Check the server credential configuration.');
    if (data.op === 'setup') return fail(409,'Administrator already configured. Sign in.');
    const token = sessionToken(req,'admin');
    const authorized = () => operator && operator.token === token && operator.until > Date.now() &&
      timingSafeEqual(operator.secret,digest(secret));
    if (data.op === 'login') {
      attempts = attempts.filter(t => t > Date.now()-60000);
      if (attempts.length >= 8) return fail(429,'Too many attempts. Try again in one minute.');
      if (verifying) return fail(429,'Another sign-in is being verified. Try again shortly.');
      if (data.username !== 'admin' || typeof data.password !== 'string' || !(await verifyOperator(data.password,secret))) {
        attempts.push(Date.now());
        return fail(401,'Incorrect administrator credentials.');
      }
      attempts = [];
      operator = {token:randomBytes(32).toString('hex'), until:Date.now()+1800000, secret:digest(secret)};
      setSession(req,res,'admin',operator.token,1800);
    } else if (!authorized()) return fail(401,'Sign in as administrator.');
    else if (data.op === 'logout') {
      operator = null;
      setSession(req,res,'admin','',0);
      return res.end('{}');
    } else if (data.op==='spectators') {
      check(data.settings);
      configure(data.settings);
      return res.end(JSON.stringify({settings}));
    } else if (data.op==='activity') {
      return res.end(JSON.stringify({players:livePlayers()}));
    } else if (data.op==='rematchRules') {
      check(validRules(data.rules),'Invalid cooldown or daily bonus.');
      db.prepare('INSERT OR REPLACE INTO rematch_settings VALUES(1,?)').run(JSON.stringify(data.rules));
    } else if (data.op==='announce') {
      return res.end(JSON.stringify({sent:announce(data)}));
    } else if (data.op==='cupMonitor') {
      return res.end(JSON.stringify(monitorCup()));
    } else if (data.op==='startCup') {
      const minutes=data.minutes??5;
      check([5,10,15,20,30,45,60].includes(minutes),'Choose a registration duration.');
      startCup(data.mode,Date.now()+minutes*60000,data.capacity,minutes);
    } else if(data.op==='cupDesk') {
      check(typeof data.enabled==='boolean','Invalid tournament alert setting.');
      db.prepare('INSERT OR REPLACE INTO cup_desk VALUES(1,?)').run(Number(data.enabled));
      return res.end(JSON.stringify({deskEnabled:deskEnabled()}));
    } else if(data.op==='cupCapacity') {
      check(capacities.includes(data.capacity),'Invalid tournament size.');
      db.prepare('INSERT OR REPLACE INTO cup_settings VALUES(1,?)').run(data.capacity);
      return res.end(JSON.stringify({capacity:data.capacity}));
    } else if (data.op==='bugReports') {
      const before=data.before ?? Number.MAX_SAFE_INTEGER;
      check(Number.isSafeInteger(before) && before>0);
      const rows=db.prepare('SELECT * FROM bug_reports WHERE id<? ORDER BY id DESC LIMIT 21').all(before);
      return res.end(JSON.stringify({reports:rows.slice(0,20),more:rows.length>20}));
    } else if (data.op === 'history') {
      check(typeof data.name==='string' && Number.isSafeInteger(data.offset) && data.offset>=0);
      const rows = db.prepare('SELECT stamp,event,delta,balance,cards FROM ledger WHERE name=? ORDER BY id DESC LIMIT 21 OFFSET ?').all(data.name,data.offset);
      return res.end(JSON.stringify({history:rows.slice(0,20).map(row=>({...row,cards:Object.entries(JSON.parse(row.cards))
        .map(([key,n])=>(n>0?'+':'')+n+' '+(CARDS[key]?.name || 'Promo')+' ('+key+')').join(', ')})),more:rows.length>20}));
    } else if (data.op === 'update') {
      const {name, username, coins, suspended, password, original} = data;
      check(typeof name === 'string' && typeof username === 'string' && /^[a-z0-9_-]{3,24}$/.test(username),'Use 3–24 lowercase letters, digits, underscores or hyphens.');
      check(Number.isSafeInteger(coins) && coins >= 0 && coins <= 999999999,'Invalid balance.');
      check(typeof suspended === 'boolean' && typeof password === 'string' && (!password || (password.length >= 8 && password.length <= 128)), 'Use 8–128 characters for a new password.');
      const salt = randomBytes(16).toString('hex');
      const hash = password ? await promisify(scrypt)(password,salt,64) : null;
      if (!authorized()) return fail(401,'Sign in again.');
      db.exec('BEGIN IMMEDIATE');
      try {
        const row = db.prepare('SELECT salt,hash FROM users WHERE name=?').get(name);
        check(row,'Account no longer exists. Refresh the list.');
        const p = read(name);
        check(original?.coins === p.coins && original.suspended === !!p.suspended,'Account changed. Refresh before saving.');
        check(username===name || !locked(name),"Cannot rename a tournament entrant.");
        check(username === name || !db.prepare('SELECT 1 FROM users WHERE name=?').get(username),'Trainer name taken.');
        if (password || username !== name || suspended) {
          db.prepare('DELETE FROM sessions WHERE name=?').run(name);
          delete p.active;
        }
        if (username !== name) db.prepare('UPDATE inbox SET name=? WHERE name=?').run(username,name);
        if (username !== name) db.prepare('UPDATE offers SET owner=? WHERE owner=?').run(username,name);
        if (username !== name) db.prepare('UPDATE ledger SET name=? WHERE name=?').run(username,name);
        if (p.coins !== coins) record(username,'Admin balance adjustment',coins-p.coins,coins,{});
        if (data.tickets !== undefined) {
          const keys=Object.keys(tokens);
          if(data.tickets?.challenger!==undefined) keys.push('challenger');
          if(data.tickets?.accessory!==undefined) keys.push('accessory');
          check(data.tickets && Object.keys(data.tickets).length===keys.length,'Provide all token balances.');
          for (const key of keys) {
            const next=data.tickets[key], before=p.tickets[key] ?? 0;
            check(Number.isSafeInteger(next) && next>=0 && next<=999999999,'Invalid token balance.');
            check(original.tickets && (original.tickets[key] ?? 0)===before,'Token balance changed. Refresh before saving.');
            if (before===next) continue;
            record(username,`Admin · ${tokens[key] || (key==='accessory' ? 'Accessory' : 'Challenger')} tokens · ${before} → ${next}`,0,coins,{});
            p.tickets[key]=next;
          }
        }
        p.coins = coins;
        p.suspended = suspended;
        if (username!==name) p.trainerName=username;
        db.prepare('UPDATE users SET name=?,salt=?,hash=?,profile=? WHERE name=?')
          .run(username,hash ? salt : row.salt,hash || row.hash,JSON.stringify(p),name);
        db.exec('COMMIT');
      } catch (err) { db.exec('ROLLBACK'); throw err; }
    } else check(data.op === 'list');
    const users = db.prepare('SELECT name FROM users ORDER BY name').all().map(row=>summary(row.name));
    res.end(JSON.stringify({users,deskEnabled:deskEnabled(),cupCapacity:scheduledCapacity(),spectators:settings,rematchRules:rematchRules(),cup:bracket()?.phase,remaining:operator.until-Date.now()}));
  } catch (err) {
    if (err instanceof RangeError || err instanceof SyntaxError) return fail(400,err instanceof RangeError ? err.message : 'Invalid JSON.');
    console.error(err);
    fail(500,'Account storage unavailable.');
  }
}

function archiveCup(t) {
  if(t?.phase!=='Finished' || db.prepare('SELECT 1 FROM cup_archive WHERE id=?').get(t.id)) return;
  const snapshot=cup.view(t,null,Date.now());
  db.prepare('INSERT INTO cup_archive(id,mode,finished,placements,small,hires) VALUES(?,?,?,?,?,?)')
    .run(t.id,t.mode,t.finished??null,JSON.stringify(standings(snapshot)),preview(snapshot),poster(snapshot,2));
}
function historyPage({before=Number.MAX_SAFE_INTEGER}) {
  check(Number.isSafeInteger(before) && before>0);
  const items=db.prepare('SELECT rowid AS seq,id,mode,finished,placements,small FROM cup_archive WHERE rowid<? ORDER BY rowid DESC LIMIT 5').all(before);
  const more=items.length>4;
  if(more) items.pop();
  return {items:items.map(item=>({...item,calls:cupCalls(item.id),placements:JSON.parse(item.placements)})),more};
}
function monitorCup() {
  const t=bracket(), summary=cupSummary(null,t);
  if(!t) return summary;
  const humans=t.players.filter(p=>!p.bot);
  const count=humans.filter(p=>t.phase==='Draft'?p.choice!=null:p.ready).length;
  return {...summary,standings:standings(summary),humans:humans.length,confirmed:count};
}

// One durable bracket. Fees, picks, deck grants and payouts commit with its state.
function bracket() {
  return JSON.parse(db.prepare('SELECT state FROM cup WHERE id=1').get()?.state || 'null');
}
function storeCup(t) {
  db.prepare('INSERT OR REPLACE INTO cup VALUES(1,?)').run(JSON.stringify(t));
}
const running=t=>t && !['Cancelled','Finished'].includes(t.phase);
function locked(name,id) {
  const t=bracket();
  return running(t) && t.players.some(p=>p.name===name && (!id || p.deck?.id===id));
}
function credit(player,event,coins,cards,place) {
  const p=read(player.name);
  p.coins+=coins;
  if(place) {
    if(!p.achievements.includes(place)) p.achievements.push(place);
  } else {
    creditCards(p,cards);
    p.custom.push(player.deck);
  }
  save(player.name,p);
  record(player.name,event,coins,p.coins,cards);
}
function deskEnabled() {
  return db.prepare('SELECT enabled FROM cup_desk WHERE id=1').get()?.enabled!==0;
}
function cupCalls(event) {
  return db.prepare('SELECT id,kind,title,body,posted FROM cup_calls WHERE event=? ORDER BY id DESC').all(event);
}
function postCall(t,line,now) {
  if (!line) return;
  const [kind,title,body]=line;
  db.prepare('INSERT INTO cup_calls(event,kind,title,body,posted) VALUES(?,?,?,?,?) ON CONFLICT(event,kind) DO NOTHING')
    .run(t.id,kind,title,body,now);
}
function updateCup(t) {
  const phase=t.phase, roundCount=t.rounds.length, now=Date.now();
  cup.advanceEvent(t,now,{pack,credit});
  if (phase!==t.phase || roundCount!==t.rounds.length || (t.phase==='Battle' && t.rounds.at(-1).some(g=>g.winner!=null)))
    for (const line of commentary(t,phase,roundCount)) postCall(t,line,now);
  if (t.phase==='Registration') postCall(t,registrationCall(t,now),now);
  archiveCup(t);
  storeCup(t);
}
function scheduledCapacity() {
  return db.prepare('SELECT capacity FROM cup_settings WHERE id=1').get()?.capacity??16;
}
function cupSummary(name,t=bracket()) {
  const summary=cup.view(t,name,Date.now());
  summary.next.capacity=scheduledCapacity();
  if(t && name) summary.calls=cupCalls(t.id);
  return summary;
}
function startCup(mode,end,capacity=scheduledCapacity(),minutes=30) {
  check(!running(bracket()),'A tournament is already running.');
  const t=cup.create(mode,end,capacity), now=Date.now();
  t.opened=end-minutes*60000;
  atomic(()=>{
    storeCup(t);
    postCall(t,registrationCall(t,now)||openingCall(t),now);
  });
}
function participate(name,data) {
  const t=bracket();
  check(running(t) && data.event===t.id && Date.now()<t.end,'Phase ended. Refresh the bracket.');
  if(data.op==='enterCup') {
    const p=read(name), before=p.coins;
    cup.enter(t,name,p,data);
    t.players.at(-1).champion=['Limited1','Unlimited1','Draft1'].some(id=>p.achievements.includes(id));
    save(name,p);
    record(name,t.mode+' entry · '+data.payment,p.coins-before,p.coins,{});
  } else cup.draftAction(t,t.players.find(p=>p.name===name),data);
  updateCup(t);
}
export async function cupSeat(req,id) {
  await connect();
  const name=current(req), t=bracket();
  check(name && t);
  const i=t.players.findIndex(p=>p.name===name);
  const game=cup.activeGame(t,i);
  check(game && game.id===id && Date.now()<t.end);
  if(!game.joined.includes(i)) {
    game.joined.push(i);
    storeCup(t);
  }
  return {id,i,event:t.id,stage:stageName(t,game),end:t.end,ids:game.seats,players:game.seats.map(k=>{
    const player=t.players[k];
    if (player.bot) return player;
    const profile=read(player.name);
    return {...player,style:deckStyle(profile,player.deck.id || player.deck)};
  })};
}
export function withdrawCheckIn({id,i}) {
  const t=bracket();
  const game=cup.activeGame(t,i);
  if(game && game.id===id && Date.now()<t.end) {
    game.joined=game.joined.filter(k=>k!==i);
    storeCup(t);
  }
}
export function reportGame(id,order,score,result) {
  atomic(()=>{
    const t=bracket();
    const game=t?.phase==='Battle' && t.rounds.at(-1).find(g=>g.id===id);
    if(!game || game.winner!=null) return;
    if(Date.now()<t.end) {
      game.score=game.seats.map(k=>score[order.indexOf(k)]);
      if(result==='draw') cup.breakTie(game,'Prizes');
      else if(result) cup.decide(game,order[result==='win'?0:1],result==='left'?'Forfeit':'Victory');
    }
    updateCup(t);
  });
}
function stageName(t,game) {
  return game.stage || ['Round 1','Round 2','Semifinals',t.rounds[3]?.[0]===game?'Championship':'Bronze'][t.rounds.length-1];
}
export async function tickCup() {
  await connect();
  const now=Date.now(), next=cup.schedule(now);
  let t=bracket();
  if(!running(t) && next.start-now<=30*60000) {
    startCup(next.mode,next.start);
    t=bracket();
  }
  if(running(t) && now>=t.end) atomic(()=>updateCup(t));
  else if(t?.phase==='Registration') {
    const call=registrationCall(t,now);
    if (call && !db.prepare('SELECT 1 FROM cup_calls WHERE event=? AND kind=?').get(t.id,call[0])) postCall(t,call,now);
  }
  if(t?.phase!=='Battle') return [];
  return t.rounds.at(-1).filter(g=>g.winner==null && g.seats.every(k=>t.players[k].bot))
    .map(g=>({id:g.id,event:t.id,stage:stageName(t,g),players:g.seats.map(k=>({label:t.players[k].label,bot:true})),order:g.seats,decks:g.seats.map(k=>t.players[k].deck)}));
}

// Broadcasts share the story database. Installed TrueNAS launchers copy a fixed set of server files.
const feeds=new Map();
const settings={enabled:true,delay:15,limit:20};
function initBroadcasts(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS spectator_settings(id INTEGER PRIMARY KEY, config TEXT);
    CREATE TABLE IF NOT EXISTS replays(id TEXT PRIMARY KEY, event TEXT, available INTEGER, title TEXT, payload TEXT);
    CREATE INDEX IF NOT EXISTS replay_event ON replays(event,available)`);
  Object.assign(settings,JSON.parse(db.prepare('SELECT config FROM spectator_settings WHERE id=1').get()?.config||'{}'));
}
function configure({enabled,delay,limit}) {
  if(typeof enabled!=='boolean'||!Number.isInteger(delay)||delay<15||delay>120||
    !Number.isInteger(limit)||limit<1||limit>100) throw new RangeError('Invalid spectator settings.');
  db.prepare('INSERT OR REPLACE INTO spectator_settings VALUES(1,?)').run(JSON.stringify({enabled,delay,limit}));
  Object.assign(settings,{enabled,delay,limit});
  if(!enabled) feeds.clear();
}
export function openFeed(id,players,event,stage) {
  if(!settings.enabled) return;
  const feed={id,event,stage,players,frames:[],watchers:new Map(),delay:settings.delay};
  feeds.set(id,feed);
  return feed;
}
export function recordFrame(feed,board) {
  if(!feed || !board || feeds.get(feed.id)!==feed || feed.end) return;
  const last=feed.frames.at(-1);
  const state=JSON.stringify(board);
  if(!board.attacks.length && state===feed.last) return;
  feed.last=state;
  // Bound memory even for unusually long matches.
  if(feed.frames.length>=600) feed.frames.splice(1,1);
  feed.frames.push({at:Date.now(),board});
}
export function finishFeed(feed,result) {
  if(!feed || feeds.get(feed.id)!==feed || feed.end) return;
  feed.result=result;
  feed.end=Date.now()+feed.delay*1000;
  setTimeout(()=>{if(feeds.get(feed.id)===feed) feeds.delete(feed.id);},(feed.delay+60)*1000).unref();
  if(!feed.event || !feed.frames.length || result==='error') return;
  const {players,stage,frames}=feed;
  try {
    db.prepare('INSERT OR REPLACE INTO replays VALUES(?,?,?,?,?)').run(feed.id,feed.event,feed.end,
      stage+' · '+players.map(p=>p.label).join(' vs '),JSON.stringify({players,stage,result,boards:frames.map(f=>f.board)}));
  } catch(error) { console.error('Could not archive match',error); }
}
export function viewers(feed) {
  if(!feed || feeds.get(feed.id)!==feed) return 0;
  for(const [name,last] of feed.watchers) if(Date.now()-last>10000) feed.watchers.delete(name);
  return feed.watchers.size;
}
export function stillCompeting(t,seat) {
  if(t?.phase!=='Battle' || seat<0) return false;
  if(t.doubleElimination) return !eliminated(t,seat);
  const round=t.rounds.length;
  const game=t.rounds.at(-1)?.find(g=>g.seats.includes(seat));
  // Both semifinalists advance. Gold and bronze are each a player's last match.
  return !!game && (game.winner==null || round===3 || (round<3 && game.winner===seat));
}

// Only advertise live rooms and recordings that actually exist. Old brackets
// and forfeits during setup can lack any public frames.
function withBroadcasts(t) {
  if(!settings.enabled || !t.rounds?.length) return t;
  if(stillCompeting(t,t.seat)) return {...t,spectatingLocked:true};
  const saved=new Map(db.prepare('SELECT id,available FROM replays WHERE event=?').all(t.id)
    .map(r=>[r.id,r.available]));
  for(const g of t.rounds.flat()) {
    if(saved.has(g.id)) g.broadcast=saved.get(g.id)<=Date.now()?'replay':'pending';
    else if(g.winner==null && feeds.has(g.id)) g.broadcast='live';
  }
  return t;
}

function broadcasts(name,{op,id,event},checkEvent) {
  if(!settings.enabled) throw new RangeError('Spectating is disabled.');
  const now=Date.now();
  if(op==='channels') return [...feeds.values()].filter(f=>!f.event&&!f.end)
    .map(f=>({id:f.id,labels:f.players.map(p=>p.label),viewers:viewers(f)}));
  if(op==='replays' && typeof event==='string') {
    checkEvent(event);
    return db.prepare(
    'SELECT id,title FROM replays WHERE event=? AND available<=? ORDER BY rowid').all(event,now);
  }
  if(typeof id!=='string') throw new RangeError('Invalid match.');
  if(op==='replay') {
    const row=db.prepare('SELECT event,payload FROM replays WHERE id=? AND available<=?').get(id,now);
    if(!row) throw new RangeError('Replay unavailable or still delayed.');
    checkEvent(row.event);
    return JSON.parse(row.payload);
  }
  const feed=feeds.get(id);
  if(op==='unwatch') { feed?.watchers.delete(name); return {}; }
  if(!feed) throw new RangeError('Broadcast unavailable.');
  if(feed.event) checkEvent(feed.event);
  if(viewers(feed)>=settings.limit && !feed.watchers.has(name)) throw new RangeError('Spectator seats are full.');
  feed.watchers.set(name,now);
  const {delay,players,stage,frames,end}=feed;
  const cutoff=now-delay*1000;
  const index=frames.findLastIndex(f=>f.at<=cutoff);
  return {delay,players,stage,viewers:viewers(feed),board:frames[index]?.board,
    log:frames.slice(0,index+1).flatMap(f=>f.board.attacks).slice(-8),
    result:end && now>=end ? feed.result : undefined};
}
