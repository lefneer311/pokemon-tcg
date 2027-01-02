import assert from 'node:assert/strict';
import { CARDS } from '../public/cards.js';
import { Game, Mon, canPay } from '../public/engine.js';
import { AIController, cpuRank } from '../public/ai.js';
import { rarity, setSizes, slotsFor, finish } from '../public/boosters.js';

const cards=Object.values(CARDS);
assert.equal(cards.length,758);
for (const [set,total] of Object.entries(setSizes)) {
  for (let n=1;n<=total;n++) {
    const c=CARDS[set+'-'+n];
    assert.ok(c && c.name && c.img && rarity(c),set+'-'+n);
    if (c.evolvesFrom) assert.ok(cards.some(x=>x.name===c.evolvesFrom),c.id);
    if (c.kind==='trainer') assert.ok(c.tkind,c.id);
  }
  const pool=cards.filter(c=>c.set===set);
  assert.ok(pool.some(c=>finish(c)==='Rare'));
  assert.ok(pool.some(c=>finish(c)==='Holo rare'));
  for (const [level,n] of Object.entries(slotsFor(set)))
    assert.ok(pool.filter(c=>rarity(c)===level).length>=n);
}
assert.equal(cards.filter(c=>c.set==='base1' && rarity(c)==='Rare').length,32);
assert.equal(finish(CARDS['base5-83']),'Secret rare');
assert.ok(canPay([CARDS['base5-17'].energyType],['Fire']));

let uid=0;
const copy=id=>({...CARDS[id],uid:++uid});
const mon=id=>new Mon(copy(id),1);
function table(id,heads) {
  const g=new Game({decks:['ash','ash'],controllers:[new AIController(),new AIController()]});
  g.turn=5; g.current=g.players[0]; g.first=g.current; g.phase='main';
  g.flip=async()=>heads;
  for (const p of g.players) {
    p.active=mon(p.idx?'base1-58':id);
    p.active.energy=['base1-98','base1-99','base1-100','base1-101','base1-102','base1-97'].map(copy);
    p.bench=[mon('base1-44'),mon('base1-46'),mon('base1-63')];
    p.bench[1].damage=10;
    p.prizes=p.deck.splice(0,6);
    p.hand=['base1-30','base1-4','base1-99','base1-91','base1-45','base1-46'].map(copy);
    p.discard=['base1-44','base1-91','base1-98','base1-100','base1-63'].map(copy);
  }
  return g;
}
function inventory(g) {
  return g.players.flatMap(p=>[...p.hand,...p.deck,...p.prizes,...p.discard,...p.lost,...(p.until.hiddenHand||[]),
    ...g.allMons(p).flatMap(m=>m.allCards())]).concat(g.stadium?[g.stadium.card]:[]).map(c=>c.uid).sort((a,b)=>a-b);
}
// Base Set Onix checks the final damage, without blocking attack effects.
for (const [id,index,damage] of [
  ['base1-63',0,0],  // Bubble still paralyzes
  ['base1-58',1,0],  // Thunder Jolt hits the threshold
  ['base1-7',1,40],  // Special Punch exceeds it
  ['base1-44',0,40], // Leech Seed doubles through Grass weakness
]) {
  const g=table('base1-56',true);
  const [p,q]=g.players;
  p.active.energy=['base1-97','base1-97'].map(copy);
  q.active=mon(id);
  q.active.energy=['base1-97','base1-97','base1-99','base1-99','base1-100','base1-102'].map(copy);
  await g.attack(p,1);
  await g.checkup(p);
  g.turn++;
  g.current=q;
  g.phase='main';
  await g.attack(q,index);
  assert.equal(p.active.damage,damage,'Harden against '+q.active.name);
  if(id==='base1-63') assert.ok(p.active.status.paralyzed);
  await g.checkup(q);
  assert.equal(p.active.effects.shield,undefined);
}

