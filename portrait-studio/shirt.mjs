import {inspectFit,miraShirt} from './fit.mjs';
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
for(const id of Object.keys(pins)){
  const row=rows.find(r=>r.id===id);
  assert.equal(row.sha256,pins[id],id+' changed since registration');
  assert.equal(row.status,'approved');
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
  const a=4*i+3;
  assert.equal(front[a]+rear[a],source[a],"lossy source split");
}
const frame=['-size','1254x1254','-depth','8'];
const skin=rgba(base);
const sleeve=rgba(far);
const facing=rgba(path('mira-fixed-insert'));
const clamp=v=>Math.min(1,Math.max(0,v));
for(let i=0;i<mask.length;i++){
  const x=i%size,y=Math.floor(i/size),a=i*4+3;
  if(x>=700 && x<780 && y>=650 && y<735){rear[a]=0;front[a]=0;}
  if(x>=700 && x<810 && y>=735 && y<835){
    if(x<765){
      rear[a]=source[a];
      front[a]=0;
    }
  }
  if(y<821 || y>905 || x<740 || x>818)facing[a]=0;
  else {
    rear[a]=source[a];
    const cover=clamp((y-822)/10)*clamp((y-x-39)/20)*clamp((812-x)/5)*clamp((905-y)/14);
    front[a]=Math.round(front[a]*(1-cover));
  }
  // Transfer the outside edge to the complete sleeve at the cap intersection.
  if(y>=980 && x>=940 && x<1120){
    const weight=clamp((x-978-(y-1020)*0.12)/33)*clamp((y-1001)/32+(x-1000)/77);
    if(y>=1020 && x>=1030)front[a]=0;
    else if(sleeve[a]>250)front[a]=Math.round(front[a]*(1-weight));
  }
}
const stack=Buffer.concat([rear,facing,skin,sleeve,front]);
const result=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],stack);
assert(mask.equals(convert([path('mira-fixed-depth'),'-depth','8','gray:-'])), 'collar mask changed');
const review=rgba(path('mira-fixed-review-02'));
assert(review.equals(convert(['png:-','-depth','8','rgba:-'],result)), 'shirt assembly changed');
assert.deepEqual(inspectFit(review,skin,sleeve,miraShirt),{});
for(let i=0;i<mask.length;i++){
  const a=i*4+3;
  const x=i%size, y=Math.floor(i/size);
  // Collar turn exposes the trapezius inside the V. Neither arm enters it.
  const turn=x>=740 && x<=818 && y<=905;
  if(y>=850 && skin[a]>=128 && !mask[i] && !turn){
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

// Expose the exact checked planes to the offline studio exporters.
export const shirtLayers={rear,facing,skin,sleeve,front};
export {review, size, convert, rgba, path, frame};
