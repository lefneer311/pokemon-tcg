import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {Worker} from 'node:worker_threads';
import {story,admin} from '../story.mjs';
import {matchmaking} from '../matchmaking.mjs';
import {publicFrame} from '../public/spectator-frame.js';
import {openFeed,recordFrame,finishFeed,viewers} from '../story.mjs';

process.env.STORY_DB=':memory:';
process.env.TCG_ADMIN_PASSWORD='spectator-test-password';
delete process.env.TCG_ADMIN_PASSWORD_HASH;
const server=createServer((req,res)=>({'/story':story,'/admin':admin,'/match':matchmaking}[req.url])(req,res));
server.listen(0,'127.0.0.1');
await once(server,'listening');
function client(path='story') {
  let cookie='';
  return async(op,fields={},status=200)=>{
    const r=await fetch('http://127.0.0.1:'+server.address().port+'/'+path,{
      method:'POST',headers:{'content-type':'application/json','X-TCG-Admin':'1',cookie},
      body:JSON.stringify({op,...fields})});
    cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie;
    const data=await r.json();
    assert.equal(r.status,status,op+' '+data.error);
    return data;
  };
}
const clock=Date.now;
try {
  const a=client(), b=client(), operator=client('admin'),match=client('match');
  await a('register',{name:'viewer1',password:'testing-password'});
  await b('register',{name:'viewer2',password:'testing-password'});
  await operator('login',{username:'admin',password:process.env.TCG_ADMIN_PASSWORD});
  const settings={enabled:true,delay:15,limit:1};
  await client('admin')('spectators',{settings},401);
  await operator('spectators',{settings:{...settings,delay:0}},400);
  await operator('spectators',{settings});
  const id='public-id',event='test-event';
  await client()('watch',{id},400);
  const feed=openFeed(id,[{label:'A'},{label:'B'}],event,'Finals');
  const hidden={effects:{secret:true},card:{id:'private'},stack:['private']};
  const side={discard:[{id:'private'},{id:'base1-97'}],deck:['private'],prizes:['private'],hand:['private'],active:hidden,bench:[],idx:0};
  const game={phase:'setup',players:[side,{...side,idx:1}],prompt:'private'};
  assert.equal(publicFrame(game,[0,0],[]),undefined);
  game.phase='main';
  const frame=publicFrame(game,[0,0],[{p:1,atk:'Tackle',card:'private'}]);
  assert(!JSON.stringify(frame).includes('private'));
  assert.equal(frame.sides[1].hand,1);
  assert.equal(frame.sides[1].prizes,1);
  assert.equal(frame.sides[1].discard,2);
  assert.equal(frame.sides[1].discardTop,'base1-97');
  let now=clock();
  Date.now=()=>now;
  recordFrame(feed,frame);
  now+=14999;
  assert.equal((await a('watch',{id})).board,undefined);
  assert.equal(viewers(feed),1);
  await b('watch',{id},400);
  await a('unwatch',{id});
  now++;
  assert.deepEqual((await b('watch',{id})).board.sides,frame.sides);
  await match('move',{token:id,seq:1,index:0},404);
  finishFeed(feed,'win');
  assert.equal((await b('watch',{id})).result,undefined);
  await a('replay',{id},400);
  now+=15000;
  assert.equal(viewers(feed),0);
  assert.equal((await a('watch',{id})).result,'win');
  assert.equal((await a('replays',{event}))[0].id,id);
  assert.equal((await a('replay',{id})).boards.length,1);
  Date.now=clock;
  for(const consent of [false,true]) {
    const p=await match('join',{deck:'ash'}), q=await match('join',{deck:'ash'});
    await match('select',{token:p.token,target:q.lobby.id,share:true});
    await match('select',{token:q.token,target:p.lobby.id,share:consent});
    const channels=await a('channels');
    assert.equal(channels.length,Number(consent));
    if(consent) {
      const stream=channels[0].id;
      await a('watch',{id:stream});
      let seq=0;
      for(let i=0;i<40;i++) {
        const [l,r]=await Promise.all([p,q].map(s=>match('poll',{token:s.token,seq,wait:true})));
        assert.equal(l.viewers,1);
        if(l.phase==='main') break;
        const prompt=l.prompt||r.prompt;
        seq=l.seq;
        await match('move',{token:l.prompt?p.token:q.token,seq,index:prompt.kind==='setup-bench'?[]:0});
      }
      Date.now=()=>clock()+16000;
      const live=await a('watch',{id:stream});
      assert(live.board.sides.every(s=>s.active && typeof s.deck==='number'));
      assert(!/prompt|deckKey|uid|token/.test(JSON.stringify(live)));
      Date.now=clock;
    }
    for(const s of [p,q]) await match('leave',{token:s.token});
  }
  const worker=new Worker(new URL('../match-worker.mjs',import.meta.url),{workerData:{simulate:true,broadcast:true,decks:['ash','ash']}});
  const [cpu]=await once(worker,'message');
  assert(cpu.boards.length>1);
  assert(cpu.boards.every(f=>f.sides.every(s=>Number.isInteger(s.hand))));
  await operator('spectators',{settings:{...settings,enabled:false}});
  await a('watch',{id},400);
  await a('replay',{id},400);
  console.log('Spectator privacy, consent, delay, limits, live seats, CPU playback and replay checks passed');
} finally {
  Date.now=clock;
  server.close();
}
