// Use a dedicated test server with no other people waiting for a match.
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';
import { DECKS } from '../public/cards.js';

const url = new URL('/api/match', process.argv[2] || 'http://127.0.0.1:30878');
const seats = [];
async function post(op, data, status = 200) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, ...data }) });
  assert.equal(res.status, status, op);
  return res.json();
}
async function join(deck) {
  const seat = await post('join', { deck });
  seats.push(seat);
  return seat;
}
async function next(seat, seq) {
  for (let retry = 0; retry < 200; retry++) {
    const view = await post('poll', { ...seat, seq });
    if (view.seq || view.result) return view;
    await sleep(25);
  }
  assert.fail('Timed out waiting for a new state');
}

async function play(pair, complete) {
  let seq = 0;
  for (let step = 0; step < 150; step++) {
    const views = await Promise.all(pair.map(seat => next(seat, seq)));
    const [a, b] = views;
    assert.equal(a.seq, seq + 1);
    assert.equal(a.seq, b.seq);
    assert.equal(a.seat, 0);
    assert.equal(b.seat, 1);
    const shared = v => v.events.filter(e => e.only == null);
    assert.deepEqual(shared(a), shared(b));
    seq = a.seq;
    for (const v of views) {
      assert.equal(v.other.hand, undefined);
      assert.ok(Array.isArray(v.mine.hand));
      assert.equal(typeof v.mine.prizes, 'number');
      assert.equal(typeof v.mine.deck, 'number');
      assert.equal(typeof v.other.deck, 'number');
      assert.equal(typeof v.other.prizes, 'number');
      if (v.phase === 'setup') {
        assert.equal(v.other.active, null);
        assert.deepEqual(v.other.bench, []);
        assert.equal(v.other.count, 0);
      }
      for (const event of v.events) {
        if (event.type === 'onPrize') assert.equal(event.only, v.seat);
        if (event.type === 'onLog') assert.ok(!['log.drewCard', 'log.prizeCard'].includes(event.data.key));
      }
    }
    if (a.result) {
      assert.deepEqual([a.result, b.result].sort(), ['loss', 'win']);
      return;
    }
    assert.equal(views.filter(v => v.prompt).length, 1);
    const actor = a.prompt ? 0 : 1;
    const options = views[actor].prompt.options;
    const end = options.findIndex(o => o.label?.key === 'act.end');
    const bench = views[actor].prompt.kind === 'setup-bench';
    const energy = options.findIndex(o => o.kind === 'energy');
    const index = bench ? [] : energy >= 0 ? energy : Math.max(0, end);
    const move = { ...pair[actor], seq, index };
    if (bench) await post('move', { ...move, index: [0, 0] }, 400);
    if (!step) {
      await post('move', { ...move, ...pair[1 - actor] }, 409);
      await post('move', { ...move, index: options.length }, 400);
    }
    if (!complete && a.turn >= 3) {
      await post('leave', pair[0]);
      assert.equal((await next(pair[1], seq)).result, 'left');
      return;
    }
    await post('move', move);
    if (!step) await post('move', move, 409);
    if (energy >= 0) {
      const update = await next(pair[actor], seq);
      assert.ok(update.events.some(e => e.type === 'onAttach' && e.data.card.uid === options[index].card.uid));
    }
  }
  assert.fail('Match did not finish');
}

try {
  const modern = Object.keys(DECKS).filter(key => DECKS[key].format === 'modern');
  await post('join', { deck: '__proto__' }, 400);
  // One client plays through the toss before the other has polled even once.
  const caller = await join('ash'), slow = await join('brock');
  const first = await next(caller, 0);
  assert.equal(first.prompt.kind, 'call');
  await post('move', { ...caller, seq: first.seq, index: 1 });
  const setup = await next(caller, first.seq);
  assert.equal(setup.prompt.kind, 'setup-active');
  assert.equal((await next(slow, 0)).seq, first.seq);
  const replay = await next(slow, first.seq);
  assert.deepEqual(replay.events, setup.events);
  assert.equal(replay.prompt, null);
  assert.equal(replay.events.find(e => e.type === 'onCoin').data.params.call.$coin, false);
  await post('leave', caller);
  await post('leave', slow);

  const a = await join('ash'), b = await join(modern[0]);
  const c = await join('brock'), d = await join(modern[1]);
  await Promise.all([play([a, c], true), play([b, d], false)]);
  console.log('Classic match finished, modern match exited, privacy and move checks passed');
} finally {
  await Promise.allSettled(seats.map(s => post('leave', s)));
}
