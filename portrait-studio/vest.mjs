import {inspectVest} from './vest-fit.mjs';
import {shirtLayers,review,size,convert,rgba,path,frame} from './shirt.mjs';
import assert from 'node:assert/strict';

const knit=rgba(path('mira-fixed-knit08'));
const visible=Buffer.from(knit);
// Registration samples on the lower ink edge of each folded collar.
// Only the jersey's alpha changes. The cotton remains a complete layer.
const near=[[385,729],[423,748],[444,761],[458,765],[474,777],[488,792],
  [505,814],[525,844],[544,876],[554,889],[561,894],[566,889],[575,872],[620,823]];
const far=[[824,982],[843,929],[860,906],[876,925],[898,946],
  [918,959],[929,964]];
function hem(points,x){
  let y=0;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1], [c,d]=points[i];
    if(x>=Math.min(a,c)&&x<=Math.max(a,c))y=Math.max(y,b+(d-b)*(x-a)/(c-a));
  }
  return y;
}
for(let x=0;x<size;x++){
  const edge=Math.max(hem(near,x),hem(far,x));
  for(let y=0;y<size;y++){
    const a=(y*size+x)*4+3;
    const tip= y<=923 ? 916 : 916+0.34*(y-923);
    const outside=x>850 ? Math.min(1,Math.max(0,x-tip)) : 0;
    const exposed=Math.max(outside, Math.min(1,Math.max(0,y-edge)));
    visible[a]=Math.round(knit[a]*exposed*review[a]/255);
  }
}
assert.deepEqual(inspectVest(visible),[]);
export const layers={...shirtLayers,vest:visible};
const png=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],Buffer.concat(Object.values(layers)));
const expected=rgba(path('mira-fixed-vest-review-02'));
assert(expected.equals(convert(['png:-','-depth','8','rgba:-'],png)), 'vest changed');
const off=convert(['png:-','-depth','8','rgba:-'],convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
  Buffer.concat(Object.values(layers).slice(0,-1))));
assert(off.equals(review), 'vest removal changed approved shirt');
console.log('Native vest matches and removal restores approved shirt.');
