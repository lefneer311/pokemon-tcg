export const route = [
  ['Viridian Forest', 'Bug Catcher Sam', 'bugs', 'A swarm blocks the trail north. Knock out the larvae before they evolve.'],
  ['Pewter City', 'Brock', 'gym-brock', 'Break through the rock wall for your first badge.', 'Boulder'],
  ['Route 3', 'Youngster Ben', 'birds', 'A flock of Colorless Pokémon guards the road to Mt. Moon.'],
  ['Cerulean City', 'Misty', 'gym-misty', 'Bring Lightning to the pool at Cerulean Gym.', 'Cascade'],
  ['Route 6', 'Picnicker June', 'overgrowth', 'The underground path opens onto a field of vines.'],
  ['Vermilion City', 'Lt. Surge', 'lt-surge', 'Ground the electric surge at the harbor gym.', 'Thunder'],
  ['Rock Tunnel', 'Hiker Finn', 'blackout', 'Find a way past the boulders on the road to Lavender.'],
  ['Celadon City', 'Erika', 'erika', 'Cross the rooftop garden with a Fire deck ready.', 'Rainbow'],
  ['Cycling Road', 'Biker Rex', 'devastation', 'Race a Rocket recruit downhill to Fuchsia.'],
  ['Fuchsia City', 'Koga', 'koga', 'Watch for poison behind the invisible walls.', 'Soul'],
  ['Silph Co.', 'Rocket Grunt', 'trouble', 'Drive Team Rocket out of Silph Co. to reach the gym.'],
  ['Saffron City', 'Sabrina', 'sabrina', 'Face a psychic challenge beyond the warp tiles.', 'Marsh'],
  ['Route 21', 'Swimmer Kai', 'water-blast', 'Cross the channel to reach the fossil lab on Cinnabar Island.'],
  ['Cinnabar Lab', 'Scientist Ada', 'lockdown', 'Test the lab’s newly revived Pokémon to unlock Fossil stock.'],
  ['Cinnabar Island', 'Blaine', 'blaine', 'Keep Water on hand inside the volcano gym.', 'Volcano'],
  ['Route 22', 'Ace Trainer Lee', 'thunderstorm', 'Your last badge awaits back in Viridian.'],
  ['Viridian City', 'Giovanni', 'giovanni', 'Defeat the Rocket boss for entry to Victory Road.', 'Earth'],
  ['Victory Road', 'Black Belt Jin', 'bodyguard', 'Push through the final mountain pass.'],
  ['Indigo Plateau', 'Champion Gary', 'psych-out', 'Beat your rival to become the Kanto Champion.'],
].map(([place, name, deck, text, badge]) => ({ place, name, deck, text, badge }));

// Stock opens after clearing the named encounter.
export const stock = [
  ['base1', 'Base Set', null, 'brushfire', 'overgrowth', 'zap', 'blackout'],
  ['base2', 'Jungle', 'Brock', 'water-blast', 'power-reserve'],
  ['base4', 'Base Set 2', 'Misty', 'grass-chopper', 'hot-water', 'lightning-bug', 'psych-out'],
  ['gym1', 'Gym Heroes', 'Lt. Surge'],
  ['base5', 'Team Rocket', 'Biker Rex', 'devastation', 'trouble'],
  ['gym2', 'Gym Challenge', 'Sabrina', 'brock', 'misty'],
  ['base3', 'Fossil', 'Scientist Ada', 'lockdown', 'bodyguard', 'thunderstorm'],
].map(([id, name, after, ...decks]) => ({ id, name, after, decks, unlock: route.findIndex(r => r.name === after) + 1 }));
export const prices = { pack: 80, deck: 300 };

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
