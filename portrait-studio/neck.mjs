import assert from 'node:assert/strict';
import {portrait,outfits} from './head.mjs';
import {size,rgba,path,convert,frame} from './shirt.mjs';
export {outfits};

const neck=rgba(path('mira-fixed-return'));
const rim=rgba(path('mira-fixed-shade'));
const clamp=v=>Math.max(0,Math.min(1,v));
for(let y=0;y<size;y++){
  const edge=784-0.2*(y-700)+0.005*Math.max(0,y-803)**2;
  const blend=clamp((846-y)/9);
  // Feather into the existing neck crease as the shirt closes.
  const depth=Math.max(0,y-770);
  const start=714+Math.min(30,depth*0.5);
  const width=Math.max(9,30-depth*0.4);
  for(let x=0;x<size;x++){
    const a=4*(y*size+x)+3;
    const cover=y>=654?blend*clamp((x-start)/width):0;
    rim[a]=Math.round(rim[a]*cover*clamp(edge+0.5-x));
    neck[a]=Math.round(neck[a]*cover*clamp(edge-1.2-x));
  }
}

export function fitted(knit,outer){
  const {stand,shadow,head,...body}=portrait(knit,outer);
  return {...body,rim,neck,shadow,head};
}

// Measure the exposed right edge, independently of the mask parameters.
function checkFit(raw,outer){
  const covered=(x,y)=>raw[4*(size*y+x)+3]>=128;
  for(const [y,target] of [[685,786],[700,783],[710,781]]){
    let x=size-1;
    while(x>=0 && !covered(x,y)) x--;
    assert(Math.abs(x-target)<=2,'far neck width');
  }
  if(outer){
    for(const [x,target] of [[790,717],[800,720],[820,726]]){
      let y=680;
      while(y<size && !covered(x,y)) y++;
      assert(Math.abs(y-target)<=2,'rear collar height');
    }
  }
}

for(const [name,knit,outer] of outfits){
  const stack=fitted(knit,outer);
  const png=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
    Buffer.concat(Object.values(stack)));
  const raw=convert(['png:-','-depth','8','rgba:-'],png);
  assert(raw.equals(rgba(path('mira-fixed-neck-'+name))),name+' fit changed');
  const prior=rgba(path('mira-fixed-head03-'+name));
  checkFit(raw,outer);
  assert.throws(()=>checkFit(prior,outer),/far neck width/);
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const i=4*(y*size+x);
      if(x<715 || x>879 || y<654 || y>845)
        assert.equal(raw.readUInt32LE(i),prior.readUInt32LE(i),'change beyond neck and stand');
      if(x>=730 && x<=775 && y>=650 && y<=730)
        assert(raw[i+3]>=245,'open neck seam');
    }
  }
}
console.log('Four neck fits match. Width, collar, seam and unchanged surroundings verified.');
