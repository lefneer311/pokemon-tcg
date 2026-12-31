import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { story, entrant, settleMatch } from '../story.mjs';
import { matchmaking } from '../matchmaking.mjs';
import { award, season, tracks, rotation, skins, premium, coinArt, backArt } from '../public/league.js';

process.env.STORY_DB=':memory:';
const server=createServer((req,res)=>(req.url==='/story'?story:matchmaking)(req,res));
server.listen(0,'127.0.0.1');
await once(server,'listening');
const player = name => {
  const headers={'Content-Type':'application/json'};
  async function post(path,op,fields={},status=200) {
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/'+path,{
      method:'POST',headers,body:JSON.stringify({op,...fields})});
    if (res.headers.has('set-cookie')) headers.cookie=res.headers.get('set-cookie').split(';')[0];
    const body=await res.json();
    assert.equal(res.status,status,op+' '+JSON.stringify(body).slice(0,120));
    return body;
  }
  const account=(...args)=>post('story',...args);
  const match=(...args)=>post('match',...args);
  return {account,match,headers,register:()=>account('register',{name,password:'testing123'}),profile:()=>account('profile')};
};
const players=[player('Red'),player('Blue')];
const join={story:true,deck:'ash'};
async function pair() {
  const seats=[];
  for (const p of players) {
    const {token}=await p.match('join',join);
    const send=(op,fields)=>p.match(op,{token,...fields});
    seats.push(send);
    await send('select',{target:'*'});
  }
  const {offer}=(await seats[0]('poll')).lobby;
  for (const send of seats) await send('ready',{offer:offer.id,accept:true});
  return seats;
}
try {
  const [red,blue]=players;
  await red.match('join',join,400);
  for (const p of players) await p.register();
  await red.account('style',{kind:'coin',style:'mint'},400);
  await red.account('award',{wins:20},400);
  const left=await pair();
  await left[0]('poll',{wait:true});
  await left[0]('leave');
  assert.equal((await left[1]('poll')).result,'left');
  for (const p of players) {
    const profile=await p.profile();
    assert.equal(profile.coins,0);
    assert.equal(profile.monthly.played,0);
  }
  // Play through a real deck-out, then poll the final frames twice.
  const seats=await pair();
  let final;
  for (let seq=0;seq<250;seq++) {
    const views=await Promise.all(seats.map(send=>send('poll',{seq,wait:true})));
    if (views[0].result) {
      final=views;
      for (const send of seats) await send('poll',{seq});
      break;
    }
    const actor=views.findIndex(v=>v.prompt);
    const {kind,options}=views[actor].prompt;
    const index=kind==='setup-bench'?[]:Math.max(0,options.findIndex(x=>x.label?.key==='act.end'));
    await seats[actor]('move',{seq:views[actor].seq,index});
  }
  assert.ok(final);
  const winner=final.findIndex(v=>v.result==='win');
  const champ=players[winner], loser=players[1-winner];
  assert.equal(final[winner].reward.coins,245+40);
  assert.equal((await loser.profile()).coins,120+40);
  assert.equal((await loser.profile()).monthly.wins,0);
  assert.deepEqual((await champ.profile()).tickets,{single:1});
  const a=await entrant(champ,true,'ash'), b=await entrant(loser,true,'ash');
  const result=()=>['win','loss'].map(result=>({phase:'over',result,reason:{key:'reason.prizes'}}));
  settleMatch([a,a],result());
  settleMatch([a,b],[{result:'left'},{result:'win'}]);
  assert.equal((await champ.profile()).monthly.played,1);
  const coins={2:60,10:200,15:320};
  const boosters={2:1,5:3,7:2,8:4,10:6,12:4};
  for (let i=2;i<=20;i++) {
    const before=await champ.profile();
    const views=result();
    settleMatch([a,b],views);
    const after=await champ.profile();
    assert.equal(after.coins-before.coins,245+(coins[i]||0));
    assert.equal(after.tickets.single-before.tickets.single,boosters[i]||0);
    assert.equal((after.tickets.deck||0)-(before.tickets.deck||0),Number(i===7 || i===12));
    if (i===7 || i===12) assert.ok(views[0].reward.bonuses.includes('Preconstructed deck token + '+boosters[i]+' booster tokens'));
  }
  const profile=await champ.profile();
  assert.deepEqual(profile.tickets,{single:21,deck:2,ten:1});
  assert.equal(profile.monthly.wins,20);
  assert.equal((await loser.profile()).monthly.played,20);
  const redeem={ticket:'ten',id:'base1',count:10};
  await champ.account('pack',{...redeem,id:'base3'},400);
  await champ.account('pack',{...redeem,count:36},400);
  await champ.account('deck',{id:'zap',ticket:'ten'},400);
  const opened=await champ.account('pack',redeem);
  assert.equal(opened.reward.cards.length,110);
  assert.equal(opened.coins,profile.coins);
  await champ.account('pack',redeem,400);
  const deck=await champ.account('deck',{id:'zap',ticket:'deck'});
  assert.ok(deck.decks.includes('zap'));
  assert.equal(deck.coins,profile.coins);
  assert.equal(deck.tickets.deck,1);
  assert.equal(deck.tickets.single,21);
  const single=await champ.account('pack',{ticket:'single',id:'base1'});
  assert.equal(single.tickets.single,20);
  assert.equal(single.tickets.deck,1);
  assert.equal(single.coins,profile.coins);
  const {mid,early}=rotation(profile.monthly.month);
  assert.equal((await champ.account('style',{kind:'coin',style:mid})).styles.coin,mid);
  await champ.account('design',{id:early},400);
  const purchase=await champ.account('design',{id:rotation(profile.monthly.month).late,cost:0});
  assert.equal(purchase.coins,profile.coins-1500);
  const current=rotation(profile.monthly.month);
  await champ.account('design',{id:current.late},400);
  await champ.account('design',{id:'boulder-coin'},400);
  assert.ok(purchase.monthly.priorStyles.includes(current.late));
  const legacy={monthly:{month:'2026-01',played:12,wins:0},styles:{unlocked:['mint','ocean']}};
  season(legacy,'2026-01');
  assert.deepEqual(legacy.styles.unlocked,['mint','ocean',rotation('2026-01').early,rotation('2026-01').mid]);
  const mixed=result();
  settleMatch([a,{...b,story:false}],mixed);
  assert.equal(mixed[0].reward.coins,245);
  assert.equal(mixed[1].reward,undefined);
  assert.equal((await loser.profile()).monthly.played,20);
  const sample={coins:0};
  for (let i=1;i<=41;i++) {
    const receipt=award(sample,'draw','2026-12');
    assert.equal(receipt.bonuses.length,tracks.played.some(([n])=>n===i)?1:0);
  }
  assert.equal(sample.styles.unlocked.length,4);
  award(sample,'win','2026-12');
  season(sample,'2027-01');
  assert.deepEqual(sample.monthly,{month:'2027-01',played:0,wins:0,priorStyles:sample.styles.unlocked});
  sample.styles.unlocked.push(rotation('2029-01').early);
  season(sample,'2029-01');
  for (let i=0;i<4;i++) award(sample,'loss','2029-01');
  assert.deepEqual(award(sample,'loss','2029-01').bonuses,['60 coins']);
  assert.equal(sample.tickets.single,1);
  assert.equal(sample.styles.unlocked.length,5);
  assert.equal(new Set(premium.map(x=>coinArt(x.coin))).size,40);
  assert.equal(new Set(premium.map(x=>backArt(x.back))).size,40);
  const mids=[], tops=[], coinIds=new Set(), backs=new Set();
  for(let i=0;i<60;i++) {
    const month=new Date(Date.UTC(2026,i,1)).toISOString().slice(0,7);
    const {mid,top,early,late}=rotation(month);
    backs.add(early).add(late);
    if(i%3===2) {
      assert.ok([mid,top].every(id=>coinArt(id)));
      coinIds.add(mid).add(top);
    } else if(i<12) {
      assert.notEqual(mid,top);
      mids.push(skins[mid].badge);
      tops.push(skins[top].badge);
    }
    const player={coins:0};
    for(let j=0;j<40;j++) award(player,'loss',month);
    assert.deepEqual(player.styles.unlocked,[early,mid,late,top]);
  }
  assert.equal(coinIds.size,40);
  assert.equal(backs.size,40);
  assert.equal(new Set(mids).size,8);
  assert.deepEqual(mids.sort(),tops.sort());
  console.log('PvP settlement, disconnects, milestones, rollover and token redemption passed');
} finally { server.close(); }
