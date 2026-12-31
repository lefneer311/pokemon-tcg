import assert from 'node:assert/strict';
import {layers} from './vest.mjs';
import {size,frame,convert,rgba,path} from './shirt.mjs';

const stand=rgba(path('mira-fixed-stand'));
const lining=rgba(path('mira-facing-wash-01'));
const coat=rgba(path('mira-coat-wash-01'));
const {vest,...shirt}=layers;
for(let x=0;x<size;x++){
  // Continue the near rim behind the neck, rolling under the far wing.
  const dx=x-765;
  const top=690+0.19*dx+0.0036*Math.max(dx,0)**2;
  for(let y=0;y<size;y++){
    const a=4*(y*size+x)+3;
    const visible=x>=735 && x<885 && y<760;
    stand[a]=visible?Math.round(stand[a]*Math.min(1,Math.max(0,y+0.5-top))):0;
  }
}
for(let y=0;y<size;y++){
  for(let x=0;x<size;x++){
    const a=4*(y*size+x)+3;
    // End the return under the near wing and inside the solid neck.
    const near=x>=420 && x<565 && y>=638 && y<805;
    const far=x>=700 && x<780 && y>=718 && y<805;
    if(!near && !far) lining[a]=0;
    // The high tip of the far lapel passes behind the neck.
    if(x>720 && y<765) coat[a]=Math.round(coat[a]*(255-shirt.skin[a])/255);
  }
}
export function planes(knit,outer){
  const body=knit?layers:shirt;
  return outer?{stand,lining,...body,coat}:body;
}
// Composite the registered planes without transforming any layer.
function render(stack){
  return convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
    Buffer.concat(Object.values(stack)));
}

function checkRim(raw){
  function edge(x){
    for(let y=620;y<760;y++) if(raw[4*(size*y+x)+3]>=128) return y;
    throw Error('missing collar');
  }
  // Project the user-marked slope across the occluded span.
  for(const x of [780,785,790,795]){
    const projected=edge(500)+0.19*(x-500);
    assert(Math.abs(edge(x)-projected)<=5,'far collar drop at '+x);
  }
}
function checkCoverage(raw){
  for(let y=690;y<size;y++){
    let left=size, right=-1, count=0;
    for(let x=0;x<size;x++){
      if(raw[4*(size*y+x)+3]<128) continue;
      left=Math.min(left,x);
      right=x;
      count++;
    }
    assert(left<500 && right>750 && count===right-left+1,'coat gap on row '+y);
  }
}

for(const knit of [false,true]){
  for(const outer of [true,false]){
    const id=outer ? (knit?'coat-vest-02':'coat-shirt-02') : (knit?'vest-review-02':'review-02');
    const expected=rgba(path('mira-fixed-'+id));
    const raw=convert(['png:-','-depth','8','rgba:-'],render(planes(knit,outer)));
    assert(raw.equals(expected),id+' changed');
    if(!outer) continue;
    checkCoverage(raw);
    checkRim(raw);
    const previous=rgba(path('mira-fixed-'+id.slice(0,-3)));
    assert.throws(()=>checkRim(previous),/far collar drop/);
    const broken=Buffer.from(raw);
    broken[4*(size*731+757)+3]=0;
    assert.throws(()=>checkCoverage(broken),/coat gap on row 731/);
    for(let y=0;y<size;y++){
      for(let x=0;x<size;x++){
        const a=4*(size*y+x)+3;
        if(y<690 && x>=565 && (x<735 || y<685)) assert(Math.abs(raw[a]-shirt.skin[a])<=2,"jaw intrusion");
        if(x<735 || x>=885 || y<685 || y>=760)
          assert.equal(raw.readUInt32LE(a-3),previous.readUInt32LE(a-3),"change outside collar");
        if(y>=800 && (x<410 || x>1010))
          assert.equal(raw[a]>=128,coat[a]>=128,'outer shoulder moved');
      }
    }
  }
}
console.log('Both coat fits and both removals match. Collar and silhouette checks passed.');
