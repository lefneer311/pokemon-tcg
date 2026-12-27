// Each worker owns one engine, including its module-level stadium and card counters.
import { parentPort, workerData } from 'node:worker_threads';
import { Game } from './public/engine.js';
import { loadDeck, MAX_BENCH } from './public/cards.js';

await Promise.all(workerData.map(loadDeck));
const image = c => ({ name: c.name, img: c.img, large: c.imgLarge });
function mon(m) {
  return { ...image(m.card), hp: m.hpLeft, max: m.maxHp, energy: m.energyTypes,
    tools: m.tools.map(t => t.card.name), status: Object.keys(m.status).filter(k => m.status[k]) };
}
function side(p, mine) {
  // Neither player sees the other's initial selections before both are ready.
  const hidden = !mine && game.phase === 'setup';
  return {
    deck: p.deck.length, prizes: p.prizes.length, discard: p.discard.map(image),
    count: hidden ? null : p.hand.length, hand: mine ? p.hand.map(image) : undefined,
    active: !hidden && p.active ? mon(p.active) : null,
    bench: hidden ? [] : p.bench.map(mon),
  };
}
let seq = 0, lastMove, sound;
function publish(player, prompt) {
  seq++;
  const views = game.players.map((p, i) => ({
    seq, turn: game.turn, mine: side(p, true), other: side(game.opp(p), false),
    stadium: game.stadium?.card.name, lastMove, sound,
    prompt: i === player ? prompt : null,
    result: !game.winner ? null : game.winner === 'draw' ? 'draw' : game.winner === p ? 'win' : 'loss',
  }));
  parentPort.postMessage({ views, player });
  sound = undefined;
}
function ask(p, prompt) {
  publish(p.idx, prompt);
  return new Promise(resolve => parentPort.once('message', resolve));
}
const controller = {
  async chooseAction(g, p, actions) {
    const index = await ask(p, { title: 'ui.yourMove', options: actions.map(a => ({ label: a.label })) });
    const action = actions[index];
    lastMove = action.label;
    return action;
  },
  async choose(g, p, { title, text, params, options }) {
    const index = await ask(p, { title, text, params, options: options.map(o => ({
      label: o.label, card: o.back ? null : o.mon ? mon(o.mon) : o.card && image(o.card),
    })) });
    return options[index].id;
  },
  async setupBench(g, p, cards) {
    const picked = [];
    const left = [...cards];
    while (left.length && picked.length < MAX_BENCH) {
      const options = left.map(c => ({ card: image(c) }));
      options.push({ label: { key: 'ui.confirm' } });
      const index = await ask(p, { title: 'ui.benchTitle', options });
      if (index === left.length) break;
      picked.push(left.splice(index, 1)[0].uid);
    }
    return picked;
  },
};
const game = new Game({ decks: workerData, controllers: [controller, controller], hooks: {
  onHit: () => { sound = 'hit'; }, onEvolve: () => { sound = 'evolve'; },
  onPrize: () => { sound = 'prize'; }, onAttach: () => { sound = 'card'; },
  onCoin: () => { sound = 'coin'; },
}});
await game.run();
publish(null, null);
