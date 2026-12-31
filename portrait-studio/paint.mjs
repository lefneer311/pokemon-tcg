// Offline Tavi proof. Python/Pillow handles PNG I/O only.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {checkRegistry,assertChange} from './check.mjs';
import assert from 'node:assert/strict';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
checkRegistry(cwd,rows);
const cache=new Map();
function load(id){
  const r=rows.find(r=>r.id===id);
  assert(r && r.status!=='rejected',id);
  if(!cache.has(id))cache.set(id,execFileSync('python3',['-c',`
from PIL import Image
import sys
im=Image.open(sys.argv[1])
assert im.size==(1024,1024)
sys.stdout.buffer.write(im.convert("RGBA").tobytes())`,r.path],{cwd,maxBuffer:5e6}));
  return {pixels:cache.get(id),sha256:r.sha256,id};
}
const revision=n=>['eyes','nose','mouth','contact'].includes(n)?n:n+'-b';
const depth=['rear','body','cotton','head','coat','contact','eyes','nose','mouth','brows','sweep'];
export const views={
  skin:['body','cotton','head'],
  brows:['body','cotton','head','brows'],
  full:depth.filter(n=>!['contact','sweep'].includes(n))
};
export function render(selected){
  const rgba=Buffer.alloc(1024*1024*4),inputs={},ids=[];
  for(const n of selected)assert(depth.includes(n),n);
  for(const n of depth){
    if(!selected.includes(n))continue;
    const {pixels:s,id,sha256}=load('p1-'+revision(n));
    ids.push(id);
    const owner=['rear','coat'].includes(n)?'jacket':n==='contact'?'sweep':n;
    (inputs[owner]??=[]).push([id,sha256]);
    for(let i=0;i<s.length;i+=4){
      const a=s[i+3];
      if(!a)continue;
      const b=rgba[i+3]*(255-a)/255;
      for(let k=i;k<i+3;k++)rgba[k]=Math.round((s[k]*a+rgba[k]*b)/(a+b));
      rgba[i+3]=Math.round(a+b);
    }
  }
  return {rgba,inputs,ids};
}
function verify(){
  const mask=n=>load('tavi-'+n+'-rgba').pixels.filter((_,i)=>i%4===3);
  const lock=mask('protect');
  const zone=n=>mask(n+'-zone').map((a,i)=>Number(a>0&&!lock[i]));
  for(const [name,base] of Object.entries(views)){
    const off=render(base),on=render([...base,'sweep']),cast=render([...base,'sweep','contact']);
    for(const [label,frame] of [['off',off],['on',on],['cast',cast]]){
      const id='p1-'+name+'-'+label+'-b';
      assert.deepEqual(rows.find(r=>r.id===id).inputs,frame.ids);
      const ref=load(id).pixels;
      let max=0;
      for(let i=0;i<ref.length;i++)max=Math.max(max,Math.abs(ref[i]-frame.rgba[i]));
      assert(max===0,id+' independent blend error '+max);
      assert.deepEqual(render([...frame.ids].reverse().map(i=>i.slice(3).replace(/-b$/,''))).rgba,frame.rgba);
      console.log(id,'max channel error',max);
    }
    console.log(name,'hair',assertChange(off,on,zone('front'),['sweep']),'shadow',assertChange(on,cast,zone('front'),['sweep']));
    assert.deepEqual(render(base),off);
  }
  for(const extra of [[],['sweep']]){
    console.log('brow',assertChange(render([...views.skin,...extra]),render([...views.brows,...extra]),zone('brow'),['brows']));
  }
  const a=render(views.full),bad={...a,rgba:Buffer.from(a.rgba)};
  bad.rgba[3]=255;
  assert.throws(()=>assertChange(a,bad,zone('front'),['sweep']),/unexpected pixel/);
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  if(!args.length)verify();
  else{
    const {rgba,inputs}=render(args);
    console.error(JSON.stringify(inputs));
    process.stdout.write(execFileSync('python3',['-c',`
from PIL import Image
import sys
Image.frombytes('RGBA',(1024,1024),sys.stdin.buffer.read()).save(sys.stdout.buffer,'PNG')`],{input:rgba,maxBuffer:5e6}));
  }
}
