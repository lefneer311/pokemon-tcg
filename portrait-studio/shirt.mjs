import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {checkRegistry} from './check.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
checkRegistry(cwd,rows);
const size=1254;
const convert=(args,input)=>execFileSync('convert',args,{cwd,input,maxBuffer:8e6});
function path(id){
  const row=rows.find(r=>r.id===id);
  assert(row && row.status!=='rejected');
  return row.path;
}
const base=path('mira-torso-wash-01');
const pins=JSON.parse(readFileSync(cwd+'registration.json'));
for(const id of ['mira-forward-01','mira-coat-wash-01','mira-torso-wash-01','mira-fixed-batiste','mira-fixed-far']){
  const row=rows.find(r=>r.id===id);
  assert.equal(row.sha256,pins[id],id+' changed since registration');
  if(!id.startsWith('mira-fixed-'))assert.equal(row.status,'approved');
  const dimensions=execFileSync('identify',['-format','%wx%h',path(id)],{cwd,encoding:'utf8'});
  assert.equal(dimensions,'1254x1254',id);
}
const shirt=path('mira-fixed-batiste');
const far=path('mira-fixed-far');
const rgba=file=>convert([file,'-depth','8','rgba:-']);
const source=rgba(shirt);
const mask=Buffer.alloc(size*size);
// Select the connected dark lining inside the collar. Only depth changes.
const queue=[size*800+700];
while(queue.length){
  const i=queue.pop();
  if(mask[i] || source[4*i+3]<128 || source[4*i]>123)continue;
  mask[i]=255;
  queue.push(i-1,i+1,i-size,i+size);
}
// Put the complete rolled rear rim behind the neck, including its pale piping.
for(let x=532;x<770;x++){
  let i=650*size+x;
  while(i<760*size && !mask[i])i+=size;
  if(mask[i])for(;i>650*size;i-=size)mask[i]=255;
}

// Split only alpha. Both depth planes keep the original RGB at the original pixel.
const rear=Buffer.from(source);
const front=Buffer.from(source);
for(let i=0;i<mask.length;i++){
  (mask[i]?front:rear)[4*i+3]=0;
}
const frame=['-size','1254x1254','-depth','8'];
const stack=Buffer.concat([rear,rgba(base),rgba(far),front]);
const result=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],stack);
assert(mask.equals(convert([path('mira-fixed-depth'),'-depth','8','gray:-'])), 'collar mask changed');
const review=rgba(path('mira-fixed-review'));
assert(review.equals(convert(['png:-','-depth','8','rgba:-'],result)), 'shirt assembly changed');
const skin=rgba(base);
const sleeve=rgba(far);
for(let i=0;i<mask.length;i++){
  const a=i*4+3;
  assert.equal(front[a]+rear[a],source[a],'split must preserve source alpha');
  if(i>=size*850 && skin[a]>=128 && !mask[i]){
    assert(front[a]>=128 || sleeve[a]>=128,'uncovered arm at '+i%size+','+Math.floor(i/size));
  }
  if(i<size*660)assert.equal(review[a]>=128,skin[a]>=128,'neck changed above collar');
}
for(let y=775;y<size;y++){
  for(let x=550;x<=(y<850?755:800);x++){
    assert(review[(y*size+x)*4+3]>=128,'neckline gap at '+x+','+y);
  }
}
console.log('Native shirt review matches. Collar mask, arm coverage and neck checks passed.');
