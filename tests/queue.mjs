// Exercise the real lobby clock and session isolation on a private server.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {story} from '../story.mjs';
import {matchmaking} from '../matchmaking.mjs';

process.env.STORY_DB=':memory:';
const server=createServer((req,res)=>(req.url==='/story'?story:matchmaking)(req,res));
server.listen(0,'127.0.0.1');
await once(server,'listening');
const base='http://127.0.0.1:'+server.address().port;
async function trainer(name) {
  const headers={'content-type':'application/json'};
  async function post(path,params,status=200) {
    const response=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(params)});
    assert.equal(response.status,status,params.op);
    if (response.headers.has('set-cookie')) headers.cookie=response.headers.get('set-cookie').split(';')[0];
    return response.json();
  }
  await post('/story',{op:'register',name,password:'testing123'});
  const {token,lobby}=await post('/match',{op:'join',deck:'ash',story:true});
  const call=(op,fields,status)=>post('/match',{token,op,...fields},status);
  await call('select',{target:'*'});
  return {call,id:lobby.id,poll:async()=> (await call('poll')).lobby};
}

try {
  const a=await trainer('Ash'), b=await trainer('Misty');
  const first=(await a.poll()).offer;
  assert.equal(first.opponent,b.id);
  assert(first.remaining>19000 && first.remaining<=20000);
  assert.equal((await b.poll()).offer.id,first.id);
  const campaign=await a.call('story',{index:0,deck:'ash'});
  const opening=await a.call('poll',{...campaign,wait:true});
  assert.equal(opening.seq,1);
  await a.call('ready',{offer:first.id,accept:true});
  assert.equal((await a.poll()).offer.accepted,true);
  await b.call('preferences',{allow:true},409);
  const c=await trainer('Brock');
  assert.equal((await c.poll()).choice,'*');
  assert.deepEqual((await c.poll()).players,[]);
  const end=Date.now()+24000;
  let next;
  do {
    const {revision,offer}=await c.poll();
    if (offer) { next=offer; break; }
    await c.call('poll',{revision,wait:true});
  } while(Date.now()<end);
  assert.equal(next.opponent,a.id);
  assert.notEqual(next.id,first.id);
  assert.equal((await a.poll()).offer.accepted,false);
  assert.equal((await b.poll()).choice,'*');
  await b.call('ready',{offer:first.id,accept:true},409);
  assert.equal((await a.call('poll',campaign)).seq,opening.seq);
  await c.call('ready',{offer:next.id,accept:false});
  await c.call('poll',{},404);
  assert.equal((await a.poll()).choice,'*');
  const d=await trainer('Erika');
  const final=(await d.poll()).offer;
  await d.call('ready',{offer:final.id,accept:true});
  await a.call('ready',{offer:final.id,accept:true});
  assert.equal((await d.call('poll',{wait:true})).seq,1);
  await a.call('leave',campaign);
  for (const seat of [a,b,d]) await seat.call('leave');
  console.log('Story queue, expiry, rotation, stale response, decline and mutual acceptance passed');
} finally {
  server.close();
}
