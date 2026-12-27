import { randomUUID } from 'node:crypto';
import { Worker } from 'node:worker_threads';
import { DECKS } from './public/cards.js';

const sessions = new Map();
const ttl = 60000;
function stop(room, result) {
  if (!room.worker) return;
  room.worker.terminate();
  room.worker = null;
  for (const seat of room.seats) {
    if (result) { seat.view = { result }; seat.frames = []; }
    seat.room = null;
  }
}
function leave(seat) {
  if (seat.room) stop(seat.room, 'left');
  sessions.delete(seat.token);
}
setInterval(() => {
  for (const seat of sessions.values()) if (Date.now() - seat.seen > ttl) leave(seat);
}, 5000).unref();

function pair(a, b) {
  const seats = [a, b];
  const worker = new Worker(new URL('./match-worker.mjs', import.meta.url), { workerData: [a.deck, b.deck] });
  const room = { seats, worker };
  a.room = b.room = room;
  worker.on('message', ({ views, player }) => {
    if (!room.worker) return;
    // Keep intermediate moves until each browser has fetched them. A slow
    // animation or a background tab must not swallow the next attack.
    for (const [i, seat] of seats.entries()) {
      if (seat.frames.length >= 96) return stop(room, 'error');
      seat.view = views[i];
      seat.frames.push(views[i]);
    }
    room.actor = seats[player];
    if (player === null) stop(room);
  });
  worker.on('error', err => { console.error(err); stop(room, 'error'); });
  worker.on('exit', () => stop(room, 'error'));
}

// A token identifies exactly one seat. Only the current actor can consume a prompt.
export async function matchmaking(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  function reply(status, body = {}) {
    res.writeHead(status);
    res.end(JSON.stringify(body));
  }
  if (req.method === 'GET') return reply(200, { available: true });
  if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') return reply(400);
  let data;
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) return reply(413);
    }
    data = JSON.parse(body);
  } catch { return reply(400); }
  if (!data || typeof data !== 'object') return reply(400);
  const { op, deck, token, seq, index } = data;
  if (op === 'join') {
    if (typeof deck !== 'string' || !Object.hasOwn(DECKS, deck)) return reply(400);
    if (sessions.size >= 32) return reply(503);
    const format = DECKS[deck].format || 'classic';
    const waiting = [...sessions.values()].find(s => !s.room && !s.view && s.format === format && Date.now() - s.seen < ttl);
    const seat = { token: randomUUID(), frames: [], deck, format, seen: Date.now() };
    sessions.set(seat.token, seat);
    if (waiting) pair(waiting, seat);
    return reply(200, { token: seat.token });
  }
  const seat = sessions.get(token);
  if (!seat) return reply(404);
  seat.seen = Date.now();
  if (op === 'leave') { leave(seat); return reply(200); }
  if (op === 'poll') {
    if (!seat.view?.seq) return reply(200, seat.view);
    const ack = seq ?? 0;
    if (!Number.isSafeInteger(ack) || ack < 0 || ack > seat.view.seq) return reply(400);
    while (seat.frames.length && seat.frames[0].seq <= ack) seat.frames.shift();
    return reply(200, seat.frames[0]);
  }
  if (op !== 'move') return reply(400);
  if (seat.room?.actor !== seat || seq !== seat.view.seq) return reply(409);
  const { kind, options } = seat.view.prompt;
  const valid = i => Number.isInteger(i) && i >= 0 && i < options.length;
  if (kind === 'setup-bench') {
    if (!Array.isArray(index) || index.length > 5 || new Set(index).size !== index.length || !index.every(valid)) return reply(400);
  } else if (!valid(index)) return reply(400);
  seat.room.actor = null;
  seat.room.worker.postMessage(index);
  return reply(200);
}
