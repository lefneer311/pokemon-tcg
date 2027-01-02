// Rock species share the TCG Fighting type. Match owner-prefixed names too.
const rock = /\b(geodude|graveler|golem|onix|rhyhorn|rhydon|rhyperior|sudowoodo|aerodactyl|kabuto|kabutops|omanyte|omastar|larvitar|pupitar|tyranitar|regirock|lunatone|solrock|nosepass|gigalith|lycanroc)\b/i;
const sounds = {
  Water:'splash', Fire:'blaze', Grass:'leaves', Psychic:'psyche',
  Metal:'metal', Darkness:'shadow', Dragon:'roar', Rock:'rock',
};

export function hitSound({n, notes}, type, name='', move='') {
  if (notes.includes('miss')) return 'miss';
  if (!n) return 'guard';
  if (notes.includes('burn')) return 'blaze';
  if (notes.includes('poison')) return 'bubbles';
  if (type === 'Lightning') return n >= 50 || /thunder|bolt|shock/i.test(move) ? 'jolt' : 'sizzle';
  if (type === 'Fighting') {
    if (rock.test(name) || /rock|boulder|earthquake|stone/i.test(move)) return 'rock';
    return n >= 50 || /slam|stomp/i.test(move) ? 'thud' : 'whap';
  }
  if (type === 'Water' && /bubble/i.test(move)) return 'bubbles';
  if (type === 'Colorless' && /wing|gust|wind|fly/i.test(move)) return 'gust';
  return sounds[type] || 'hit';
}

// Multiplayer attachment events carry a public card reference. Buzzap's
// chosen Energy type belongs to the instance, not the printed Electrode.
const energyTypes = new Set(['Grass','Fire','Water','Lightning','Psychic','Fighting','Colorless','Darkness','Metal']);
export function attachmentSound(card, definitions) {
  const type = card.buzz || card.energyType || definitions[card.id]?.energyType;
  if (energyTypes.has(type)) return 'energy-' + type.toLowerCase();
  return type?.includes('|') ? 'energy-multi' : 'card';
}
