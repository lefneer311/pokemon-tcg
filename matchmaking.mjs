import { validSticker, stickerDelay } from './public/stickers.js';
import { randomInt, randomUUID } from 'node:crypto';
import { Worker } from 'node:worker_threads';
import { DECKS } from './public/cards.js';

import { withdrawCheckIn, cupSeat, reportGame, tickCup, battle, victory, entrant, settleMatch } from './story.mjs';

const compatible = (a, b) => a.format === b.format && a.allow === b.allow;
import {openFeed,recordFrame,finishFeed,viewers} from './broadcasts.mjs';
const sessions = new Map();
const ttl = 60000;
let revision = 0;
const waiting = seat => !seat.offer && !seat.cup && !seat.room && !seat.view && Date.now() - seat.seen < ttl;
function publicId() {
  let id;
  do { id = 'P-' + randomInt(10000, 100000); }
  while ([...sessions.values()].some(s => s.id === id));
  return id;
}

// A reserved pair stays in the lobby until both players confirm. No worker,
// battle frames or rewards exist for an unanswered invitation.
const readyWindow = 20_000;

function release(offer) {
  clearTimeout(offer.timer);
  for (const s of offer.seats) delete s.offer;
}

function expire(offer) {
  const [a,b] = offer.seats;
  if (a.offer !== offer) return;
  release(offer);
  // Try other opponents first. If nobody else joins, retry after a quiet window.
  a.skip.add(b.token);
  b.skip.add(a.token);
  setTimeout(() => {
    a.skip.delete(b.token);
    b.skip.delete(a.token);
    scan();
  }, readyWindow).unref();
  changed();
  scan(offer.seats.find(s => offer.accepted.has(s)));
}

function propose(a,b) {
  if (!a.entry?.story && !b.entry?.story) return pair(a,b);
  const offer = { id:randomUUID(), seats:[a,b], accepted:new Set(), deadline:Date.now()+readyWindow };
  a.offer = b.offer = offer;
  offer.timer = setTimeout(() => expire(offer), readyWindow).unref();
  changed();
  return true;
}

function scan(first) {
  const pool = [...sessions.values()].filter(s => waiting(s) && s.choice);
  if (first && pool.includes(first)) pool.unshift(...pool.splice(pool.indexOf(first),1));
  for (const a of pool) {
    if (!waiting(a)) continue;
    const matches = pool.filter(b => a!==b && waiting(b) && compatible(a,b) &&
      !a.skip.has(b.token) && (a.choice==='*' || a.choice===b.id));
    const b = matches.find(s=>s.choice===a.id) || matches.find(s=>s.choice==='*');
    if (b) propose(a,b);
  }
}

function lobby(seat) {
  const offer = seat.offer;
  if (offer) return { revision, id:seat.id, offer:{
    id:offer.id, opponent:offer.seats.find(s=>s!==seat).id,
    remaining:Math.max(0,offer.deadline-Date.now()), accepted:offer.accepted.has(seat)
  }};
  const players = [...sessions.values()].filter(s => s !== seat && waiting(s))
    .map(s => ({ id: s.id, format: s.format, ...(s.allow && { allow: true }), invited: s.choice === seat.id }));
  return { revision, id: seat.id, format: seat.format, allow: seat.allow, choice: seat.choice, players };
}

function changed() {
  revision++;
  const available = new Set([...sessions.values()].filter(waiting).map(s => s.id));
  for (const seat of sessions.values()) {
    if (seat.offer) { seat.wake?.(); continue; }
    if (!waiting(seat)) continue;
    if (seat.choice !== '*' && !available.has(seat.choice)) seat.choice = null;
    seat.wake?.();
  }
}

// One outstanding long poll per session. Wake it immediately for a new frame
// or lobby change, and periodically return to refresh the player's heartbeat.
function waitForChange(seat, res) {
  seat.wake?.();
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      res.off('close', finish);
      if (seat.wake === finish) delete seat.wake;
      resolve();
    };
    const timer = setTimeout(finish, 6000);
    seat.wake = finish;
    res.once('close', finish);
  });
}