let moves=0;
for (const c of cards.filter(c=>c.kind==='pokemon')) {
  for (const heads of [true,false]) {
    for (let i=0;i<c.attacks.length;i++) {
      const g=table(c.id,heads),p=g.current;
      try {
        const before=inventory(g);
        cpuRank(g,p,g.legalActions(p));
        await g.attack(p,i);
        assert.deepEqual(inventory(g),before);
        for (const q of g.players) for (const m of g.allMons(q))
          assert.ok(Number.isFinite(m.damage) && m.damage>=0 && m.maxHp>0);
        moves++;
      } catch (e) { console.error(c.id,i,heads); throw e; }
    }
  }
}
console.log('Verified 758 printings and',moves,'attack resolutions');
for (const c of cards.filter(c=>c.extra)) {
  for (const heads of [false,true]) {
    const g=table(c.id==='gym2-115'?'gym2-83':'base1-44',heads),p=g.current;
    if (c.id==='base1-72') p.active.stack.push(copy('base1-30'));
    if (c.id==='gym1-105') p.hand=[];
    if (c.id==='gym1-111') p.hand=p.hand.filter(x=>x.kind!=='pokemon');
    if (c.id==='gym2-101') p.bench[0]=mon('gym1-69');
    if (c.id==='gym1-117') p.bench[0]=mon('gym2-93');
    if (c.id==='gym2-105') { p.bench[0]=mon('gym2-75'); p.bench[0].damage=10; }
    p.hand.push(copy(c.id));
    const act=g.legalActions(p).find(a=>a.card?.id===c.id);
    assert.ok(act,c.id);
    if (c.id==='base5-75') g.flip=async()=>false;
    const before=inventory(g);
    await g.perform(p,act);
    assert.deepEqual(inventory(g),before,c.id);
  }
}
console.log('New Trainer actions resolve and conserve cards');

for (const key of ['Damage Swap','Buzzap','Scram','Rain Dance']) {
  const g=table(cards.find(c=>c.powerKind===key).id,true);
  const p=g.current;
  const before=inventory(g);
  if (key==='Scram') {
    const top=p.active.card;
    p.active.damage=p.active.maxHp-10;
    await g.handleKOs();
    assert.ok(p.deck.includes(top));
  } else if (key==='Rain Dance') {
    p.flags.energy=true;
    p.hand.push(copy('base1-102'));
    assert.ok(g.legalActions(p).some(a=>a.kind==='energy' && a.target===p.active && a.card.energyType==='Water'));
    p.until.gas=g.turn;
    assert.ok(!g.legalActions(p).some(a=>a.kind==='energy'));
    continue;
  } else {
    const act=g.legalActions(p).find(a=>a.pkind===key);
    assert.ok(act,key);
    await g.perform(p,act);
    if (key==='Damage Swap') {
      assert.equal(p.bench[1].damage,0);
      assert.equal(g.allMons(p).reduce((sum,m)=>sum+m.damage,0),10);
    } else {
      const restored=Game.restore(JSON.parse(JSON.stringify(g.serialize())),{controllers:g.controllers,hooks:{}});
      const energy=restored.allMons(restored.players[0]).flatMap(m=>m.energy).find(c=>c.buzz);
      assert.equal(energy.provides,2);
    }
  }
  assert.deepEqual(inventory(g),before);
}

// Black Star cards use the same engine in campaign and custom matches.
for (const id of ['basep-8','basep-9']) {
  const g=table(id,true), p=g.current, d=g.opp(p).active;
  assert.equal(g.baseRange(p.active,d,p.active.card.attacks[0])[0],10*d.energy.length);
}
for (const id of ['basep-3','basep-14']) {
  const g=table(id,true), p=g.current;
  const n=p.active.energy.length;
  await g.attack(p,0);
  assert.equal(p.active.energy.length,n+2);
}
{
  const g=table('basep-31',true), p=g.current;
  const n=p.hand.length;
  await g.attack(p,0);
  assert.equal(p.hand.length,n+2);
}
{
  const g=table('basep-7',true), p=g.current;
  p.active.damage=20;
  await g.attack(p,0);
  assert.equal(p.active.damage,10);
}
