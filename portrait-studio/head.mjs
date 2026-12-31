import assert from 'node:assert/strict';
import {planes} from './coat.mjs';
import {size,rgba,path,convert,frame} from './shirt.mjs';

const head=rgba(path('mira-fixed-head'));
assert.equal(head.length,size*size*4);
// Remove the faint transparent wash outside the head, including over clothing.
for(let a=3;a<head.length;a+=4) if(head[a]<=3) head[a]=0;

export function portrait(knit,outer){
  return {...planes(knit,outer),head};
}

export const outfits=[
  ['shirt',false,false,'review-02'],['vest',true,false,'vest-review-02'],
  ['coat-shirt',false,true,'coat-shirt-02'],['coat-vest',true,true,'coat-vest-02']
];

// Lower contour samples from the approved portrait, in native pixels.
for(const [x,y] of [[490,588],[545,643],[620,690],[705,723],[795,655],[840,547]]){
  let bottom=size-1;
  while(bottom>=0 && head[(bottom*size+x)*4+3]<128) bottom--;
  assert(Math.abs(bottom-y)<=8,'head landmark drift at '+x);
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
  assert(raw.equals(rgba(path('mira-fixed-head-'+name))),name+' changed');
  checkJoin(raw);
  const base=rgba(path('mira-fixed-'+id));
  for(let i=0;i<raw.length;i+=4){
    if(!head[i+3]) assert.equal(raw.readUInt32LE(i),base.readUInt32LE(i),'change outside head');
    else assert(i<731*size*4,'head over lower neck');
  }
  const broken=Buffer.from(raw);
  broken[4*(690*size+620)+3]=0;
  assert.throws(()=>checkJoin(broken),/neck gap/);
}
console.log('Head landmarks, neck coverage and four outfit comparisons passed.');