function stop(room, result) {
  if (!room.worker) return;
  finishFeed(room.feed,result || room.seats[0].view?.result);
  room.worker.terminate();
  room.worker = null;
  for (const seat of room.seats) {
    if (result) { seat.view = { result }; seat.frames = []; }
    seat.room = null;
    seat.wake?.();
  }
}
function leave(seat) {
  const reserved = seat.offer;
  if (reserved) release(reserved);
  if(seat.cup && !seat.room && !seat.view) withdrawCheckIn(seat.cup);
  if(seat.cup && seat.room && Date.now()<seat.cup.end) {
    const c=seat.cup;
    reportGame(c.id,[c.i,c.ids.find(k=>k!==c.i)],[seat.view?.mine.taken||0,seat.view?.other.taken||0],'left');
  }
  if (seat.room) stop(seat.room, 'left');
  sessions.delete(seat.token);
  seat.wake?.();
  if (!seat.view) changed();
  if (reserved) scan();
}
setInterval(() => {
  for (const seat of sessions.values()) if (Date.now() - seat.seen > ttl) leave(seat);
}, 5000).unref();

function pair(a, b, campaign) {
  if (a === b || !compatible(a, b) || (!a.cup && (!waiting(a) || !waiting(b)))) return false;
  const seats = campaign ? [a] : [a, b];
  const feed=a.cup || (!campaign && a.share && b.share)
    ? openFeed(a.cup?.id || randomUUID(),[a,b].map(s=>({label:s.entry?.display || s.id,
        avatar:s.style?.avatar,bot:!!s.bot})),a.cup?.event,a.cup?.stage || 'Multiplayer')
    : undefined;
  const worker = new Worker(new URL('./match-worker.mjs', import.meta.url), { workerData: { broadcast:!!feed, decks: [a.deck, b.deck], cpu: !!campaign, hard: !!campaign?.hard, challenges:campaign?.challenges } });
  const room = { seats, worker, feed };
  a.room = b.room = room;
  if(a.cup) {
    const timer=setTimeout(()=>stop(room,'timeout'),Math.max(0,a.cup.end-Date.now()));
    worker.once('exit',()=>clearTimeout(timer));
  }
  a.opponent = b.entry?.display || b.id;
  b.opponent = a.entry?.display || a.id;
  changed();
  worker.on('message', ({ views, player, board }) => {
    if (!room.worker) return;
    recordFrame(feed,board);
    if (seats.some(s=>s.frames.length>=96)) return stop(room,'error');
    if(a.cup) {
      const c=a.cup, v=views[0];
      if(Date.now()>=c.end) return stop(room,'timeout');
      if(v.result || v.mine.taken!==a.view?.mine.taken || v.other.taken!==a.view?.other.taken) {
        try { reportGame(c.id,[c.i,c.ids.find(k=>k!==c.i)],[v.mine.taken,v.other.taken],v.result); }
        catch(err) { console.error(err); return stop(room,'error'); }
      }
    }
    if (!a.cup && !campaign && views[0].result) {
      if (seats.some(s=>Date.now()-s.seen>=ttl)) return stop(room,'left');
      try { settleMatch(seats.map(s=>s.entry),views); }
      catch (err) { console.error(err); return stop(room,'error'); }
    }
    if (!a.cup && campaign && views[0].result === 'win') {
      try { views[0].reward = victory(campaign, views[0].other.taken); }
      catch (err) { console.error(err); return stop(room, 'error'); }
    }
    // Keep intermediate moves until each browser has fetched them. A slow
    // animation or a background tab must not swallow the next attack.
    for (const [i, seat] of seats.entries()) {
      // Public names and portraits first appear after pairing. Never send the rival’s list or custom ID.
      if (views[i].seq===1) {
        views[i].display=seat.entry?.display;
        const own=typeof seat.deck==='string' ? {key:seat.deck} : {cover:seat.deck.cover,title:seat.deck.name};
        const other=seats[1-i] || b;
        views[i].intro=[seat,other].map(s=>({
          avatar:s.style?.avatar,
          npc:!!s.bot || (s===other && !!campaign && !a.cup),
          deckName:(s===other && campaign?.enemyTitle) || DECKS[s.deck]?.name || s.deck.name || s.id+' Challenge',
          deckKey:typeof s.deck==='string' ? s.deck : undefined
        }));
        views[i].equipment=[
          {...own,shortName:seat.style?.shortName,box:seat.style?.box,coin:seat.style?.coin,back:seat.style?.back},
          campaign && !a.cup ? {index:campaign.index} : {cover:other.deck.cover || 'halo',shortName:other.style?.shortName,box:other.style?.box,coin:other.style?.coin,back:other.style?.back},
        ];
      }
      views[i].opponent = seat.opponent;
      seat.view = views[i];
      seat.frames.push(views[i]);
      seat.wake?.();
    }
    room.actor = seats[player];
    if (views[0].result) stop(room);
  });
  worker.on('error', err => { console.error(err); stop(room, 'error'); });
  worker.on('exit', () => stop(room, 'error'));
  return true;
}

