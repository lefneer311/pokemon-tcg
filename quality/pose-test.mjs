import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posePlan} from '../production/pose-plan.mjs';
import {anatomyDigest,requireAnatomy} from '../production/anatomy.mjs';
const example=JSON.parse(readFileSync('brief.example.json'));
const root='trainers/woodland/';
const digest=anatomyDigest(root);
const testDecision={approved:true,digest,evidence:'test fixture only'};
assert.equal(requireAnatomy(root,testDecision),digest);
for(const decision of [undefined,{...testDecision,digest:'stale'},{...testDecision,approved:false}]){
  assert.throws(()=>requireAnatomy(root,decision),/Stage C/);
}
assert.match(posePlan({...example,stage:'foundation'}),/Native coordinates/);
for(const key of ['overlay.png','portrait.webp','anatomy.png']){
  assert.throws(()=>posePlan({...example,references:example.references.filter(f=>!f.endsWith(key))}),/Attach/);
}
const decision=JSON.parse(readFileSync(root+'approval.json')).foundationApproval;
for(const category of Object.keys(JSON.parse(readFileSync('quality/contracts.json')))){
  const plan=()=>posePlan({...example,category});
  if(decision?.approved)assert.match(plan(),/Upper arm L/);
  else assert.throws(plan,/Stage C requires/);
}
assert.throws(()=>posePlan({...example,category:'unknown'}),/Invalid component/);
console.log('Woodland anatomy',digest);
