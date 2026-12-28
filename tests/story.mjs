// Use an isolated in-memory database. Rewards are never accepted from HTTP.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { story, battle, victory } from '../story.mjs';
import { matchmaking } from '../matchmaking.mjs';
import { DECKS, CARDS, MODERN_GROUPS } from '../public/cards.js';
import { existsSync } from 'node:fs';
import { portrait, product } from '../public/story-art.js';
import { rarity } from '../public/boosters.js';
import { regionMap } from '../public/kanto-map.js';
import { route, catalog, stock, deckError } from '../public/kanto.js';

function checkBoosters(reward, set, count = 1) {
  assert.equal(reward.set, set);
  assert.equal(reward.cards.length, 11 * count);
  for (let i = 0; i < count; i++) {
    const pack = reward.cards.slice(i * 11, (i + 1) * 11);
    assert.equal(new Set(pack).size, 11);
    const counts = {};
    for (const id of pack) {
      const level = rarity(CARDS[id]);
      assert.equal(CARDS[id].set, set);
      counts[level] = (counts[level] || 0) + 1;
    }
    const energy = ({base1:2,base4:2,gym1:1,gym2:1})[set] || 0;
    assert.deepEqual(counts, { Common: 7-energy, ...(energy && {'Basic Energy':energy}), Uncommon: 3, Rare: 1 });
  }
}