// A token identifies exactly one seat. Only the current actor can consume a prompt.
export async function matchmaking(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  function reply(status, body = {}) {
    res.writeHead(status);
    res.end(JSON.stringify(body));
  }
  if (req.method === 'GET') return reply(200, { available: true });
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return reply(400);
  let data;
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) return reply(413);
    }
    data = JSON.parse(body);
  } catch { return reply(400); }
  if (!data || typeof data !== 'object') return reply(400);
  const { op, deck, token, seq, index } = data;
  if(op==='cup') {
    let c;
    try { c=await cupSeat(req,data.game); } catch { return reply(409); }
    const active=[...sessions.values()].filter(s=>s.cup?.id===c.id && !s.view?.result);
    if(active.some(s=>s.cup.i===c.i)) return reply(409);
    const seatFor=p=>({id:p.label,style:p.style,bot:p.bot,deck:p.deck,format:'classic',frames:[],seen:Date.now()});
    const me=c.ids.indexOf(c.i), opponent=c.players[1-me];
    const seat={...seatFor(c.players[me]),cup:c,token:randomUUID()};
    sessions.set(seat.token,seat);
    if(opponent.bot) pair(seat,seatFor(opponent),{});
    else if(active.length) pair(active[0],seat);
    return reply(200,{token:seat.token});
  }
  if (op === 'story') {
    if (!Number.isInteger(data.index)) return reply(400);
    let campaign;
    try { campaign = await battle(req, deck, data.index, data.challenges); }
    catch { return reply(400); }
    if (sessions.size >= 32) return reply(503);
    const seat = { style:campaign, id: campaign.name, token: randomUUID(), frames: [], deck: campaign.deck, format: 'classic', seen: Date.now() };
    sessions.set(seat.token, seat);
    pair(seat, { id: campaign.label, deck: campaign.enemy, format: 'classic', seen: Date.now() }, campaign);
    return reply(200, { token: seat.token });
  }
  if (op === 'join') {
    if (typeof deck !== 'string' || !Object.hasOwn(DECKS, deck)) return reply(400);
    if (sessions.size >= 32) return reply(503);
    const format = DECKS[deck].format || 'classic';
    let entry;
    try { entry=await entrant(req,data.story===true,deck); }
    catch { return reply(400); }
    const seat = { skip:new Set(), entry, style:entry, id: publicId(), token: randomUUID(), frames: [], deck, original: deck, allow: false, format, choice: null, seen: Date.now() };
    sessions.set(seat.token, seat);
    changed();
    return reply(200, { token: seat.token, lobby: lobby(seat) });
  }
  const seat = sessions.get(token);
  if (!seat) return reply(404);
  seat.seen = Date.now();
  if (op === 'leave') { leave(seat); return reply(200); }
  if(seat.cup && !['move','poll'].includes(op)) return reply(400);
  if(seat.cup && !seat.room && !seat.view && Date.now()>=seat.cup.end) return reply(200,{result:'timeout'});
  if (op === 'ready') {
    const offer = seat.offer;
    if (!offer || offer.id !== data.offer) return reply(409);
    if (Date.now() >= offer.deadline) { expire(offer); return reply(409); }
    if (data.accept === false) { seat.declined=true; leave(seat); return reply(200,{removed:true}); }
    if (data.accept !== true) return reply(400);
    offer.accepted.add(seat);
    if (offer.accepted.size === 2) {
      release(offer);
      pair(...offer.seats);
    } else changed();
    return reply(200);
  }
  if (op === 'sticker') {
    if (!validSticker(data.id)) return reply(400);
    if (seat.room?.seats.length !== 2 || !seat.view?.seq) return reply(409);
    const now = Date.now();
    if (now < seat.nextSticker) return reply(429);
    seat.nextSticker = now + stickerDelay;
    const recipient = seat.room.seats.find(other => other !== seat);
    recipient.sticker = { id: data.id, expires: now + 5000 };
    recipient.wake?.();
    return reply(200);
  }
  if (op === 'preferences') {
    if (seat.format !== 'classic' || typeof data.allow !== 'boolean') return reply(400);
    let selected = seat.original;
    let style=seat.entry;
    if (deck) {
      if (!seat.entry?.story) return reply(400);
      try {
        const owner=await entrant(req,false);
        if (owner?.name!==seat.entry?.name) return reply(400);
        ({deck:selected,style}=await battle(req,deck));
        // Only unlocked Classic precons resolve to a key. Custom decks are private snapshots.
        if (typeof selected==='string') {
          if (DECKS[selected]?.format!=='classic') return reply(400);
        } else if (!data.allow) return reply(400);
      }
      catch { return reply(400); }
    }
    if (!waiting(seat) || !sessions.has(token)) return reply(409);
    seat.deck = selected;
    seat.style = style;
    seat.allow = data.allow;
    seat.choice = null;
    for (const s of sessions.values()) if (s.choice === seat.id) s.choice = null;
    changed();
    return reply(200);
  }
  if (op === 'select') {
    if (!waiting(seat)) return reply(409);
    const { target } = data;
    const candidates = [...sessions.values()].filter(s => s !== seat && waiting(s) && compatible(s, seat));
    const other = target === '*' ? candidates.find(s => s.choice === seat.id) || candidates.find(s => s.choice === '*') : candidates.find(s => s.id === target);
    if (!other && target !== '*' && target !== null) return reply(409);
    seat.share = data.share===true && !!target;
    seat.choice = target;
    if (other && !seat.skip.has(other.token) && (target === '*' || other.choice === '*' || other.choice === seat.id)) {
      if (!propose(other, seat)) return reply(409);
    } else { changed(); scan(); }
    return reply(200);
  }
  if (op === 'poll') {
    if (seat.view?.result && !seat.view.seq) return reply(200, seat.view);
    const ack = seq ?? 0;
    if (!Number.isSafeInteger(ack) || ack < 0 || ack > (seat.view?.seq ?? 0)) return reply(400);
    while (seat.frames.length && seat.frames[0].seq <= ack) seat.frames.shift();
    if (data.wait && !seat.sticker && !seat.frames.length && !seat.view?.result &&
        (seat.room || seat.cup || data.revision === revision)) await waitForChange(seat, res);
    if (res.destroyed) return;
    if (seat.declined) return reply(200,{removed:true});
    if (!sessions.has(token)) return reply(404);
    if (seat.offer || waiting(seat)) return reply(200, { lobby: lobby(seat) });
    const next = seat.view?.seq ? seat.frames[0] : seat.view;
    const frame = seat.room?.feed ? {...next, viewers:viewers(seat.room.feed)} : next;
    // Stickers wake the existing poll without consuming a turn or replaying a prompt.
    const pending = seat.sticker;
    delete seat.sticker;
    if (seat.room && pending?.expires > Date.now()) return reply(200, { ...frame, sticker: pending.id });
    return reply(200, frame);
  }
  if (op !== 'move') return reply(400);
  if (seat.room?.actor !== seat || seq !== seat.view.seq) return reply(409);
  const { kind, options } = seat.view.prompt;
  const valid = i => Number.isInteger(i) && i >= 0 && i < options.length;
  if (kind === 'setup-bench') {
    if (!Array.isArray(index) || index.length > 5 || new Set(index).size !== index.length || !index.every(valid)) return reply(400);
  } else if (!valid(index)) return reply(400);
  seat.room.actor = null;
  seat.room.worker.postMessage(index);
  return reply(200);
}

// Run NPC-only matches through the same engine, limiting concurrent workers.
const simulating=new Set();
export async function tournamentClock() {
  try {
    for(const g of await tickCup()) {
      if(simulating.size>=2 || simulating.has(g.id)) continue;
      const feed=openFeed(g.id,g.players,g.event,g.stage);
      const worker=new Worker(new URL('./match-worker.mjs',import.meta.url),{workerData:{simulate:true,broadcast:!!feed,decks:g.decks}});
      simulating.add(g.id);
      const timeout=setTimeout(()=>worker.terminate(),60000);
      worker.on('message',({score,result,boards})=>{
        for(const board of boards) recordFrame(feed,board);
        finishFeed(feed,result);
        try { reportGame(g.id,g.order,score,result); } catch(e) { console.error(e); }
      });
      worker.on('error',e=>console.error(e));
      worker.on('exit',()=>{clearTimeout(timeout);finishFeed(feed,'error');simulating.delete(g.id);});
    }
  } catch(e) { console.error(e); }
}
