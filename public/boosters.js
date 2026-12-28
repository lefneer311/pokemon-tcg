// Inclusive collector-number ranges from the English set checklists at
// https://github.com/PokemonTCG/pokemon-tcg-data/tree/master/cards/en
// Holographic and secret rares share the rare slot. Basic Energy is separate.
const ranges = {
  base1: { Common: [[43,69],[91,95]], Uncommon: [[23,42],[80,90],[96,96]], Rare: [[1,22],[70,79]] },
  base2: { Common: [[49,64]], Uncommon: [[33,48]], Rare: [[1,32]] },
  base3: { Common: [[46,57],[59,62]], Uncommon: [[31,45],[58,58]], Rare: [[1,30]] },
  base4: { Common: [[65,100],[118,123]], Uncommon: [[33,64],[109,117],[124,124]], Rare: [[1,32],[101,108]] },
  base5: { Common: [[49,70],[78,79]], Uncommon: [[32,48],[73,77],[81,82]], Rare: [[1,31],[71,72],[80,80],[83,83]] },
  gym1: { Common: [[61,96],[121,126]], Uncommon: [[35,60],[105,120]], Rare: [[1,34],[97,104]] },
  gym2: { Common: [[60,99],[124,126]], Uncommon: [[31,59],[111,123]], Rare: [[1,30],[100,110]] },
};

export function rarity(card) {
  if (card.kind === 'energy' && !card.special) return 'Basic Energy';
  const number = Number(card.id.split('-')[1]);
  return Object.keys(ranges[card.set]).find(level =>
    ranges[card.set][level].some(([min, max]) => number >= min && number <= max));
}

export const packSlots = { Common: 5, 'Basic Energy': 1, Uncommon: 3, Rare: 1 };
export const packSize = Object.values(packSlots).reduce((n, count) => n + count, 0);
