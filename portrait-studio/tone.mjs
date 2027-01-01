import assert from 'node:assert/strict';
import {fitted,outfits} from './neck.mjs';
import {size,rgba,path,convert,frame} from './shirt.mjs';
export {outfits};

const wash=rgba(path('mira-fixed-sienna'));
const original=fitted(false,false);
const {skin}=original;
const neck=Buffer.from(original.neck);
const rim=Buffer.from(original.rim);
const shadow=Buffer.from(original.shadow);
const clamp=x=>Math.max(0,Math.min(1,x));

// Source-atop masks preserve the exact coverage of each painted plane.
function glaze(dst,src,i,amount){
  const mask=amount*src[i+3]/255;
  for(let c=i;c<i+3;c++) dst[c]=Math.round(dst[c]*(1-mask)+src[c]*mask);
}
const pigment=rgba(path('mira-fixed-return'));
for(let i=0;i<size*size*4;i+=4){
  const coverage=neck[i+3]/255;
  if(coverage){
    // Keep the contour dark, but stop the rim bleeding through the feather.
    glaze(rim,pigment,i,clamp(coverage*3));
    glaze(neck,wash,i,0.16);
    glaze(rim,wash,i,0.16);
  }
  if(shadow[i+3]){
    // Less glaze where the underlying torso already carries a jaw shadow.
    const light=clamp((skin[i]-155)/65);
    glaze(shadow,wash,i,0.45+0.20*light);
    // The baked-in umber is redder than the light skin beneath the new wash.
    // Balance that underpainting with a little of the lighter return pigment.
    glaze(shadow,pigment,i,clamp((135-skin[i+1])/275));
  }
}

export function toned(knit,outer){
  return {...fitted(knit,outer),rim,neck,shadow};
}

// Average over the paper grain. Compare adjacent lit skin and the two
// sides of the old shadow boundary, away from ink and contact edges.
function spread(raw,x1,x2,y){
  function mean(x,c){
    let total=0;
    for(let row=y-4;row<=y+4;row++)
      for(let col=x-4;col<=x+4;col++) total+=raw[4*(row*size+col)+c];
    return total/81;
  }
  return Math.max(...[0,1,2].map(c=>Math.abs(mean(x1,c)-mean(x2,c))));
}

for(const [name,knit,outer] of outfits){
  const stack=toned(knit,outer);
  const png=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
    Buffer.concat(Object.values(stack)));
  const raw=convert(['png:-','-depth','8','rgba:-'],png);
  assert(raw.equals(rgba(path('mira-fixed-tone-'+name))),name+' tone changed');
  const prior=rgba(path('mira-fixed-neck-'+name));
  for(let i=0;i<raw.length;i+=4){
    assert.equal(raw[i+3],prior[i+3],'coverage changed');
    if(!rim[i+3] && !shadow[i+3] && !neck[i+3])
      assert.equal(raw.readUInt32LE(i),prior.readUInt32LE(i),'change outside shading');
  }
  for(const [left,right] of [[728,758],[672,700]]){
    assert(spread(prior,left,right,760)>6,'expected mismatch in prior fit');
    assert(spread(raw,left,right,760)<5,'visible pigment transition');
  }
}
console.log('Four tone reviews matched. Silhouette and skin transitions checked.');
