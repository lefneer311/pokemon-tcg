import { covers } from './public/deck-covers.js';
import { randomBytes, randomInt, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { earnedPromos } from './public/promos.js';
import { DECKS, CARDS } from './public/cards.js';
import { slotsFor, finish } from './public/boosters.js';
import { route, rewardSet, winCoins, stock, prices, bundles, deckError } from './public/kanto.js';

let db;
async function connect() {
  if (db) return;
  const { DatabaseSync } = await import('node:sqlite');
  if (db) return;
  const file = process.env.STORY_DB || '.story/story.sqlite';
  mkdirSync(dirname(file), { recursive: true });
  const conn = new DatabaseSync(file);
  conn.exec(`CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY, salt TEXT, hash BLOB, profile TEXT);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, name TEXT, expires INTEGER);`);
  db = conn;
}
function check(ok, message = 'Invalid request.') {
  if (!ok) throw new RangeError(message);
}
const cookie = req => req.headers.cookie?.match(/(?:^|; *)tcg_session=([\da-f]{64})(?:;|$)/)?.[1] || '';
function current(req) {
  return db.prepare('SELECT name FROM sessions WHERE token=? AND expires>?').get(cookie(req), Date.now())?.name;
}
// Original saves counted wins along the shorter route. Resume immediately
// after the last cleared trainer, preserving every earned badge and shop gate.
const originalRoute = ['Bug Catcher Sam', 'Brock', 'Youngster Ben', 'Misty', 'Picnicker June', 'Lt. Surge', 'Hiker Finn', 'Erika', 'Biker Rex', 'Koga', 'Rocket Grunt', 'Sabrina', 'Swimmer Kai', 'Scientist Ada', 'Blaine', 'Ace Trainer Lee', 'Giovanni', 'Black Belt Jin', 'Champion Gary'];
function read(name) {
  const p = JSON.parse(db.prepare('SELECT profile FROM users WHERE name=?').get(name).profile);
  if (!p.routeVersion) {
    if (p.progress) {
      const last = route.findIndex(r => r.name === originalRoute[p.progress - 1]);
      check(last >= 0, 'Unknown campaign progress.');
      p.progress = last + 1;
    }
    p.routeVersion = 2;
  }
  p.promos ??= [];
  return p;
}
function save(name, p) {
  db.prepare('UPDATE users SET profile=? WHERE name=?').run(JSON.stringify(p), name);
}
function grant(p, key) {
  if (!p.decks.includes(key)) p.decks.push(key);
  for (const [id, n] of Object.entries(DECKS[key].list)) p.owned[id] = (p.owned[id] || 0) + n;
}
const pools = new Map(stock.map(({ id }) => {
  const cards = Object.values(CARDS).filter(c => c.set === id);
  return [id, Object.groupBy(cards, finish)];
}));

function pack(p, set) {
  const cards = [];
  for (const [level, count] of Object.entries(slotsFor(set))) {
    // Jungle, Fossil and Team Rocket have no printed basic Energy.
    if (!count) continue;
    // Game odds per rare slot. Rocket's secret replaces a holo one time in 24.
    let tier = level;
    if (level === 'Rare' && randomInt(3) === 0)
      tier = set === 'base5' && randomInt(24) === 0 ? 'Secret rare' : 'Holo rare';
    const pool = pools.get(set)[tier] ?? [];
    if (pool.length < count) throw Error(`Insufficient ${level} cards in ${set}`);
    const choices = pool.slice();
    for (let i = 0; i < count; i++) {
      const [card] = choices.splice(randomInt(choices.length), 1);
      cards.push(card.id);
      p.owned[card.id] = (p.owned[card.id] || 0) + 1;
    }
  }
  return cards;
}

const trainers = {
  bugs: { 'base1-45':4, 'base1-54':4, 'base2-33':2, 'base1-69':4, 'base1-33':4, 'base1-17':2 },
  birds: { 'base1-57':4, 'base1-22':4, 'base1-27':4, 'base1-48':4, 'base2-62':4 },
};
function opponent(key) {
  if (!Object.hasOwn(trainers, key)) return key;
  return { list: { ...trainers[key], 'base1-91':4, 'base1-94':4, 'base1-88':2,
    'base1-95':2, 'base1-81':4, 'base1-99':24 } };
}

// Resolve private lists on the server. The worker receives a snapshot for this battle.
export async function battle(req, key, index) {
  await connect();
  const name = current(req);
  check(name, 'Sign in first.');
  const p = read(name);
  const deck = p.decks.includes(key) ? key : p.custom.find(d => d.id === key);
  check(deck);
  if (index === undefined) return { deck };
  check(Number.isInteger(index) && index >= 0 && index <= p.progress && route[index]);
  const id = randomUUID();
  p.active = id;
  save(name, p);
  return { deck, enemy: opponent(route[index].deck), label: route[index].name, name, id, index };
}

// Only called from a completed server worker. A newer battle supersedes an old one.
export function victory({ name, id, index, deck }, prizesTaken) {
  const p = read(name);
  if (!id || p.active !== id) return null;
  delete p.active;
  const r = route[index];
  const first = index === p.progress;
  if (first) p.progress++;
  const coins = winCoins(r, !first);
  p.coins += coins;
  const reward = { coins };
  const earned = earnedPromos(index, deck, prizesTaken, p.promos);
  if (earned.length) {
    p.promos.push(...earned);
    reward.promos = earned;
  }
  if (first && r.badge) {
    grant(p, r.deck);
    reward.deck = r.deck;
  } else if (first) {
    reward.set = rewardSet(index).id;
    reward.cards = pack(p, reward.set);
  }
  save(name, p);
  return reward;
}

function edit(p, data) {
  const { op, id, list, name } = data;
  if (op === 'pack' || op === 'deck') {
    const set = stock.find(s => op === 'pack' ? s.id === id : s.decks.includes(id));
    check(set && p.progress >= set.unlock, 'Stock is locked.');
    const count = data.count === undefined ? 1 : data.count;
    const bundle = bundles.find(b => b.count === count);
    check(bundle && (op === 'pack' || count === 1), 'Invalid quantity.');
    const cost = op === 'pack' ? bundle.cost : prices.deck;
    check(p.coins >= cost, 'Not enough coins.');
    p.coins -= cost;
    if (op === 'pack') {
      const cards = Array.from({ length: count }, () => pack(p, id)).flat();
      return { cards, count, set: id };
    }
    const repeat = p.decks.includes(id);
    grant(p, id);
    return { deck: id, repeat };
  }
  const i = p.custom.findIndex(d => d.id === id);
  if (op === 'delete') {
    check(i >= 0);
    p.custom.splice(i, 1);
    return;
  }
  check(op === 'save' && (i >= 0 || !id));
  check(typeof name === 'string' && name.trim() && name.length <= 32, 'Enter a deck name.');
  const error = deckError(list, p.owned, CARDS);
  check(!error, error);
  check(i >= 0 || p.custom.length < 20, 'Limit of 20 custom decks.');
  const cover = data.cover ?? p.custom[i]?.cover ?? 'halo';
  check(typeof cover === 'string' && Object.hasOwn(covers,cover), 'Unknown deck cover.');
  p.custom[i < 0 ? p.custom.length : i] = { id: id || randomUUID(), name: name.trim(), list, cover };
}

let hashing = 0;
async function authenticate(data, res) {
  const name = String(data.name).toLowerCase();
  check(typeof data.name === 'string' && /^[a-z0-9_-]{3,24}$/.test(name), 'Use 3–24 letters, numbers, underscores or hyphens.');
  check(typeof data.password === 'string' && data.password.length >= 8 && data.password.length <= 128, 'Use 8–128 characters for the password.');
  const row = db.prepare('SELECT salt,hash FROM users WHERE name=?').get(name);
  const salt = row?.salt || randomBytes(16).toString('hex');
  check(hashing < 4, 'Server busy. Try again shortly.');
  hashing++;
  let hash;
  try { hash = await promisify(scrypt)(data.password, salt, 64); }
  finally { hashing--; }
  if (data.op === 'register') {
    const p = { routeVersion: 2, coins: 0, progress: 0, owned: {}, decks: [], custom: [] };
    grant(p, 'ash');
    check(db.prepare('INSERT OR IGNORE INTO users VALUES(?,?,?,?)').run(name, salt, hash, JSON.stringify(p)).changes, 'Trainer name taken.');
  } else check(row && timingSafeEqual(row.hash, hash), 'Incorrect name or password.');
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token, name, Date.now() + 2592000000);
  res.setHeader('Set-Cookie', 'tcg_session=' + token + '; HttpOnly; SameSite=Strict; Path=/api; Max-Age=2592000' +
    (process.env.STORY_SECURE === '1' ? '; Secure' : ''));
  return name;
}

export async function story(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  try {
    check(req.method === 'POST' && req.headers['content-type'] === 'application/json');
    let body = '';
    for await (const chunk of req) { body += chunk; check(body.length <= 16384); }
    const data = JSON.parse(body);
    check(data && typeof data.op === 'string');
    await connect();
    let name = current(req), reward;
    if (data.op === 'logout') {
      db.prepare('DELETE FROM sessions WHERE token=?').run(cookie(req));
      name = undefined;
    } else if (['register','login'].includes(data.op)) {
      name = await authenticate(data, res);
    } else if (data.op !== 'profile') {
      check(name, 'Sign in again.');
      const p = read(name);
      reward = edit(p, data);
      save(name, p);
    }
    if (!name) return res.end('{}');
    const { active, ...profile } = read(name);
    res.end(JSON.stringify({ name, ...profile, reward }));
  } catch (err) {
    const userError = err instanceof RangeError || err instanceof SyntaxError;
    if (!userError) console.error(err);
    res.statusCode = userError ? 400 : 500;
    res.end(JSON.stringify({ error: userError ? err.message : 'Save storage unavailable. Check server logs.' }));
  }
}
