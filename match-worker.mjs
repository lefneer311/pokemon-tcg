// Each worker owns one engine, including its module-level stadium and card counters.
import { parentPort, workerData } from 'node:worker_threads';
import { Game } from './public/engine.js';
import { AIController, attackOutcome } from './public/ai.js';
import { loadDeck, CARDS, DECKS } from './public/cards.js';

const decks = workerData.decks.map((deck, i) => {
  if (typeof deck === 'string') return deck;
  const key = 'custom-' + i;
  DECKS[key] = { format: 'classic', list: deck.list };
  return key;
});
await Promise.all(decks.map(loadDeck));
import {publicFrame} from './public/spectator-frame.js';
const attacks=[];
if(workerData.simulate) {
  const score=[0,0];
  const boards=[];
  class ReplayCPU extends AIController {
    async chooseAction(g,p,actions) {
      if(workerData.broadcast && boards.length<599) boards.push(publicFrame(g,score,attacks));
      return super.chooseAction(g,p,actions);
    }
  }
  const match=new Game({decks,controllers:[new ReplayCPU(),new ReplayCPU()],
    hooks:{onAttack:e=>{attacks.push(e);},onPrize:p=>{score[p.idx]++;}}});
  await match.run();
  if(workerData.broadcast) boards.push(publicFrame(match,score,attacks));
  parentPort.postMessage({score,boards,result:match.winner==='draw'?'draw':match.winner.idx===0?'win':'loss'});
  parentPort.close();
} else {
// Engine UIDs are assigned in deck-list order. Replace them with stable
// references that carry no information about a card's original position.
const refs = new Map();
function card(c) {
  if (!c) return;
  if (!refs.has(c.uid)) refs.set(c.uid, refs.size + 1);
  return { id: c.id, uid: refs.get(c.uid), buzz:c.buzz };
}

// Each client receives definitions only when a card becomes visible to it.
// Ordered, replayable frames let later updates refer to those cards by ID.
const sent = [new Set(), new Set()];
function definitions(view, seat) {
  const cards = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (value.uid != null && CARDS[value.id] && !sent[seat].has(value.id)) {
      sent[seat].add(value.id);
      cards.push(CARDS[value.id]);
    }
    for (const child of Object.values(value)) visit(child);
  }
  visit(view);
  return cards;
}
const events = [];
let seq = 0;

// Build a board for rendering only. Never serialize a hidden zone, even temporarily
// in a message. The browser fills these counts with anonymous card backs.
function mon(m) {
  return m && {
    id: m.id, stack: m.effects.secret ? [card({uid:m.stack[0].uid,id:'hidden'})] : m.stack.map(card), energy: m.energy.map(card),
    tools: m.tools.map(t => ({ card: card(t.card) })),
    playedTurn: m.playedTurn, damage: m.damage, status: m.status,
    effects: Object.fromEntries(Object.keys(m.effects).map(key => [key, true])),
  };
}
function side(p, mine) {
  const hidden = !mine && game.phase === 'setup';
  return {
    deck: p.deck.length, prizes: p.prizes.length, taken: prizeCounts[p.idx],
    discard: p.discard.map(card), lost: (p.lost || []).map(card),
    count: hidden ? 0 : p.hand.length, hand: mine ? p.hand.map(card) : undefined,
    active: hidden ? null : mon(p.active), bench: hidden ? [] : p.bench.map(mon),
    flags: mine ? { energy: p.flags.energy, retreat: p.flags.retreat, supporter: p.flags.supporter } : {},
  };
}
function publish(player, prompt) {
  seq++;
  const views = game.players.map((p, i) => ({
    seq, seat: i, turn: game.turn, phase: game.phase, current: game.current?.idx, first: game.first?.idx,
    mine: side(p, true), other: side(game.opp(p), false),
    stadium: game.stadium && { card: card(game.stadium.card), owner: game.stadium.owner },
    events: events.filter(e => e.only == null || e.only === i),
    prompt: i === player ? prompt : null,
    reason: game.winReason,
    result: !game.winner ? null : game.winner === 'draw' ? 'draw' : game.winner === p ? 'win' : 'loss',
  }));
  views.forEach((view, i) => { view.cards = definitions(view, i); });
  parentPort.postMessage({ views, player, board:workerData.broadcast ? publicFrame(game,prizeCounts,attacks) : undefined });
  events.length = 0;
}
function ask(p, prompt) {
  publish(p.idx, prompt);
  return new Promise(resolve => parentPort.once('message', resolve));
}
const controller = {
  async callCoin(g) {
    const index = await ask(g.players[0], { kind: 'call', options: [{ id: 'heads' }, { id: 'tails' }] });
    return index === 0 ? 'heads' : 'tails';
  },
  async chooseAction(g, p, actions) {
    const options = actions.map(a => ({
      kind: a.kind, label: a.label, tkind: a.tkind, card: card(a.card), target: a.target?.id,
    }));
    const index = await ask(p, { kind: 'action', options });
    events.push({ type: 'move', data: { p: p.idx, label: actions[index].label } });
    return actions[index];
  },
  async choose(g, p, { kind, title, text, params, options }) {
    const index = await ask(p, { kind, title, text, params, options: options.map(o => ({
      label: o.label, back: o.back, card: !o.back ? card(o.card) : undefined,
      mon: o.mon?.id, id: kind === 'rps' ? o.id : undefined,
    })) });
    return options[index].id;
  },
  async setupBench(g, p, cards) {
    const indices = await ask(p, { kind: 'setup-bench', options: cards.map(c => ({ card: card(c) })) });
    return indices.map(i => cards[i].uid);
  },
};

