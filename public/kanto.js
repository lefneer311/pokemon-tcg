import { DECKS, DECK_GROUPS } from './cards.js';

// The Elite Four share a draw and disruption package, with distinct evolution lines.
const support={'base1-91':4,'base1-88':2,'base1-92':2,'base1-93':2,'base1-95':2,'base1-84':2,'base1-81':2};
export const eliteDecks={
  lorelei:{...support,'base1-41':4,'base1-25':3,'base3-10':4,'base3-2':2,'base3-54':4,'base3-32':3,'base1-102':24},
  bruno:{...support,'base1-52':4,'base1-34':3,'base1-8':2,'base1-7':4,'base3-7':4,'base1-56':3,'base1-97':24},
  agatha:{...support,'base3-33':4,'base3-6':4,'base3-5':3,'base3-57':3,'base3-34':2,'base1-49':2,'base1-31':2,'base1-101':18,'base1-99':6},
  lance:{...support,'base1-26':4,'base1-18':4,'base3-4':3,'base1-35':4,'base1-6':3,'base3-10':2,'base1-102':20,'base1-96':4},
};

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
  ['Cinnabar Lab', 'Scientist Ada', 'lockdown', 'Test the lab’s newly revived Pokémon to unlock Fossil stock.'],
  ['Cinnabar Island', 'Blaine', 'blaine', 'Keep Water on hand inside the volcano gym.', 'Volcano'],
  ['Route 21', 'Swimmer Kai', 'water-blast', 'Surf north from Cinnabar toward Pallet Town, then return to Viridian for your last badge.'],
  ['Viridian City', 'Giovanni', 'giovanni', 'Defeat the Rocket boss for entry to Victory Road.', 'Earth'],
  ['Viridian Gym entrance', 'Tamer Vic', 'power-reserve', 'With the Earth Badge in hand, meet Vic outside the Gym on your way west.'],
  ['Route 22', 'Ace Trainer Lee', 'thunderstorm', 'Head west to the Pokémon League gate. All eight badges will be checked on Route 23.'],
  ['Victory Road', 'Black Belt Jin', 'bodyguard', 'Push through the final mountain pass.'],
  ['Elite Four I', 'Lorelei', 'lorelei', 'Ice lines the first chamber. Break through Lapras and Dewgong before Articuno freezes your Active Pokémon.', null, ['base3-2','base1-25','base3-10']],
  ['Elite Four II', 'Bruno', 'bruno', 'Bruno sends his fighters straight into the fray. Keep wounded Pokémon out of reach of Hitmonlee’s Stretch Kick.', null, ['base1-7','base1-8','base3-7']],
  ['Elite Four III', 'Agatha', 'agatha', 'The lights flicker. Watch your Bench for damage that Gengar can move into place for a knockout.', null, ['base3-6','base3-5','base3-34']],
  ['Elite Four IV', 'Lance', 'lance', 'Only the dragon master stands between you and Gary. Slow down Dragonair before it becomes Dragonite.', null, ['base1-18','base3-4','base1-6']],
  ['Indigo Plateau', 'Champion Gary', 'psych-out', 'Beat your rival to become the Kanto Champion.'],
].map(([place, name, deck, text, badge, featured]) => ({ place, name, deck, text, badge:badge || undefined, featured }));

export function winCoins(encounter, repeat, hard = false) {
  const standard = encounter.badge ? (repeat ? 245 : 350) : (repeat ? 85 : 120);
  return hard ? Math.round(standard * 1.25 / 5) * 5 : standard;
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
export const prices = { pack: single, deck: 5 * single, challenger: 500 };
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
