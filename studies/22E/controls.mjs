import {validate,protectedAreas} from '../22D/contract.mjs';
import assert from 'node:assert/strict';
const data=Buffer.alloc(4194304);
const paint=(x,y)=>data[4*(y*1024+x)+3]=255;
paint(410,100);
validate('sweep',data);
for(const [x,y] of protectedAreas){
 paint(x,y);
 assert.throws(()=>validate('sweep',data),/contaminates/);
 data[4*(y*1024+x)+3]=0;
}
data.fill(0);
paint(504,228);
assert.throws(()=>validate('near-brow',data),/Incomplete/);
assert.throws(()=>validate('finish',data),/Unexpected/);
data.fill(0);
paint(862,946);
assert.throws(()=>validate('braid',data),/contaminates/);
