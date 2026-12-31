import { tunes } from '../public/soundtrack.js';
// Run against a started deployment or docker compose -f compose.local.yaml up --build -d --wait
import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:30878/';
async function get(path) {
  const r = await fetch(new URL(path, base));
  assert.equal(r.status, 200, path);
  if (path.endsWith('.js')) assert.match(r.headers.get('content-type'), /javascript/);
  return r.text();
}

const page = await get('/');
assert.match(page, /name="tcg-build" content="web"/);
assert.match(page, /src="ui.js"/);
for (const path of ['ui.js', 'api.js', 'cards.js', 'engine.js', 'style.css', 'vendor/fonts.css']) {
  assert.ok((await get(path)).length);
}
const themes = new Set();
for (const name of Object.keys(tunes)) {
  const response = await fetch(new URL('/play/audio/' + name + '.mp3', base));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'audio/mpeg');
  const data = Buffer.from(await response.arrayBuffer());
  assert.ok(data.length > 0);
  themes.add(data.toString('base64'));
}
assert.equal(themes.size, Object.keys(tunes).length);
const music = new URL('/play/audio/table.mp3', base);
const full = await fetch(music);
assert.equal(full.headers.get('content-type'), 'audio/mpeg');
const bytes = Buffer.from(await full.arrayBuffer());
assert.ok(bytes.length > 0);
for (const [range,expected] of [['0-1',bytes.subarray(0,2)],['-32',bytes.subarray(-32)],['64-',bytes.subarray(64)]]) {
  const response = await fetch(music, {headers:{Range:'bytes='+range}});
  assert.equal(response.status,206);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),expected);
}
assert.equal((await fetch(music,{headers:{Range:'bytes='+bytes.length+'-'}})).status,416);
const decks = async file => JSON.parse(await get('data/decks/' + file));
const index = await decks('index.json');
const classic = await decks(index.classicBundle);
assert.ok(index.decks.length && index.modern.length);
function checkDeck(deck) {
  const data = JSON.stringify(deck);
  assert.match(data, /https:\/\//);
  assert.doesNotMatch(data, /img\/cards\//);
}
for (const key of index.decks) checkDeck(classic[key]);
for (const { key } of index.modern) checkDeck(await decks(key + '/cards.json'));
console.log('Standalone game OK:', index.decks.length + index.modern.length, 'decks');