// Only broadcast public effects and public log lines. Some engine logs contain
// the first player's draws and search results, so forwarding the whole log leaks cards.
const publicLogs = new Set(['log.first', 'log.turn', 'log.damage', 'log.ko', 'log.coin', 'log.prizesSet', 'log.win', 'log.draw']);
const record = type => data => { events.push({ type, data }); };
const questLead = workerData.cpu && workerData.decks[1].lead;
class CampaignCPU extends AIController {
  async choose(g,p,prompt) {
    if (questLead && prompt.kind==='setup-active') {
      const lead = prompt.options.find(o=>o.card.id===questLead);
      if (lead) return lead.id;
    }
    return super.choose(g,p,prompt);
  }

  async chooseAction(g, p, actions) {
    publish(null, null);
    let finish;
    if (workerData.hard) {
      // Take a safe knockout before spending cards. Reserve a draw for next turn.
      const target=g.opp(p).active;
      finish=actions.find(a=>{
        if (a.kind!=='attack' || target.effects.shield) return false;
        const {min,atk}=attackOutcome(g,p,a.index);
        return min>=target.hpLeft && (atk.fx.selfDamage || 0)<p.active.hpLeft;
      });
      const safe=actions.filter(a=>a.kind!=='trainer' ||
        !((a.tkind==='bill' && p.deck.length<=2) || (a.tkind==='professorOak' && p.deck.length<=7)));
      if (safe.length) actions=safe;
    }
    const action = finish || await super.chooseAction(g, p, actions);
    events.push({ type: 'move', data: { p: p.idx, label: action.label } });
    return action;
  }
}
const prizeCounts = [0, 0];
const game = new Game({ decks, hard:workerData.hard, challenges:workerData.challenges, controllers: [controller, workerData.cpu ? new CampaignCPU() : controller], hooks: {
  onAttack: data=>{ if(workerData.broadcast) attacks.push(data); record('onAttack')(data); }, onHit: record('onHit'), onAttackEnd: record('onAttackEnd'),
  onCoin: record('onCoin'), onRps: record('onRps'),
  onAttach: ({ p, mon, card: c }) => record('onAttach')({ p, mon, card: card(c) }),
  onBench: ({ p, card: c }) => record('onBench')({ p, card: card(c) }),
  onTrainer: ({ p, card: c, label }) => record('onTrainer')({ p, card: card(c), label }),
  onEvolve: ({ p, mon, from, to }) => record('onEvolve')({ p, mon, from: card(from), to: card(to) }),
  onPrize: (p, c) => { prizeCounts[p.idx]++; events.push({ type: 'onPrize', only: p.idx, data: card(c) }); },
  onLog: entry => { if (publicLogs.has(entry.key)) record('onLog')(entry); },
}});
// A special encounter always starts with its namesake in the Active Spot.
if (questLead) {
  const deck = game.players[1].deck;
  const index = deck.findIndex(c=>c.id===questLead);
  if (index>=0) deck.push(...deck.splice(index,1));
}
await game.run();
publish(null, null);

}