process.env.STORY_DB = ':memory:';
const server = createServer((req, res) => (req.url === '/story' ? story : matchmaking)(req, res));
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let cookie = '';
async function post(path, op, fields = {}, status = 200) {
  const res = await fetch('http://127.0.0.1:' + server.address().port + '/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ op, ...fields }),
  });
  const data = await res.json();
  assert.equal(res.status, status, op + ' ' + data.error);
  if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
  return data;
}
const account = (...args) => post('story', ...args);
const match = (...args) => post('match', ...args);
const login = { name: 'Trainer', password: 'example password' };
const challenge = index => battle({ headers: { cookie } }, 'ash', index);
const list = DECKS.ash.list;
try {
  await match('story', { deck: 'ash', index: 0 }, 400);
  const classic = catalog.flatMap(group => group.decks);
  assert.equal(classic.length, 26);
  assert.deepEqual(classic.slice().sort(), ['ash', ...stock.flatMap(s => s.decks),
    ...route.filter(r => r.badge).map(r => r.deck)].sort());
  assert.deepEqual(catalog.flatMap(g => g.set ? [g.set.id] : []).sort(), stock.map(s => s.id).sort());
  const modern = Object.keys(DECKS).filter(k => DECKS[k].format === 'modern' && MODERN_GROUPS.includes(DECKS[k].group));
  assert.deepEqual([...classic, ...modern].sort(), Object.keys(DECKS).sort());
  const map = regionMap(2);
  const images = [
    map, ...route.map(portrait),
    ...stock.map(s => product(s.id, true)), ...classic.map(key => product(key)),
  ];
  for (const markup of images) {
    for (const [, src] of markup.matchAll(/src="([^"]+)"/g)) {
      if (src.startsWith("data:image/svg+xml,")) { assert.match(decodeURIComponent(src), /<svg .*<\/svg>/s); continue; }
      assert.ok(existsSync(new URL('../public/' + src, import.meta.url)), src);
    }
  }
  assert.equal(map.match(/class="kt-pin /g).length, route.length);
  assert.equal(map.match(/ disabled/g).length, route.length - 3);
  assert.match(map, /kt-pin gym Next/);
  for (const r of route) assert.ok(map.includes(r.place + ' · ' + r.name));
  const starter = await account('register', login);
  assert.deepEqual(starter.owned, list);
  assert.deepEqual(starter.decks, ['ash']);
  await account('register', login, 400);
  await account('pack', { id: 'base1' }, 400);
  await account('victory', { index: 0 }, 400);
  await account('save', { name: 'Bad', list: { ...list, 'base1-45': 3 } }, 400);
  await account('save', { name: 'Bad', list: { ...list, 'base1-45': 1 } }, 400);
  assert.match(deckError({ 'base1-45': 5 }, { 'base1-45': 5 }, CARDS), /four/);
  assert.match(deckError({ 'base1-98': 60 }, { 'base1-98': 60 }, CARDS), /Basic/);
  await account('save', { name:'Invalid', list, cover:'__proto__' }, 400);
  const saved = await account('save', { name: 'My deck', list, cover:'jade' });
  assert.equal(saved.custom[0].cover,'jade');
  const deck = saved.custom[0].id;
  const firstCookie = cookie;
  cookie = '';
  await account('login', { ...login, password: 'bad password' }, 400);
  assert.deepEqual((await account('login', login)).custom, saved.custom);
  assert.notEqual(cookie, firstCookie);
  await match('story', { deck, index: 1 }, 400);
  await match('story', { deck: 'misty', index: 0 }, 400);
  const { token } = await match('story', { deck, index: 0 });
  let seq = 0, finished = false;
  for (let i = 0; i < 500; i++) {
    const v = await match('poll', { token, seq, wait: true });
    assert.equal(v.opponent, route[0].name);
    assert.equal(v.seq, ++seq);
    if (v.result) {
      assert.ok(['win','loss','draw'].includes(v.result));
      assert.equal(!!v.reward, v.result === 'win');
      finished = true;
      break;
    }
    if (!v.prompt) continue;
    const end = v.prompt.options.findIndex(o => o.label?.key === 'act.end');
    await match('move', { token, seq, index: v.prompt.kind === 'setup-bench' ? [] : Math.max(0, end) });
  }
  assert.ok(finished);
  await match('leave', { token });
  const old = await challenge(0);
  const latest = await challenge(0);
  assert.equal(victory(old), null);
  victory(latest);
  assert.equal(victory(latest), null);
  assert.deepEqual(victory(await challenge(0)), { coins: 85 });
  let trainers = 0;
  for (const r of route) {
    if (r.badge) {
      assert.ok(trainers >= 2 && trainers <= 4);
      trainers = 0;
    } else trainers++;
  }
  const lab = route.findIndex(r => r.name === 'Scientist Ada');
  const milestones = new Map([
    ['Brock','base2'], ['Misty','base4'], ['Lt. Surge','gym1'], ['Biker Rex','base5'],
    ['Sabrina','gym2'], ['Scientist Ada','base3'],
  ]);
  let area = 'base1';
  for (let i = 1; i < route.length; i++) {
    area = milestones.get(route[i].name) || area;
    if (i <= lab) {
      await account('pack', { id: 'base3' }, 400);
      await account('deck', { id: 'thunderstorm' }, 400);
    }
    if (route[i].badge) await account('deck', { id: route[i].deck }, 400);
    const reward = victory(await challenge(i));
    if (route[i].badge) {
      assert.equal(reward.deck, route[i].deck);
      assert.equal(reward.coins, 350);
      assert.deepEqual(victory(await challenge(i)), { coins: 245 });
    } else checkBoosters(reward, area);
  }
  for (const s of stock) {
    const before = (await account('profile')).owned;
    const { reward, owned } = await account('pack', { id: s.id });
    checkBoosters(reward, s.id);
    for (const id of reward.cards) before[id] = (before[id] || 0) + 1;
    assert.deepEqual(owned, before);
  }
  let balance = (await account('profile')).coins;
  for (const count of [0, -1, 2, 25, 1.5, '5', null]) {
    await account('pack', { id: 'base1', count }, 400);
  }
  for (const [count, cost] of [[1,80], [5,400], [10,800], [24,1600], [36,2100]]) {
    const purchase = await account('pack', { id: 'base3', count, cost: 1 });
    assert.equal(purchase.coins, balance -= cost);
    checkBoosters(purchase.reward, 'base3', count);
  }
  const profile = await account('deck', { id: 'lockdown' });
  assert.equal(profile.coins, balance - 400);
  assert.equal(profile.progress, route.length);
  assert.ok(profile.decks.includes('lockdown'));
  assert.equal(profile.decks.length, 10);
  const again = await account('deck', { id: 'lockdown' });
  assert.equal(again.coins, profile.coins - 400);
  assert.equal(again.reward.repeat, true);
  assert.deepEqual(again.decks, profile.decks);
  const expected = { ...profile.owned };
  for (const [id, count] of Object.entries(DECKS.lockdown.list)) expected[id] += count;
  assert.deepEqual((await account('profile')).owned, expected);
  const { challenges } = await import('../public/promos.js');
  assert.equal(new Set(challenges.map(c=>c.id)).size,53);
  assert.equal(victory(await challenge(2),2).promos,undefined);
  const wrong = await battle({headers:{cookie}},'gym-brock',2);
  assert.equal(victory(wrong,1).promos,undefined);
  assert.deepEqual(victory(await challenge(2),1).promos,['basep-3']);
  assert.equal(victory(await challenge(2),1).promos,undefined);
  for (const c of challenges) {
    const attempt = await battle({headers:{cookie}},c.deck,c.index);
    victory(attempt,c.limit);
  }
  const album = (await account('profile')).promos;
  assert.equal(album.length,53);
  assert.deepEqual(new Set(album),new Set(challenges.map(c=>c.id)));
  const a = await match('join', { deck: 'ash' });
  const b = await match('join', { deck: 'zap' });
  await match('preferences', { token: a.token, allow: false, deck }, 400);
  await match('preferences', { token: a.token, allow: true, deck });
  await match('select', { token: b.token, target: a.lobby.id }, 409);
  await match('select', { token: a.token, target: '*' });
  await match('select', { token: b.token, target: '*' });
  const wait = await match('poll', { token: b.token });
  assert.equal(wait.lobby.players[0].allow, true);
  assert.ok(!JSON.stringify(wait).includes(deck));
  await match('preferences', { token: b.token, allow: true });
  await match('select', { token: b.token, target: '*' });
  assert.equal((await match('poll', { token: a.token, wait: true })).prompt.kind, 'call');
  for (const seat of [a,b]) await match('leave', { token: seat.token });
  await account('delete', { id: deck });
  await account('logout');
  assert.deepEqual(await account('profile'), {});
  console.log('Story battle, accounts, economy, progression, deck rules and custom matchmaking passed');
} finally {
  server.close();
}
