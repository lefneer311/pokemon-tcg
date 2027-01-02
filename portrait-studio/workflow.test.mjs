import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {replay,registry,stages,score,weights} from './workflow.mjs';

const scores=Object.fromEntries(Object.keys(weights).map(key=>[key,90]));
function fixture(count=22){
  const files=new Map();
  const events=stages.slice(0,count).map(({stage,checks,slots})=>{
    const evidence={};
    for(const slot of slots){
      const id=['bare','doll'].includes(slot)?'doll':stage+slot;
      evidence[slot]={id,sha256:'fixture-'+id};
      files.set(id,evidence[slot].sha256);
    }
    return {stage,evidence,revision:'v1',change:'Synthetic test',minutes:1,attempts:1,
      answers:[...checks],technical:{by:'inspector',pass:true,finding:'test'},
      art:{by:'director',blind:true,pass:true,finding:'test',scores:{...scores}},
      human:{pass:true,revision:'v1',record:'fixture'},defects:[]};
  });
  return {events,files,run:()=>replay({mode:'production',doll:'doll',author:'maker',events},files)};
}

test('Lark replay keeps draft blocked before landmark registration',()=>{
  const audit=JSON.parse(readFileSync(new URL('lark-audit.json',import.meta.url)));
  const result=replay(audit,registry());
  assert.equal(result.next.stage,3);
  assert.equal(result.eligible,false);
  assert.equal(result.minutes,null);
});
test('complete sequence and scoring boundaries',()=>{
  const result=fixture().run();
  assert.equal(result.eligible,true);
  assert.equal(result.minutes,22);
  assert.equal(score({...scores,fit:89}).pass,false);
  assert.equal(score({...scores,face:100,style:100,gravity:79}).pass,false);
});
test('skip, stale evidence, missing answers, self review and missing approvals fail closed',()=>{
  for(const change of [
    e=>e.splice(2,1),e=>e[1].evidence.bare.sha256='changed',e=>e[3].answers.pop(),
    e=>delete e[4].evidence.closed,e=>e[4].art.by='maker',e=>e[5].art.blind=false,
    e=>delete e[4].human,e=>e[5].human.revision='old',e=>e[6].technical.pass=false
  ]){
    const {events,run}=fixture();
    change(events);
    assert.throws(run);
  }
});
test('late defects reopen earliest dependency and invalidate subsequent evidence',()=>{
  const {events,run}=fixture(14);
  events.at(-1).defects=[{kind:'iris',reason:'lid'}, {kind:'gaze',reason:'divergence'}];
  assert.equal(run().next.stage,3);
  events.push(events[2]);
  assert.throws(run,/new revision/);
  events[14]={...events[2],revision:'v2',human:undefined};
  assert.equal(run().next.stage,4);
});
test('human disagreement survives regression and high scores cannot override a veto',()=>{
  const {events,run}=fixture();
  events.at(-1).human.pass=false;
  events.at(-1).defects=[{kind:'drape',reason:'floating'}];
  assert.equal(run().history.at(-1).disagreement,true);
  assert.equal(run().next.stage,18);
});
test('authorized autonomous work needs independent decisions and cannot promote a draft',()=>{
  const {events,files}=fixture();
  for(const e of events)delete e.human;
  const draft={mode:'draft',author:'maker',doll:'doll',events};
  assert.throws(()=>replay(draft,files),/scope/);
  draft.authorization='synthetic draft exercise';
  const result=replay(draft,files);
  assert.equal(result.next,null);
  assert.equal(result.eligible,false);
  events[2].art.by='maker';
  assert.throws(()=>replay(draft,files),/independent/);
});
