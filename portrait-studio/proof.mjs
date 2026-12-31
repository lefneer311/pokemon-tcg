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
function frame(name,omit=''){
  const id='sol-'+name;
  const ids=get(id).inputs.filter(key=>key!=='sol-'+omit+'-rgba');
  const inputs={};
  for(const key of ids){
    const part=key.slice(4,-5);
    const owner=['short','sweep'].includes(part)?'front':
      ['plait','wrap','tail'].includes(part)?'braid':
      ['rear','jacket'].includes(part)?'jacket':part;
    (inputs[owner]??=[]).push([key,get(key).sha256]);
  }
  const rgba=pixels(ids);
  if(!omit) assert(rgba.equals(pixels([id])),name);
  return {inputs,rgba};
}
const [form,tee,clean,a,b,c,d]=['form','tee','clean','short-braid','sweep-braid','free','cropped'].map(n=>frame(n));
const mask=n=>pixels(['sol-'+n+'-zone-rgba']).filter((_,i)=>i%4===3);
const locked=mask('protect');
for(const [zone,pairs] of [
  ['front',[[a,b],[c,d],[clean,c],[clean,d]]],
  ['braid',[[a,d],[b,c]]],
  ['brow',[[clean,frame('clean','brows')],[b,frame('sweep-braid','brows')]]],
  ['jacket',[[tee,frame('clean','drops')]]]
]){
  const allowed=mask(zone).map((v,i)=>Number(v>0&&(zone==='jacket'||!locked[i])));
  const check=(x,y)=>assertChange(x,y,allowed,[zone==='brow'?'brows':zone]);
  for(const pair of pairs)console.log(zone,check(...pair));
  const bad={...b,rgba:Buffer.from(b.rgba)};
  bad.rgba[3]=255;
  assert.throws(()=>check(b,bad),/unexpected pixel/);
}
assert.deepEqual(frame('tee','cotton'),form);
assert.deepEqual(frame('sweep-braid'),b);
