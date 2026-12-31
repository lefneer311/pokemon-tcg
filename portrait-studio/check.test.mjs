import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assertChange, checkRegistry, pilotCases} from './check.mjs';

test('108 distinct diagnostic selections including off states', () => {
  const states = pilotCases();
  assert.equal(new Set(states.map(c => JSON.stringify(c))).size, 108);
  assert.equal(states.filter(c => c.brows === 'off' && c['hair-front'] === 'sweep').length, 12);
  assert.throws(() => pilotCases({brows:['off','off']}), /duplicate state/);
});

function sample(t) {
  const root = mkdtempSync(join(tmpdir(), 'portrait-check-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  mkdirSync(join(root, 'assets'));
  const rows = ['guide','drawing'].map((id, i) => {
    const path = 'assets/' + id + '.txt';
    writeFileSync(join(root, path), id);
    return {id, path, notes:'synthetic test', status:'draft', origin:i ? 'derived' : 'new',
      inputs:i ? ['guide'] : [], sha256:createHash('sha256').update(id).digest('hex')};
  });
  return {root, rows};
}

test('registry accepts local lineage and rejects missing, changed or unregistered files', t => {
  const {root,rows} = sample(t);
  assert.equal(checkRegistry(root, rows), 2);
  assert.throws(() => checkRegistry(root, rows.slice(0,1)), /unregistered/);
  assert.throws(() => checkRegistry(root, [{...rows[0],path:'../other'}, rows[1]]), /non-studio/);
  writeFileSync(join(root, rows[1].path), 'replacement');
  assert.throws(() => checkRegistry(root, rows), /file changed/);
});

test('registry rejects symbolic links', {skip:process.platform === 'win32'}, t => {
  const {root, rows} = sample(t);
  symlinkSync('guide.txt', join(root, 'assets', 'alias'));
  assert.throws(() => checkRegistry(root, rows), /unsupported file or link/);
});

test('reject unknown origins, missing inputs, cycles and approval via drafts', t => {
  const {root, rows:[a,b]} = sample(t);
  assert.throws(() => checkRegistry(root, [{...a,origin:'import'},b]), /invalid origin/);
  assert.throws(() => checkRegistry(root, [a,{...b,inputs:['missing']}]), /missing input/);
  assert.throws(() => checkRegistry(root, [{...a,origin:'derived',inputs:['drawing']},b]), /input cycle/);
  assert.throws(() => checkRegistry(root, [{...a,status:'rejected'},b]), /rejected input/);
  assert.throws(() => checkRegistry(root, [a,{...b,status:'approved'}]), /missing approval/);
  assert.throws(() => checkRegistry(root, [a,{...b,status:'approved',approval:'test'}]), /unapproved input/);
});

const before = {inputs:{skin:'s1', jacket:'j1'}, rgba:[0,0,0,0, 30,40,50,255, 5,6,7,255]};
const after = {inputs:{...before.inputs,hair:'h1'}, rgba:[20,5,2,255, 30,40,50,255, 5,6,7,255]};
const toggle = frame => assertChange(before, frame, [1,0,0], ['hair']);

test('visible hair may change only the authorized region', () => {
  assert.equal(toggle(after), 1);
  for (const i of [4,8,11]) {
    const rgba = [...after.rgba];
    rgba[i]--;
    assert.throws(() => toggle({...after,rgba}), /unexpected pixel/);
  }
  assert.throws(() => toggle({...after,rgba:before.rgba}), /no visible change/);
});

test('unrelated source substitution fails even when pixels match', () => {
  assert.throws(() => toggle({...after,inputs:{}}), /missing owner trace/);
  for (const key of ['skin','jacket']) {
    assert.throws(() => toggle({...after,inputs:{...after.inputs,[key]:'other'}}), /changed input/);
  }
});

test('return to baseline ignores only invisible color', () => {
  const restored = {...before, rgba:[255,...before.rgba.slice(1)]};
  assert.equal(assertChange(before, restored, [0,0,0], [], {requireVisible:false}), 0);
  assert.throws(() => assertChange(before, after, [1], ['hair']), /dimensions/);
});
