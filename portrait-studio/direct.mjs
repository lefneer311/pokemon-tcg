import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const rows=JSON.parse(readFileSync(cwd+'assets.json'));
const asset=name=>rows.find(row=>row.id==='mira-fixed-'+name);
const inputs=[asset('skin'),asset('head03')];
const output=asset('direct');
assert.deepEqual(output.inputs,inputs.map(row=>row.id));
const run=(cmd,args,input)=>execFileSync(cmd,args,{cwd,input,maxBuffer:8000000});
for(const row of [...inputs,output]){
  assert.equal(run('identify',['-format','%wx%h',row.path]).toString(),'1254x1254');
}
const raw=files=>run('convert',[...files,'-depth','8','rgba:-']);
const png=run('convert',[inputs[0].path,inputs[1].path,'-compose','Over','-composite','PNG32:-']);
const expected=run('convert',['png:-','-depth','8','rgba:-'],png);
assert(expected.equals(raw([output.path])),'Direct assembly differs from unmasked source-over');
console.log('Verified native two-layer assembly.');
