import assert from 'node:assert/strict';
import { tunes, playlist, advance } from '../public/soundtrack.js';

const all = Object.keys(tunes);
assert.equal(all.length, 13);
assert.equal(playlist().mode, 'default');
assert.deepEqual(playlist({songs:['unknown']}).songs, all);
const allowed = ['story','summit','grove','relay'];
const list = playlist({mode:'shuffle',songs:[...allowed,'story','missing']});
let previous;
for (let round=0; round<50; round++) {
  const seen = new Set();
  for (const _ of allowed) {
    const next = advance(list);
    assert.notEqual(next, previous);
    seen.add(next);
    previous = next;
  }
  assert.deepEqual(seen,new Set(allowed));
}
const one = playlist({mode:'shuffle',songs:['drift']});
assert.equal(advance(one),'drift');
assert.equal(advance(one),'drift');
console.log('Soundtrack selection and shuffle passed');
