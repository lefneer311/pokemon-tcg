// Exercise release checks in an isolated temporary workspace with synthetic metadata.
import {mkdtempSync,cpSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const cwd=mkdtempSync('/tmp/portrait-check-'),base=cwd+'/trainers/test/';
cpSync('trainers/woodland',base,{recursive:true});
const put=(n,v)=>writeFileSync(base+n,JSON.stringify(v));
const run=(mode,expected)=>{
 const r=spawnSync(process.execPath,[resolve('production/validate.mjs'),'test',mode],{cwd,encoding:'utf8',env:{...process.env,MAGICK_THREAD_LIMIT:'1'}});
 assert.equal(r.status,expected,r.stderr+r.stdout);
 return r.stdout;
};
// The real master may already be approved. Exercise a missing decision only in the fixture.
put('approval.json',{...JSON.parse(readFileSync(base+'approval.json')),masterApproval:null});
assert.match(run('--promote',1),/Master approved · BLOCKED/);
assert(!existsSync(cwd+'/avatars'));
const a=JSON.parse(readFileSync(base+'approval.json'));
const sign=digest=>({approved:true,by:'fixture',date:'2000-01-01',digest,evidence:'synthetic'});
a.masterApproval=sign(a.masterSHA256);
put('approval.json',a);
const copy=(s,d)=>cpSync(base+s,base+d);
for(const n of ['foundation/head','foundation/outfit','layers/front-hair','layers/back-hair'])copy('layers/nose.png',n+'.png');
const stack=['foundation/head','foundation/outfit','layers/front-hair','layers/back-hair',...['near-eye','far-eye','near-brow','far-brow','nose','smile'].map(n=>'layers/'+n)].map(n=>n+'.png');
put('stack.json',stack);
assert.match(run('--review',1),/RGBA mismatch/);
console.log('Blocked incomplete release and mismatched composition');
put('stack.json',['layers/back-hair.png','foundation/anatomy.png',...stack.slice(2,-1)]);
const log=run('--review',1);
assert.match(log,/Missing independent evidence/);
assert.doesNotMatch(log,/RGBA mismatch/);
console.log('Independent anatomy requires source evidence even without a master match');
