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
function frame(name,omit=false){
  const id='tavi-'+name;
  const ids=get(id).inputs.filter(i=>!omit||i!=='tavi-brows-rgba');
  const inputs={};
  for(const key of ids){
    const owner=/^tavi-(short|sweep)/.test(key)?'front':key.startsWith('tavi-braid')?'braid':key.startsWith('tavi-jacket')?'jacket':key.startsWith('tavi-tee')?'tee':key;
    (inputs[owner]??=[]).push([key,get(key).sha256]);
  }
  const rgba=pixels(ids);
  if(!omit) assert(rgba.equals(pixels([id])),name);
  return {inputs,rgba};
}
const [a,b,c,d,e]=['swept4','shortlook4','free4','cropfree4','plain4'].map(n=>frame(n));
const alpha=n=>pixels(['tavi-'+n+'-rgba']).filter((_,i)=>i%4===3);
const locked=alpha('protect');
const shirt=frame('shirt4'), form=frame('form3'), light=frame('light4');
for(const [zone,pairs] of [
  ['tee',[[form,shirt]]],
  ['jacket',[[shirt,e],[light,a]]],
  ['front',[[a,b],[c,d],[e,c],[e,d]]],
  ['braid',[[a,c],[b,d]]],
  ['brow',[[e,frame('plain4',true)],[a,frame('swept4',true)]]]
]){
  const mask=alpha(zone+'-zone').map((x,i)=>Number(x>0&&(["tee","jacket"].includes(zone)||!locked[i])));
  const check=(x,y)=>assertChange(x,y,mask,[zone==='brow'?'tavi-brows-rgba':zone]);
  for(const pair of pairs) console.log(zone,check(...pair));
  const broken={...a,rgba:Buffer.from(a.rgba)};
  broken.rgba[3]=255;
  assert.throws(()=>check(a,broken),/unexpected pixel/);
}

// The raised sweep must leave every pixel of both brows unobstructed.
const sweep=alpha('sweep4'), brows=alpha('brows');
assert(!brows.some((value,i)=>value && sweep[i]), 'sweep clips a brow');
