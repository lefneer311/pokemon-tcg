import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posePlan} from '../production/pose-plan.mjs';
const example=JSON.parse(readFileSync('brief.example.json'));
for(const category of Object.keys(JSON.parse(readFileSync('quality/contracts.json')))){
  assert.match(posePlan({...example,category}),/Native coordinates/);
}
for(const key of ['overlay.png','portrait.webp','uncovered.png']){
  assert.throws(()=>posePlan({...example,references:example.references.filter(f=>!f.endsWith(key))}),/Attach/);
}
assert.throws(()=>posePlan({...example,category:'unknown'}),/Invalid component/);
