// Offline construction check. Pillow reads the registered RGBA exports unchanged.
import {assertChange,checkRegistry} from './check.mjs';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
checkRegistry(cwd,rows);
const get=id=>{
  const r=rows.find(r=>r.id===id);
  assert(r && r.status!=='rejected',id);
  return r;
};
function pixels(ids){
  return execFileSync('python3',['-c',`
from PIL import Image
import sys
a=Image.new("RGBA",(1024,1024))
for path in sys.argv[1:]:
    b=Image.open(path)
    assert b.size==a.size
    a.alpha_composite(b.convert("RGBA"))
sys.stdout.buffer.write(a.tobytes())`,...ids.map(id=>get(id).path)],{cwd,maxBuffer:5e6});
}
const ref=get('mira-forward-01');
assert.equal(ref.status,'approved');
assert.equal(ref.sha256,'e36a8e1000de92295f4f3a76a5e57e5e3d35fa887c5b43a9d9e64e4df2319f3b');
const groups={front:['wave','crop'],braid:['plait','tail','tie'],coat:['lining','coat','vest'],brow:['brows']};
function frame(name,omit=[]){
  const id='mf-'+name;
  const ids=get(id).inputs.filter(i=>!omit.includes(i.slice(3)));
  const inputs={};
  for(const key of ids){
    const part=key.slice(3);
    const owner=Object.keys(groups).find(k=>groups[k].includes(part))??part;
    (inputs[owner]??=[]).push([key,get(key).sha256]);
  }
  const rgba=pixels(ids);
  if(!omit.length)assert(rgba.equals(pixels([id])),name);
  return {inputs,rgba};
}
const mask=n=>pixels(['mf-'+n+'-mask']).filter((_,i)=>i%4===3);
const lock=mask('protect');
const [base,features,uniform,uncovered,m,s,b,c,overlay]=
  ['base','features','uniform','uncovered','matched','short','long','cross','overlay'].map(n=>frame(n));
for(const [zone,pairs] of [
  ['front',[[m,s],[b,c],[m,frame('matched',['wave'])],[s,frame('short',['crop'])]]],
  ['braid',[[m,b],[s,c]]],
  ['brow',[[m,frame('matched',['brows'])],[uncovered,frame('uncovered',['brows'])]]],
  ['coat',[[features,uniform]]]
]){
  const allowed=mask(zone).map((v,i)=>Number(v>0&&(zone==='coat'||!lock[i])));
  const check=(x,y)=>assertChange(x,y,allowed,[zone]);
  for(const pair of pairs)console.log(zone,check(...pair));
  const bad={...m,rgba:Buffer.from(m.rgba)};
  bad.rgba[3]=255;
  assert.throws(()=>check(m,bad),/unexpected pixel/);
}
assert.deepEqual(frame('features',['eyes','brows','nose','mouth']),base);
assert.deepEqual(frame('matched',['wave','nape']),uncovered);
assert.deepEqual(frame('uncovered',['near','far','drop']),uniform);
assert.deepEqual(frame('long',['plait','tail','tie']),m);
