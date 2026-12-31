import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { story, battle, victory, entrant, settleMatch } from '../story.mjs';
import { route } from '../public/kanto.js';
import { defaults, cooldowns, recordWin, dailyBonus } from '../public/rematches.js';

process.env.STORY_DB=':memory:';
const server=createServer(story);
server.listen(0,'127.0.0.1');
await once(server,'listening');
const originalNow=Date.now;
let now=Date.UTC(2026,0,1,12);
Date.now=()=>now;
const player=async name=>{
  const headers={'Content-Type':'application/json'};
  async function request(op) {
    const res=await fetch('http://127.0.0.1:'+server.address().port,{
      method:'POST',headers,body:JSON.stringify({op,name,password:'test password'})
    });
    assert.equal(res.status,200);
    if (res.headers.has('set-cookie')) headers.cookie=res.headers.get('set-cookie').split(';')[0];
    return res.json();
  }
  await request('register');
  return {headers,request};
};
try {
  const user=await player('trainer'),other=await player('rival');
  const gyms=route.flatMap((r,i)=>r.badge?[i]:[]);
  const [a,b,c,d]=gyms;
  const play=i=>battle(user,'ash',i);
  const win=async i=>victory(await play(i));
  const blocked=i=>assert.rejects(play(i),/cooling down/);
  const state=async()=> (await user.request('profile')).rematches;
  for(let i=0;i<d;i++) assert.equal((await win(i)).daily,undefined);
  await play(a); // A superseded attempt never starts a cooldown.
  assert.equal((await win(a)).daily,75);
  await user.request('logout');
  await user.request('login');
  await blocked(a);
  await win(b);
  await win(c);
  assert.equal((await win(d)).coins,350); // Progression remains open.
  await blocked(d);
  await win(0);
  await win(0);
  await blocked(d);
  assert.equal((await state()).global.trainers.length,1);
  const entries=await Promise.all([other,user].map(p=>entrant(p,true,'ash')));
  const views=key=>['win','loss'].map(result=>({phase:'over',reason:{key},result}));
  settleMatch(entries,views('reason.concede'));
  assert.equal((await state()).leaders.Boulder.pvp,0);
  settleMatch(entries,views('reason.prizes'));
  assert.equal((await state()).leaders.Boulder.pvp,1);
  await blocked(d);
  await blocked(a);
  await win(1);
  assert.deepEqual((await state()).leaders,{});
  assert.equal((await win(a)).coins,245);
  await win(b);
  await win(c);
  now+=30*60000-1;
  await blocked(d);
  now++;
  await play(d);
  await blocked(a);
  now+=30*60000;
  assert.equal((await win(a)).coins,245);
  now+=10*3600000;
  await win(0);
  now=Date.UTC(2026,0,2);
  assert.equal((await win(0)).coins,135);
  assert.equal((await win(0)).coins,85);
  assert.equal((await win(a)).coins,320);

  const p={}, rules={...defaults,streak:1,gymWins:2,globalWins:1,gym:25};
  const reward={coins:245};
  recordWin(p,rules,'Boulder','gym',false,reward,now);
  assert.equal(reward.coins,270);
  recordWin(p,rules,'bird','legend',false,{coins:85},now);
  assert.equal(dailyBonus(p.rematches,rules,'bird','legend',now),0);
  assert.equal(cooldowns(p.rematches,rules,'Boulder',now).global.done,0);
  recordWin(p,rules,'one','trainer',true,{},now);
  assert.equal(cooldowns(p.rematches,rules,'Boulder',now).global,undefined);
  assert.equal(cooldowns(p.rematches,rules,'Boulder',now).leader.done,1);
  recordWin(p,rules,'two','trainer',false,{coins:85},now);
  assert.equal(cooldowns(p.rematches,rules,'Boulder',now).leader,undefined);
  console.log('Rematch locks, distinct trainers, PvP, time boundaries and UTC bonuses passed');
} finally {
  Date.now=originalNow;
  server.close();
}
