import {standings,stageNames,matchStatus,roundProgress,roundPoster,setPortraits} from '../public/cup-art.js';
const mountedGary='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVQI12P8z/CfgYGBiYGBgYGBAQAYEgICZji7GAAAAABJRU5ErkJggg==';
import {openFeed,finishFeed,recordFrame,stillCompeting} from '../story.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {Worker} from 'node:worker_threads';
import {story,admin,tickCup,reportGame} from '../story.mjs';
import {matchmaking} from '../matchmaking.mjs';
import {CARDS} from '../public/cards.js';
import {deckError} from '../public/kanto.js';
import {view,starters,schedule,create,enter,advanceEvent,decide} from '../public/tournaments.js';

assert.equal(starters.length,10);
for(const s of starters) {
  assert.equal(s.length,30);
  assert.equal(s.filter(k=>CARDS[k].stage===2).length,1);
}
const waiting={seats:[0,1],joined:[],score:[0,0]};
const ready={...waiting,joined:[1]};
const playing={...waiting,joined:[0,1],score:[2,3]};
const won={...playing,winner:0,reason:'Forfeit'};
assert.deepEqual([waiting,ready,playing,won].map(matchStatus),
  ['Waiting for players','Waiting for opponent','Playing','Forfeit']);
assert.equal(roundProgress(undefined),'Upcoming');
assert.equal(roundProgress([playing,won]),'1 of 2 complete');
assert.equal(roundProgress([won]),'Complete');
for(const round of [1,2,3,4]) {
  const t={phase:'Battle',rounds:Array.from({length:round},()=>[{seats:[0,1],winner:0}])};
  assert.equal(stillCompeting(t,0),round<4);
  assert.equal(stillCompeting(t,1),round===3);
}
const sample={mode:'Limited',roster:[{label:'Gary',bot:true},{label:'Brock',bot:true}],rounds:[[ready]]};
assert.match(roundPoster(sample,0),/Waiting for opponent/);
const friday=new Date(2026,0,2,17,30);
assert.equal(schedule(+friday-60000).start,+friday);
assert.equal(new Set([0,1,2].map(n=>schedule(+friday+7*n*86400000).mode)).size,3);
// Legacy events created before the update retain maximal human/CPU pairing even after an upset changes the field.
for(let count=1;count<=16;count++) {
  const t=create('Limited',10);
  delete t.doubleElimination;
  for(let i=0;i<count;i++) enter(t,'player'+i,{custom:[],decks:['ash'],coins:500},{deck:'ash',payment:'coins'});
  for(let n=0;n<3;n++) {
    advanceEvent(t,11,{});
    const games=t.rounds[n], ids=games.flatMap(g=>g.seats);
    assert.equal(new Set(ids).size,16>>n);
    const humans=ids.filter(i=>!t.players[i].bot).length;
    assert.equal(games.filter(g=>g.seats.every(i=>!t.players[i].bot)).length,Math.max(0,humans-games.length));
    for(const g of games) decide(g,g.seats.find(i=>!t.players[i].bot)??g.seats[0],'Victory');
  }
  advanceEvent(t,11,{});
  assert.deepEqual(t.rounds[3][0].seats,t.rounds[2].map(g=>g.winner));
  assert.deepEqual(t.rounds[3][1].seats,t.rounds[2].map(g=>g.loser));
}
for(const mode of ['Limited','Unlimited']) {
  const t=create(mode,10);
  for(let i=0;i<16;i++) enter(t,'trainer'+i,{decks:['ash'],custom:[],coins:500},{deck:'ash',payment:'coins'});
  const awards=[];
  const run=()=>advanceEvent(t,11,{credit:(p,e,n,c,a)=>awards.push([n,a])});
  run();
  const reset=mode==='Unlimited';
  for(let n=0;n<(reset?9:8);n++) {
    const games=t.rounds[n];
    assert.equal(games.length,[8,8,4,4,2,2,1,1,1][n]);
    assert.equal(new Set(games.flatMap(g=>g.seats)).size,2*games.length);
    for(const g of games) {
      for(const seat of g.seats) assert.ok(stillCompeting(t,seat));
      decide(g,g.seats[reset && n===7?1:0],'Victory');
    }
    if(n===7 && reset) {
      for(const seat of games[0].seats) assert.ok(stillCompeting(t,seat));
    }
    if(n===2) assert.ok(stillCompeting(t,t.rounds[1][0].winner));
    assert.equal(awards.length,0);
    run();
  }
  run();
  assert.equal(t.phase,'Finished');
  for(let i=0;i<16;i++) assert.equal(t.rounds.flat().filter(g=>g.loser===i).length,i===t.podium[0]?Number(reset):2);
  assert.equal(t.podium[2],t.rounds[6][0].loser);
  assert.deepEqual(awards,[[4000,mode+'1'],[2400,mode+'2'],[1600,mode+'3']]);
}
// Every supported large field, including non-power-of-two opening byes.
for(let size=24;size<=128;size+=8) for(const reset of [false,true]) {
  const t=create('Limited',10,size);
  const join=i=>enter(t,'trainer'+i,{decks:['ash'],custom:[],coins:500},{deck:'ash',payment:'coins'});
  for(let i=0;i<size;i++) join(i);
  assert.throws(()=>join(size),RangeError);
  const awards=[];
  const advance=()=>advanceEvent(t,11,{credit:p=>awards.push(p.name)});
  advance();
  const alive=new Set(t.players.map((_,i)=>i));
  assert.equal(t.byes.length,2**Math.ceil(Math.log2(size))-size);
  assert.equal(new Set([...t.byes,...t.rounds[0].flatMap(g=>g.seats)]).size,size);
  while(t.phase==='Battle') {
    const games=t.rounds.at(-1);
    assert.ok(t.rounds.length<=10);
    const seats=games.flatMap(g=>g.seats);
    assert.equal(new Set(seats).size,seats.length);
    for(const g of games) {
      for(const i of g.seats) assert.ok(alive.has(i));
      const winner=g.stage==='Grand final'?Number(reset):g.seats[0]%2;
      decide(g,g.seats[winner],'Victory');
      if(g.knockoutPlace || t.rounds.flat().filter(other=>other.loser===g.loser).length===2) alive.delete(g.loser);
      assert.equal(stillCompeting(t,g.loser),alive.has(g.loser));
    }
    if(games[0].knockoutPlace) assert.equal(alive.size,games[0].knockoutPlace-1);
    assert.equal(awards.length,0);
    advance();
  }
  assert.deepEqual([...alive],[t.podium[0]]);
  assert.equal(t.rounds.flat().length,size+2+Number(reset));
  assert.deepEqual(awards,t.podium.map(i=>t.players[i].name));
  const summary=view(t,null,11);
  assert.equal(stageNames(summary).length,t.rounds.length);
  const ranks=standings(summary);
  assert.deepEqual(ranks.slice(0,4).map(p=>p.place),[1,2,3,4]);
  assert.equal(ranks.filter(p=>p.place===5).length,4);
  assert.ok(ranks.every(p=>p.place));
}
{
  const t=create('Draft',10,40);
  enter(t,'drafter',{coins:800},{payment:'coins'});
  const step=()=>advanceEvent(t,t.end,{pack:()=>Array(11).fill('base1-44'),credit:()=>{}});
  step();
  assert.equal(new Set(t.players.map(p=>p.label)).size,40);
  step();
  const hands=t.players.map(p=>p.hand);
  step();
  t.players.forEach((p,i)=>assert.equal(p.hand,hands[(i+39)%40]));
  while(t.phase==='Draft') step();
  step();
  assert.equal(t.rounds[0].length,8);
  assert.equal(t.byes.length,24);
}
const dir=mkdtempSync(tmpdir()+'/cup-');
process.env.STORY_DB=dir+'/db';
delete process.env.TCG_ADMIN_PASSWORD_HASH;
process.env.TCG_ADMIN_PASSWORD='local-test-only-password';
const server=createServer((req,res)=>({'/story':story,'/admin':admin,'/match':matchmaking}[req.url])(req,res));
server.listen(0,'127.0.0.1');
await once(server,'listening');
const db=new DatabaseSync(process.env.STORY_DB);
function client(path) {
  let cookie='';
  return async(op,fields={},expected=200)=>{
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/'+(fields.path||path),{
      method:'POST',headers:{'content-type':'application/json','X-TCG-Admin':'1',cookie},
      body:JSON.stringify({op,...fields})});
    cookie=res.headers.get('set-cookie')?.split(';')[0]||cookie;
    const data=await res.json();
    assert.equal(res.status,expected,op+' '+data.error);
    return data;
  };
}
const state=()=>JSON.parse(db.prepare('SELECT state FROM cup').get().state);
const expire=async()=>{
  db.exec("UPDATE cup SET state=json_set(state,'$.end',0)");
  await tickCup();
};
try {
  const a=client('story'),b=client('story'),operator=client('admin');
  await a('register',{name:'Alex',password:'test-password'});
  await b('register',{name:'Beth',password:'test-password'});
  const {users}=await operator('login',{username:'admin',password:process.env.TCG_ADMIN_PASSWORD});
  for(const original of users) await operator('update',{original,name:original.name,username:original.name,password:'',coins:1000,suspended:false,
    tickets:{single:0,five:0,ten:0,deck:0,challenger:1}});
  setPortraits({Gary:mountedGary});
  await operator('cupCapacity',{capacity:20},400);
  await operator('startCup',{mode:'Draft',capacity:136},400);
  await operator('cupCapacity',{capacity:48});
  assert.equal((await operator('list')).cupCapacity,48);
  await operator('startCup',{mode:'Draft',capacity:16,minutes:0},400);
  await operator('startCup',{mode:'Draft',capacity:16,minutes:30});
  const alerts=()=>a('notices',{stadium:true}).then(x=>x.stadium);
  assert.equal((await alerts()).kind,'open');
  await operator('cupDesk',{enabled:'yes'},400);
  await operator('cupDesk',{enabled:false});
  assert.equal(await alerts(),undefined);
  assert.equal((await a('cupStatus')).calls[0].kind,'open');
  await operator('cupDesk',{enabled:true});
  for(const [minutes,kind] of [[15,'fifteen'],[5,'five']]) {
    const end=Date.now()+minutes*60000;
    db.prepare("UPDATE cup SET state=json_set(state,'$.end',?,'$.opened',?)").run(end,end-1800000);
    await tickCup();
    await tickCup();
    assert.equal((await alerts()).kind,kind);
  }
  assert.deepEqual((await a('cupStatus')).calls.map(x=>x.kind),['five','fifteen','open']);
  assert.equal((await a('cupStatus')).capacity,16);
  assert.equal((await a('cupStatus')).next.capacity,48);
  await operator('cupCapacity',{capacity:16});
  await operator('startCup',{mode:'Limited'},400);
  const event=state().id;
  await a('enterCup',{event,payment:'challenger'});
  await a('enterCup',{event,payment:'coins'},400);
  await b('enterCup',{event,payment:'coins'});
  assert.equal((await a('profile')).tickets.challenger,0);
  assert.equal((await b('profile')).coins,200);
  await expire();
  assert.equal(state().phase,'Study');
  assert.ok(state().players.some(p=>p.bot && p.label==='Gary'));
  await expire();
  await a('pickCard',{event,step:0,index:0});
  await a('pickCard',{event,step:0,index:1},400);
  assert.equal(state().step,0);
  await b('pickCard',{event,step:0,index:0});
  assert.equal(state().step,1);
  for(let i=1;i<44;i++) await expire();
  const t=state();
  for(const p of t.players) {
    assert.equal(p.picks.length,44);
    assert.ok(p.picks.every(k=>CARDS[k].kind!=='energy'));
    assert.equal(deckError(p.suggested,p.suggested,CARDS),undefined);
  }
  const me=await a('cupStatus');
  await a('buildCup',{event,list:{}},400);
  await a('buildCup',{event,list:me.suggested});
  await expire();
  const deck=(await a('profile')).custom[0];
  assert.deepEqual(deck.list,me.suggested);
  await a('delete',{id:deck.id},400);
  await a('save',{...deck},400);
  const want={kind:'coins',count:10};
  await a('postOffer',{deckId:deck.id,want},400);
  const bracket=state(), game=bracket.rounds[0].find(g=>g.seats.includes(me.seat));
  assert.equal((await a('cupStatus')).spectatingLocked,true);
  const feed=openFeed('test-watch',[{label:'A'},{label:'B'}],bracket.id,'Round 1');
  await a('watch',{id:feed.id},400);
  await b('watch',{id:feed.id},400);
  const spectator=client('story');
  await spectator('register',{name:'Casey',password:'test-password'});
  await spectator('watch',{id:feed.id});
  recordFrame(feed,{attacks:[]});
  finishFeed(feed,'win');
  db.exec("UPDATE replays SET available=0 WHERE id='test-watch'");
  await a('replays',{event:bracket.id},400);
  await a('replay',{id:feed.id},400);
  await spectator('replay',{id:feed.id});
  const order=[me.seat,game.seats.find(i=>i!==me.seat)];
  const worker=new Worker(new URL('../match-worker.mjs',import.meta.url),{workerData:{simulate:true,decks:order.map(i=>bracket.players[i].deck)}});
  const [result]=await once(worker,'message');
  assert.ok(result.result);
  reportGame(game.id,order,[3,1],null);
  const live=(await a('cupStatus')).rounds[0].find(g=>g.id===game.id);
  assert.equal(live.score[live.seats.indexOf(me.seat)],3);
  assert.equal(live.winner,undefined);
  await expire();
  assert.equal(state().rounds[0].find(g=>g.id===game.id).winner,me.seat);
  for(let i=1;i<8;i++) {
    const g=state().rounds[i].find(g=>g.seats.includes(me.seat));
    if(g) reportGame(g.id,g.seats,[0,0],g.seats[0]===me.seat?'win':'loss');
    if(state().phase==='Battle' && state().rounds.length===i+1) await expire();
  }
  assert.equal((await a('profile')).coins,2200);
  await a('title',{id:'Draft1'});
  await a('cupMonitor',{path:'admin'},401);
  const monitor=await operator('cupMonitor');
  assert.equal(monitor.phase,'Finished');
  assert.equal(monitor.standings[0].label,'Alex');
  assert.equal(monitor.humans,2);
  assert.ok(!JSON.stringify(monitor).includes('starter'));
  await client('story')('cupHistory',{},400);
  const archive=(await a('cupHistory')).items[0];
  assert.equal(archive.calls[0].kind,'podium');
  assert.equal(archive.calls.filter(x=>x.kind.startsWith('recap-')).length,state().rounds.length);
  for(const k of ['rules','draft','build','round-1']) assert(archive.calls.some(x=>x.kind===k));
  assert.equal(new Set(archive.calls.map(x=>x.kind)).size,archive.calls.length);
  assert(!JSON.stringify(archive.calls).includes('base1-'));
  assert.deepEqual(archive.placements.map(p=>p.place),[1,2,3,4,5,5,7,7,9,9,9,9,13,13,13,13]);
  assert.match(archive.small,/Podium/);
  setPortraits({}); // The original mount is no longer available.
  const {hires}=await a('cupImage',{id:event});
  assert.match(hires,/width="6040"/);
  assert.match(hires,/GRAND FINAL/);
  assert.match(hires,/LOWER FINAL/);
  assert.ok(hires.includes(mountedGary));
  await a('postOffer',{deckId:deck.id,want});
  const listing=async()=> (await a('profile',{board:true})).board.offers[0];
  await a('cancelOffer',{id:(await listing()).id});
  assert.deepEqual((await a('profile')).custom[0],deck);
  await a('postOffer',{deckId:deck.id,want});
  await b('acceptOffer',{id:(await listing()).id});
  assert.deepEqual((await b('profile')).custom.at(-1).list,deck.list);
  assert.equal((await a('profile')).custom.length,0);
  await operator('startCup',{mode:'Limited'});
  await a('enterCup',{event:state().id,payment:'coins',deck:'ash'});
  await expire();
  const {token}=await a('cup',{path:'match',game:(await a('cupStatus')).game});
  const view=await a('poll',{path:'match',token,wait:true});
  assert.equal(view.prompt.kind,'call');
  await a('leave',{token,path:'match'});
  assert.ok(state().rounds[0].some(g=>g.reason==='Forfeit'));
  assert.ok((await a('cupStatus')).spectatingLocked);
  if(state().rounds.length===1) await expire();
  const lower=state().rounds[1].find(g=>g.seats.some(i=>!state().players[i].bot));
  const human=lower.seats.find(i=>!state().players[i].bot);
  reportGame(lower.id,lower.seats,[0,0],lower.seats[0]===human?'loss':'win');
  assert.ok(!(await a('cupStatus')).spectatingLocked);
  await a('replays',{event:state().id});
  // Seed two adjacent seats to verify that private tournament games never
  // enter the public queue, and that both sides use their registered lists.
  while(state().phase==='Battle') await expire();
  await operator('startCup',{mode:'Unlimited'});
  await a('enterCup',{event:state().id,payment:'coins',deck:'ash'});
  const acquired=(await b('profile')).custom.at(-1);
  await b('enterCup',{event:state().id,payment:'challenger',deck:acquired.id});
  await b('delete',{id:acquired.id},400);
  await expire();
  assert.equal((await b('cupHistory')).items.length,2);
  assert.equal((await b('cupImage',{id:event})).hires,hires);
  const head=state();
  head.players.sort((x,y)=>Number(!!x.bot)-Number(!!y.bot));
  const duel=head.rounds[0][0];
  head.rounds[0].forEach((g,i)=>{
    g.seats=[2*i,2*i+1];
    g.joined=i?g.seats.slice():[];
  });
  db.prepare('UPDATE cup SET state=?').run(JSON.stringify(head));
  const join={path:'match',game:duel.id};
  const first=await a('cup',join);
  await a('cup',join,409);
  const second=await b('cup',join);
  const poll=seat=>({path:'match',token:seat.token,wait:true});
  const mine=await a('poll',poll(first)), other=await b('poll',poll(second));
  assert.equal(mine.equipment[0].key,'ash');
  assert.equal(other.equipment[0].title,acquired.name);
  assert.equal(other.opponent,'Alex the Draft Champion');
  assert.equal(other.equipment[1].key,undefined);
  await b('leave',poll(second));
  assert.equal((await a('poll',poll(first))).result,'left');
  await a('leave',poll(first));
  console.log('Tournament schedule, administration, drafts, matches, prizes, locks and deck trades passed');
} finally {server.close();db.close();rmSync(dir,{recursive:true});}
