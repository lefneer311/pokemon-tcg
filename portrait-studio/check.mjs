import {replay,registry} from "./workflow.mjs";
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const json = name => JSON.parse(readFileSync(join(here, name), 'utf8'));
const defined = s => typeof s === 'string' && s.trim().length > 0;
const catalog = json('catalog.json');

export function pilotCases(states = catalog.pilot) {
  let cases = [{}];
  for (const [key, values] of Object.entries(states)) {
    assert(Array.isArray(values) && values.length && values.every(defined), key);
    assert.equal(new Set(values).size, values.length, 'duplicate state in ' + key);
    cases = cases.flatMap(c => values.map(value => ({...c, [key]: value})));
  }
  return cases;
}

export function checkRegistry(root, rows) {
  assert(Array.isArray(rows), 'expected a list of studio files');
  // Enumerate local files first. No manifest path is used to read outside this set.
  const files = new Set();
  function scan(path) {
    for (const entry of readdirSync(join(root, path), {withFileTypes:true})) {
      const name = path + '/' + entry.name;
      if (entry.isDirectory()) scan(name);
      else {
        assert(entry.isFile(), 'unsupported file or link ' + name);
        files.add(name);
      }
    }
  }
  for (const entry of readdirSync(root, {withFileTypes:true})) {
    if (entry.name === 'assets') {
      assert(entry.isDirectory(), 'assets must be a local directory');
      scan('assets');
    } else if (entry.name === 'tools') {
      assert(entry.isDirectory(), 'expected tools directory');
      for (const tool of readdirSync(join(root, 'tools'), {withFileTypes:true})) {
        assert(tool.isFile() && /^(project_head\.py|krita_export\.py|krita_bridge\.py|fit_batch\.py|review_stacks\.py|support_fixture\.py|ren_matrix\.py|sol_check\.py|noa_fit_check\.py|batch_check\.py|krita\.sh|inspect_fit\.py|browser_check\.py|measure_contacts\.py|requirements\.txt)$/.test(tool.name), 'unexpected studio tool '+tool.name);
      }
    } else if (entry.name === 'reviews') {
      assert(entry.isDirectory(), 'expected reviews directory');
      for (const note of readdirSync(join(root, 'reviews'), {withFileTypes:true})) {
        assert(note.isFile() && note.name.endsWith('.md'), 'review artwork belongs in assets/');
      }
    } else {
      assert(entry.isFile() && /\.(md|json|mjs|html|css)$/.test(entry.name),
        'unexpected studio entry ' + entry.name + ' (keep art under assets/)');
    }
  }
  const byID = new Map();
  for (const r of rows) {
    assert(defined(r.id) && /^[a-z0-9-]+$/.test(r.id) && !byID.has(r.id), 'bad or duplicate ID ' + r.id);
    assert(files.delete(r.path), 'missing, duplicate or non-studio path ' + r.path);
    assert.equal(createHash('sha256').update(readFileSync(join(root, r.path))).digest('hex'),
      r.sha256, 'file changed ' + r.path);
    assert(defined(r.notes), 'missing origin notes for ' + r.id);
    assert(['draft','approved','rejected'].includes(r.status), 'unknown status ' + r.id);
    if (r.status === 'approved') assert(defined(r.approval), 'missing approval record ' + r.id);
    assert(Array.isArray(r.inputs) && new Set(r.inputs).size === r.inputs.length, 'bad inputs ' + r.id);
    assert((r.origin === 'new' && !r.inputs.length) || (r.origin === 'derived' && r.inputs.length),
      'invalid origin or missing lineage ' + r.id);
    byID.set(r.id, r);
  }
  assert.equal(files.size, 0, 'unregistered art ' + [...files].join(', '));
  const seen = new Set(), active = new Set();
  function visit(r) {
    if (seen.has(r.id)) return;
    assert(!active.has(r.id), 'input cycle ' + r.id);
    active.add(r.id);
    for (const id of r.inputs) {
      const input = byID.get(id);
      assert(input, 'missing input ' + id);
      if (r.status !== 'rejected') assert(input.status !== 'rejected', 'rejected input ' + id);
      if (r.status === 'approved') assert(input.status === 'approved', 'unapproved input ' + id);
      visit(input);
    }
    active.delete(r.id);
    seen.add(r.id);
  }
  for (const row of rows) visit(row);
  return rows.length;
}

// Frames are unscaled straight-alpha RGBA. Ignore color only when both pixels are invisible.
export function assertChange(before, after, allowedPixels, mutableOwners, {requireVisible = true} = {}) {
  const a = before.rgba, b = after.rgba;
  for (const frame of [before, after]) {
    assert(frame.inputs && Object.keys(frame.inputs).length, 'missing owner trace');
  }
  assert(allowedPixels.length > 0 && a.length === 4 * allowedPixels.length && b.length === a.length,
    'frame and mask dimensions disagree');
  const mutable = new Set(mutableOwners);
  const owners = new Set([...Object.keys(before.inputs), ...Object.keys(after.inputs)]);
  for (const key of owners) {
    if (!mutable.has(key)) assert.deepEqual(before.inputs[key], after.inputs[key], 'changed input ' + key);
  }
  let count = 0;
  for (let p = 0; p < allowedPixels.length; p++) {
    const i = 4 * p;
    assert(allowedPixels[p] === 0 || allowedPixels[p] === 1, 'expected binary mask');
    if (a[i+3] === b[i+3] && (!a[i+3] ||
        (a[i] === b[i] && a[i+1] === b[i+1] && a[i+2] === b[i+2]))) continue;
    assert(allowedPixels[p], 'unexpected pixel ' + p);
    count++;
  }
  if (requireVisible) assert(count > 0, 'no visible change');
  return count;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  assert.deepEqual(catalog.canvas, [1024, 1024]);
  assert.equal(new Set(catalog.views).size, 6);
  assert.equal(new Set(catalog.slots).size, 10);
  assert.deepEqual(catalog.choicesPerView, {min:5, max:10});
  assert.equal(pilotCases().length, 108);
  const count = checkRegistry(here, json('assets.json'));
  const audit=replay(json("lark-audit.json"),registry());
  console.log("Lark audit next stage",audit.next?.name);
  console.log('Studio registry:', count, 'file(s). Pilot:', pilotCases().length, 'planned states.');
  console.log('No rendering or artistic approval performed.');
}
