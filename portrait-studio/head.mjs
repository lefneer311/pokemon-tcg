import assert from 'node:assert/strict';
import {planes} from './coat.mjs';
import {size,rgba,path,convert,frame} from './shirt.mjs';

const head=rgba(path('mira-fixed-head02'));
assert.equal(head.length,size*size*4);
// Remove the faint transparent wash outside the head, including over clothing.
for(let a=3;a<head.length;a+=4) if(head[a]<=3) head[a]=0;

// Trim the independent pigment to the throw of the chin on exposed neck.
const shadow=rgba(path('mira-fixed-shade'));
const {skin,front}=planes(false,false);
for(let x=0;x<size;x++){
  const dx=x-685;
  const edge=818-Math.hypot(26,dx*(dx<0?1.22:1.58));
  for(let y=0;y<size;y++){
    const a=4*(y*size+x)+3;
    const exposed=y>=625 && skin[a]>=245 && front[a]<8;
    const coverage=Math.min(1,Math.max(0,(edge-y+1)/2));
    shadow[a]=exposed?Math.round(shadow[a]*coverage*0.79):0;
  }
}
export function portrait(knit,outer){
  return {...planes(knit,outer),shadow,head};
}

export const outfits=[
  ['shirt',false,false,'review-02'],['vest',true,false,'vest-review-02'],
  ['coat-shirt',false,true,'coat-shirt-02'],['coat-vest',true,true,'coat-vest-02']
];

// Lower contour samples from the approved portrait, in native pixels.
for(const [x,y] of [[490,588],[545,643],[620,690],[705,723],[795,655],[850,547]]){
  let bottom=size-1;
  while(bottom>=0 && head[(bottom*size+x)*4+3]<128) bottom--;
  assert(Math.abs(bottom-y)<=8,'head landmark drift at '+x);
}

// The original fit passed a seam check despite a high crown and short shadow.
function inspectProfile(raw){
  const failures=[];
  const alpha=(x,y)=>raw[4*(y*size+x)+3];
  if(alpha(800,185)>127 || alpha(700,200)<128) failures.push('crown');
  if(alpha(538,640)>127 || alpha(545,635)<128) failures.push('jaw');
  if(raw[4*(780*size+685)]>200 || raw[4*(800*size+685)]<205) failures.push('shadow');
  return failures;
}
function checkJoin(raw){
  for(let y=610;y<=755;y++){
    for(let x=550;x<=748;x++){
      assert(raw[4*(y*size+x)+3]>=250,'neck gap');
    }
  }
}

for(const [name,knit,outer,id] of outfits){
  const stack=portrait(knit,outer);
  const png=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
    Buffer.concat(Object.values(stack)));
  const raw=convert(['png:-','-depth','8','rgba:-'],png);
  assert(raw.equals(rgba(path('mira-fixed-head02-'+name))),name+' changed');
  checkJoin(raw);
  assert.deepEqual(inspectProfile(raw),[]);
  assert.deepEqual(inspectProfile(rgba(path("mira-fixed-head-"+name))),["crown","jaw","shadow"]);
  const base=rgba(path('mira-fixed-'+id));
  for(let i=0;i<raw.length;i+=4){
    if(shadow[i+3]) assert(skin[i+3]>=245 && front[i+3]<8 && (stack.coat?.[i+3]??0)<8,'shadow leak');
    if(!head[i+3] && !shadow[i+3]) assert.equal(raw.readUInt32LE(i),base.readUInt32LE(i),'change outside head');
    else if(head[i+3]) assert(i<731*size*4,'head over lower neck');
  }
  const broken=Buffer.from(raw);
  broken[4*(690*size+620)+3]=0;
  assert.throws(()=>checkJoin(broken),/neck gap/);
}
console.log('Head landmarks, neck coverage and four outfit comparisons passed.');
