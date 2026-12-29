import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { story } from '../story.mjs';
import { CARDS } from '../public/cards.js';

const dir=mkdtempSync(join(tmpdir(),'trade-test-'));
process.env.STORY_DB=join(dir,'story.sqlite');
const server=createServer(story);
server.listen(0,'127.0.0.1');
await once(server,'listening');
const db=new DatabaseSync(process.env.STORY_DB);
const player=name=>{
  let cookie='';
  return async (op='profile',fields={},status=200)=>{
    const r=await fetch('http://127.0.0.1:'+server.address().port,{
      method:'POST',headers:{cookie,'content-type':'application/json'},
      body:JSON.stringify({name,password:'test-only-password',op,board:true,...fields})
    });
    const data=await r.json();
    assert.equal(r.status,status,op+' '+data.error);
    if(r.headers.has('set-cookie')) cookie=r.headers.get('set-cookie').split(';')[0];
    return data;
  };
};
try {
  const a=player('april'), b=player('basil'), c=player('cora');
  const ids=Object.keys(CARDS).filter(k=>CARDS[k].set==='base1').slice(0,12);
  const [id,other]=ids;
  const promo='basep-3';
  for (const [i,post] of [a,b,c].entries()) {
    const p=await post('register');
    for(const key of ids) p.owned[key]=40;
    if (!i) {p.promos=[promo];p.owned[promo]=8;}
    p.tickets={single:5,five:5,ten:5,deck:5};
    p.coins=500;
    db.prepare('UPDATE users SET profile=? WHERE name=?').run(JSON.stringify({...p,board:undefined,name:undefined}),p.name);
  }
  for (const post of [b,c]) await post('mark',{flag:'wishlist',id,on:true});
  assert.equal((await a()).board.demand[id],2);
  assert.equal((await b()).board.demand[id],1);
  const want={kind:'coins',count:75};
  const offer=(cards,request=want,status=200)=>a('postOffer',{cards,want:request},status);
  for (const cards of [{},{[id]:5},{[id]:0},{[id]:1.1},{unknown:1},Object.fromEntries(ids.map(k=>[k,1]))]) await offer(cards,want,400);
  for(const request of [{kind:'card',id:other,count:5},{kind:'coins',count:-1},{kind:'fake',count:2}]) await offer({[id]:1},request,400);
  await a('mark',{id,flag:'favorites',on:true});
  await offer({[id]:1},want,400);
  await a('mark',{id,flag:'favorites',on:false});
  const expensive=(await offer({[id]:1},{kind:'coins',count:501})).board.offers[0];
  await b('acceptOffer',expensive,400);
  assert.equal((await b()).coins,500);
  await a('cancelOffer',expensive);
  const posted=await offer(Object.fromEntries(ids.slice(0,10).map(k=>[k,4])));
  assert.equal(posted.owned[id],36);
  const listing=posted.board.offers[0];
  assert.ok(Math.abs(listing.expires-Date.now()-14*86400000)<5000);
  await a('acceptOffer',listing,400);
  await b('cancelOffer',listing,400);
  await a('logout');
  const race=await Promise.allSettled([b('acceptOffer',listing),c('acceptOffer',listing)]);
  assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
  assert.match(race.find(r=>r.status==='rejected').reason.message,/no longer available/);
  assert.equal((await b()).coins+(await c()).coins,925);
  assert.equal((await b()).owned[id]+(await c()).owned[id],84);
  const paid=await a('login');
  assert.equal(paid.coins,575);
  assert.deepEqual(paid.tradeNotices[0].want,want);
  assert.deepEqual(paid.tradeNotices[0].cards,listing.cards);
  assert.equal((await a('readTrade',listing)).tradeNotices.length,0);
  for (const kind of ['single','five','ten','deck','card']) {
    const trade=(await offer({[id]:1},{kind,id:other,count:4})).board.offers[0];
    const result=await b('acceptOffer',trade);
    if(kind==='card') assert.equal((await a()).owned[other],40);
    else {
      assert.equal(result.tickets[kind],1);
      assert.equal((await a()).tickets[kind],9);
    }
  }
  const blocked=(await offer({[promo]:1})).board.offers[0];
  await b('acceptOffer',blocked,400);
  assert.equal((await a('cancelOffer',blocked)).owned[promo],8);
  await b('postOffer',{cards:{[id]:1},want:{kind:'card',id:promo,count:1}},400);
  const expired=(await offer({[id]:3})).board.offers[0];
  db.prepare('UPDATE offers SET expires=0 WHERE id=?').run(expired.id);
  await c('acceptOffer',expired,400);
  assert.equal((await a()).owned[id],31);
  assert.equal((await a()).board.offers.length,0);
  console.log('Offline settlement, race, notifications, payments, wishlists, promo gates and expiry passed');
} finally {
  server.close();
  db.close();
  rmSync(dir,{recursive:true,force:true});
}
