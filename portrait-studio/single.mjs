import assert from 'node:assert/strict';
import {planes} from './coat.mjs';
import {size,rgba,path,convert,frame} from './shirt.mjs';

const head=rgba(path('mira-fixed-head03'));
const skin=rgba(path('mira-fixed-skin'));
const outline=planes(false,false).skin;
const front=Buffer.from(planes(false,false).front);
const rear=Buffer.from(planes(false,false).rear);
const coat=rgba(path('mira-coat-wash-01'));
const clamp=x=>Math.min(1,Math.max(0,x));

// The old torso supplies only the silhouette under the garments.
// The far contour follows the jaw, then turns into the shirt opening.
for(let y=0;y<size;y++){
  const edge=784-0.2*(y-700)+0.005*Math.max(0,y-803)**2;
  for(let x=0;x<size;x++){
    const a=4*(y*size+x)+3;
    if(head[a]<=3) head[a]=0;
    const far=x>=700 && y>=625 && y<846;
    const underJaw=x>=550 && x<700 && y>=625 && y<705;
    const mask=far?clamp(edge+0.5-x):underJaw?1:outline[a]/255;
    skin[a]=Math.round(skin[a]*mask);
    if(far && x>720){
      coat[a]=Math.round(coat[a]*(1-mask));
      if(x<=edge+2 && front[a]){
        front.copy(rear,a-3,a-3,a+1);
        front[a]=0;
      }
    }
  }
}

export const outfits=[
  ['shirt',false,false],['vest',true,false],
  ['coat-shirt',false,true],['coat-vest',true,true]
];
export function assemble(knit,outer,showHead=true){
  const {lining,facing,sleeve,vest}=planes(knit,outer);
  return {...(outer && {lining}),rear,facing,skin,sleeve,front,
    ...(knit && {vest}),...(outer && {coat}),...(showHead && {head})};
}

export function render(stack){
  const png=convert([...frame,'rgba:-','-background','none','-flatten','PNG32:-'],
    Buffer.concat(Object.values(stack)));
  return convert(['png:-','-depth','8','rgba:-'],png);
}

const source=rgba(path('mira-fixed-skin'));
function checkOwner(stack){
  const allowed=['lining','rear','facing','skin','sleeve','front','vest','coat','head'];
  assert.deepEqual(Object.keys(stack),allowed.filter(key=>key in stack),'unexpected plane');
  assert(stack.skin===skin);
  for(let i=0;i<skin.length;i+=4){
    if(skin[i+3]) assert((skin.readUInt32LE(i)&0xffffff)===(source.readUInt32LE(i)&0xffffff),
      'skin pigment changed');
  }
  // Sample the full neck join and the path through the open shirt.
  for(const [y0,y1,left,right] of [[675,710,570,778],[710,760,600,765],
    [760,820,665,757],[820,930,725,756],[930,990,770,790],[990,1050,785,810]]){
    for(let y=y0;y<y1;y++) for(let x=left;x<right;x++){
      const a=(y*size+x)*4+3;
      assert(skin[a]>240,'missing skin '+x+','+y);
      assert(front[a]<10 && (stack.coat?.[a]??0)<10,'collar crosses neck '+x+','+y);
    }
  }
}
for(const [name,knit,outer] of outfits){
  const stack=assemble(knit,outer);
  checkOwner(stack);
  assert.throws(()=>checkOwner({...stack,shadow:skin}),/unexpected plane/);
  const raw=render(stack);
  assert(raw.equals(rgba(path('mira-fixed-single-'+name))),name+' changed');
  for(let y=640;y<=845;y++){
    for(let x=550;x<750;x++) assert(raw[4*(y*size+x)+3]>=240,'jaw or collar gap');
  }
  for(const [x,y] of [[783,700],[781,710]]){
    assert(raw[4*(y*size+x)+3]>=128 && raw[4*(y*size+x+1)+3]<128,'neck width');
  }
}
console.log('One skin source, unchanged pigment, jaw and collar coverage, four native fits verified.');
