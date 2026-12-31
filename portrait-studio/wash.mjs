// Read-only measurements on the original common canvas. No resampling or alignment.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {checkRegistry} from './check.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
checkRegistry(cwd,rows);
// Do not render rejected wardrobe combinations during the shirt review.
if(rows.find(row=>row.id==="mira-winter-wash-01")?.status==="rejected"){
  console.log("Historical wardrobe rejected. Running the fixed registration check.");
  await import("./shirt.mjs");
  process.exit(0);
}
const width=1254;
function alpha(id,status){
  const row=rows.find(r=>r.id===id);
  assert.equal(row.status,status);
  const bytes=execFileSync('convert',[row.path,'-alpha','extract','-depth','8','gray:-'],{cwd,maxBuffer:2e6});
  assert.equal(bytes.length,width*width);
  return y=>bytes.subarray(y*width,(y+1)*width);
}
const original=alpha('mira-forward-01','approved');
const coat=alpha('mira-coat-wash-01','approved');
const near=row=>row.findIndex(v=>v>=128);
const far=row=>row.findLastIndex(v=>v>=128);
for(let y=0;y<620;y++)assert.equal(near(coat(y)),-1);
for(let y=720;y<1254;y++)assert(coat(y).subarray(717,887).some(v=>v<5));
for(const [name,edge,start] of [['near',near,820],['far',far,740]]){
  const offsets=[];
  for(let y=start;y<1254;y++){
    const a=edge(original(y)),b=edge(coat(y));
    assert(a>=0&&b>=0);
    offsets.push(Math.abs(a-b));
  }
  offsets.sort((a,b)=>a-b);
  console.log(name,'rows',offsets.length,'median',offsets[Math.floor(offsets.length/2)],'p95',offsets[Math.floor(offsets.length*.95)],'max',offsets.at(-1));
}

// Verify each review image against its two unmodified sources, including alpha.
function pixels(...names){
  const paths=names.map(name=>rows.find(r=>r.id==='mira-'+name+'-wash-01').path);
  const input=execFileSync('convert',[...paths,'-background','none','-layers','flatten','PNG32:-'],{cwd,maxBuffer:7e6});
  return execFileSync('convert',['png:-','-depth','8','rgba:-'],{input,maxBuffer:7e6});
}
for(const [bottom,top,result] of [
  ['shirt','rib','inner'],['shirt','coat','unvested'],['inner','coat','dressed']
]){
  assert(pixels(bottom,top).equals(pixels(result)),result+' differs from native overlay');
}
const dressed=alpha('mira-dressed-wash-01','draft');
const rib=alpha('mira-rib-wash-01','approved');
for(let y=0;y<1000;y++)assert.equal(near(rib(y).subarray(820)),-1,'far collar overlap');
for(let y=820;y<width;y++){
  for(const edge of [near,far])assert.equal(edge(dressed(y)),edge(coat(y)),'shoulder row '+y);
}
console.log('Wardrobe overlays, far collar clearance and shoulder edges passed.');

// The approved coat wraps behind the exposed neck. Keep its original bytes.
const pathFor=name=>rows.find(r=>r.id==='mira-'+name+'-wash-01').path;
const front=execFileSync('convert',[pathFor('coat'),'(',pathFor('body'),pathFor('shirt'),
  '-compose','DstOut','-composite',')','-compose','DstOut','-composite','PNG32:-'],{cwd,maxBuffer:7e6});
assert(execFileSync('convert',['png:-','-depth','8','rgba:-'],{input:front,maxBuffer:7e6}).equals(execFileSync('convert',[pathFor('front'),'-depth','8','rgba:-'],{cwd,maxBuffer:7e6})));
const shirt=alpha('mira-shirt-wash-01','approved');
for(const [name,layers] of Object.entries({
  base:['body','shirt'],sweater:['body','shirt','rib'],
  jacket:['facing','body','shirt','front'],complete:['facing','body','shirt','rib','front']
})){
  assert(pixels(...layers).equals(pixels(name)),name+' overlay mismatch');
  const frame=alpha('mira-'+name+'-wash-01','draft');
  const garment=layers.includes('front')?coat:shirt;
  for(let y=820;y<width;y++){
    for(const edge of [near,far])assert.equal(edge(frame(y)),edge(garment(y)),name+' row '+y);
    assert(frame(y).subarray(575,y<860?800:850).every(a=>a>245),name+' neckline gap '+y);
  }
  if(garment===coat)for(let y=660;y<735;y++){
    assert(frame(y).subarray(455,560).every(a=>a>245),'rear collar gap '+y);
  }
}
console.log('Four torso assemblies, depth mask, sleeve edges and opening coverage passed.');
const anatomy=alpha('mira-torso-wash-01','approved');
const linen=alpha('mira-linen-wash-01','draft');
const shell=alpha('mira-overcoat-wash-01','draft');
for(const [name,stack] of Object.entries({
  plain:['under','torso','linen'],casual:['plain','pullover'],
  formal:['bridge','plain','overcoat'],winter:['bridge','plain','pullover','overcoat']
})){
  const frame=alpha('mira-'+name+'-wash-01','draft');
  const coated=stack.includes('overcoat');
  for(let y=coated?738:805;y<width;y++){
    const row=frame(y);
    assert(row.subarray(near(row),far(row)).every(v=>v>=128),name+' opening at '+y);
    if(y<850)continue;
    assert(near(linen(y))<near(anatomy(y))&&far(linen(y))>far(anatomy(y)),'arm at '+y);
    if(coated)for(const edge of [near,far])assert.equal(edge(row),edge(shell(y)),name+' sleeve '+y);
  }
  assert(pixels(...stack).equals(pixels(name)),name+' stack mismatch');
}
console.log('Fixed torso, sleeve clearance and four refit stacks passed.');
