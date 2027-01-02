// Only allow-listed public board data crosses into a broadcast. No player
// views, prompts, raw logs, card UIDs, or private zone contents.
export function publicFrame(game,taken,attacks) {
  if(game.phase==='setup') return;
  function pokemon(m) {
    if(!m) return null;
    if(m.effects.secret) return {id:'hidden',name:'Face down'};
    return {id:m.card.id,name:m.card.name,hp:m.hpLeft,max:m.maxHp,energy:m.energy.length,
      status:['asleep','paralyzed','confused','poisoned','burned'].filter(k=>m.status[k])};
  }
  return {turn:game.turn,current:game.current?.idx,stadium:game.stadium?.card?.name,
    sides:game.players.map(p=>({deck:p.deck.length,prizes:p.prizes.length,discard:p.discard.length,
      discardTop:p.discard.at(-1)?.id,hand:p.hand.length,taken:taken[p.idx],
      active:pokemon(p.active),bench:p.bench.map(pokemon)})),
    attacks:attacks.splice(0).map(({p,atk})=>({p,atk}))};
}

const feeds=new Map();
let db;
export const settings={enabled:true,delay:15,limit:20};
export function initBroadcasts(conn) {
  db=conn;
  db.exec(`CREATE TABLE IF NOT EXISTS spectator_settings(id INTEGER PRIMARY KEY, config TEXT);
    CREATE TABLE IF NOT EXISTS replays(id TEXT PRIMARY KEY, event TEXT, available INTEGER, title TEXT, payload TEXT);
    CREATE INDEX IF NOT EXISTS replay_event ON replays(event,available)`);
  Object.assign(settings,JSON.parse(db.prepare('SELECT config FROM spectator_settings WHERE id=1').get()?.config||'{}'));
}
export function configure({enabled,delay,limit}) {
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
  if(t.doubleElimination) return t.rounds.flat().filter(g=>g.loser===seat).length<2;
  const round=t.rounds.length;
  const game=t.rounds.at(-1)?.find(g=>g.seats.includes(seat));
  // Both semifinalists advance. Gold and bronze are each a player's last match.
  return !!game && (game.winner==null || round===3 || (round<3 && game.winner===seat));
}

// Only advertise live rooms and recordings that actually exist. Old brackets
// and forfeits during setup can lack any public frames.
export function withBroadcasts(t) {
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

export function broadcasts(name,{op,id,event},checkEvent) {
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
