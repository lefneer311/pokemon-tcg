import { DECKS, DECK_GROUPS } from './cards.js';

export const route = [
  ['Viridian Forest', 'Bug Catcher Sam', 'bugs', 'A swarm blocks the trail north. Knock out the larvae before they evolve.'],
  ['Viridian Forest exit', 'Lass Ivy', 'brushfire', 'A campfire lights the last clearing. Keep Water in reserve for Ninetales.'],
  ['Pewter City', 'Brock', 'gym-brock', 'Break through the rock wall for your first badge.', 'Boulder'],
  ['Route 3', 'Youngster Ben', 'birds', 'A flock of Colorless Pokémon guards the road to Mt. Moon.'],
  ['Mt. Moon', 'Fossil Hunter Cal', 'power-reserve', 'Follow the trail of spores to the far side of Mt. Moon.'],
  ['Route 4', 'Gambler Lou', 'zap', 'A gambler bets his Lightning deck can stop you at the bridge.'],
  ['Cerulean City', 'Misty', 'gym-misty', 'Bring Lightning to the pool at Cerulean Gym.', 'Cascade'],
  ['Route 6', 'Picnicker June', 'overgrowth', 'The underground path opens onto a field of vines.'],
  ['S.S. Anne', 'Sailor Gus', 'water-blast', 'Win a deckside duel before the ship leaves port.'],
  ['Vermilion City', 'Lt. Surge', 'lt-surge', 'Ground the electric surge at the harbor gym.', 'Thunder'],
  ['Rock Tunnel', 'Hiker Finn', 'blackout', 'Find a way past the boulders on the road to Lavender.'],
  ['Lavender Town', 'Channeler Eve', 'psych-out', 'A psychic disturbance at the tower leads you to a waiting Channeler.'],
  ['Route 8', 'Rocker Ray', 'lightning-bug', 'Dodge stings and sparks on the way to the underground tunnel.'],
  ['Celadon City', 'Erika', 'erika', 'Cross the rooftop garden with a Fire deck ready.', 'Rainbow'],
  ['Cycling Road', 'Biker Rex', 'devastation', 'Race a Rocket recruit downhill to Fuchsia.'],
  ['Safari Zone', 'Ranger May', 'grass-chopper', 'The warden’s assistant challenges you beside the hidden rest house.'],
  ['Fuchsia City', 'Koga', 'koga', 'Watch for poison behind the invisible walls.', 'Soul'],
  ['Route 15', 'Beauty Kim', 'hot-water', 'Prepare for both Fire and Water on the coastal path.'],
  ['Route 12', 'Fisher Ned', 'misty', 'Battle on the boardwalk while the tide is high.'],
  ['Silph Co.', 'Rocket Grunt', 'trouble', 'Drive Team Rocket out of Silph Co. to reach the gym.'],
  ['Saffron City', 'Sabrina', 'sabrina', 'Face a psychic challenge beyond the warp tiles.', 'Marsh'],
  ['Route 19', 'Swimmer Jan', 'water-blast', 'A swimmer battles you for the last spot on the ferry.'],
  ['Seafoam Islands', 'Explorer Sol', 'brock', 'Find your footing on the ice as boulders block the current.'],
  ['Route 21', 'Swimmer Kai', 'water-blast', 'Cross the channel to reach the fossil lab on Cinnabar Island.'],
  ['Cinnabar Lab', 'Scientist Ada', 'lockdown', 'Test the lab’s newly revived Pokémon to unlock Fossil stock.'],
  ['Cinnabar Island', 'Blaine', 'blaine', 'Keep Water on hand inside the volcano gym.', 'Volcano'],
  ['Route 22', 'Ace Trainer Lee', 'thunderstorm', 'Your last badge awaits back in Viridian.'],
  ['Viridian Gym entrance', 'Tamer Vic', 'power-reserve', 'Clear the last guard before the spinning tiles.'],
  ['Viridian City', 'Giovanni', 'giovanni', 'Defeat the Rocket boss for entry to Victory Road.', 'Earth'],
  ['Victory Road', 'Black Belt Jin', 'bodyguard', 'Push through the final mountain pass.'],
  ['Indigo Plateau', 'Champion Gary', 'psych-out', 'Beat your rival to become the Kanto Champion.'],
].map(([place, name, deck, text, badge]) => ({ place, name, deck, text, badge }));

export function winCoins(encounter, repeat) {
  if (encounter.badge) return repeat ? 245 : 350;
  return repeat ? 85 : 120;
}

// Purchase gates follow story progress, independently of expansion order.
// Thunderstorm includes Fossil cards. The anime Brock and Misty decks use Gym Challenge cards.
export const stock = [
  ['base1', 'Base Set', null, 'brushfire', 'overgrowth', 'zap', 'blackout'],
  ['base2', 'Jungle', 'Brock', 'water-blast', 'power-reserve'],
  ['base4', 'Base Set 2', 'Misty', 'grass-chopper', 'hot-water', 'lightning-bug', 'psych-out'],
  ['gym1', 'Gym Heroes', 'Lt. Surge'],
  ['base5', 'Team Rocket', 'Biker Rex', 'devastation', 'trouble'],
  ['gym2', 'Gym Challenge', 'Sabrina', 'brock', 'misty'],
  ['base3', 'Fossil', 'Scientist Ada', 'lockdown', 'bodyguard', 'thunderstorm'],
].map(([id, name, after, ...decks]) => ({ id, name, after, decks, unlock: route.findIndex(r => r.name === after) + 1 }));

// A trainer who opens a new set awards its first pack. Use the encounter
// position so rearranging the shop display cannot change area rewards.
export function rewardSet(index) {
  return stock.reduce((best, set) =>
    set.unlock <= index + 1 && set.unlock > best.unlock ? set : best,
    stock.find(set => set.unlock === 0));
}

// Use Arcade's Classic grouping for the catalog. Anime trainers have no booster.
const setsByGroup = {
  theme: 'base1', jungle: 'base2', fossil: 'base3', base2: 'base4',
  rocket: 'base5', gym1: 'gym1', gym2: 'gym2',
};
export const catalog = DECK_GROUPS.map(group => ({
  group,
  set: stock.find(s => s.id === setsByGroup[group]),
  decks: Object.keys(DECKS).filter(key => DECKS[key].format === 'classic' && DECKS[key].group === group),
}));

const single = 80;
export const prices = { pack: single, deck: 5 * single };
export const bundles = [
  ...[1, 5, 10].map(count => ({ count, cost: count * single })),
  { count: 24, cost: 20 * single },
  { count: 36, cost: 2100 },
];

export function deckError(list, owned, cards) {
  if (!list || typeof list !== 'object' || Array.isArray(list)) return 'Invalid deck.';
  let total = 0, basic = false;
  const counts = new Map();
  for (const [id, n] of Object.entries(list)) {
    if (!Object.hasOwn(owned, id) || !Number.isInteger(n) || n < 1 || n > owned[id]) return 'Use only cards you own.';
    const c = cards[id];
    if (c.kind === 'pokemon' && c.stage === 0) basic = true;
    total += n;
    if (c.kind === 'energy' && !c.special) continue;
    counts.set(c.name, (counts.get(c.name) || 0) + n);
    if (counts.get(c.name) > 4) return 'Maximum four copies of ' + c.name + '.';
  }
  if (total !== 60) return 'Choose exactly 60 cards.';
  if (!basic) return 'Include a Basic Pokémon.';
}
