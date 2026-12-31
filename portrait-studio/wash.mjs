// Read-only measurements on the original common canvas. No resampling or alignment.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {checkRegistry} from './check.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
checkRegistry(cwd,rows);
const width=1254;
function alpha(id,status){
  const row=rows.find(r=>r.id===id);
  assert.equal(row.status,status);
  const bytes=execFileSync('convert',[row.path,'-alpha','extract','-depth','8','gray:-'],{cwd,maxBuffer:2e6});
  assert.equal(bytes.length,width*width);
  return y=>bytes.subarray(y*width,(y+1)*width);
}
const original=alpha('mira-forward-01','approved');
const coat=alpha('mira-coat-wash-01','draft');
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
