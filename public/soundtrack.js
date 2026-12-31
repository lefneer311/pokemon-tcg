export const tunes = {
  arcade: 'Arcade', story: 'Story', table: 'Battle Table',
  rooftop: 'Rooftop Rally', drift: 'Cloud Drift', circuit: 'Neon Circuit',
  lanterns: 'Paper Lanterns', summit: 'Summit Trail', midnight: 'Midnight Crossing',
  relay: 'Rocket Relay', grove: 'Hidden Grove', tide: 'Turning Tide', finale: 'Final Round',
  fern: 'Fernlight Café', ferry: 'Island Ferry', starlit: 'Starlit Waltz',
  voltage: 'Voltage Rush', sparring: 'Sparring Partners', pursuit: 'Prism Pursuit',
  faultline: 'Faultline March', ripples: 'Racing Ripples', breaker: 'Circuit Breaker',
  petals: 'Petal Dance', smoke: 'Smoke and Shadows', parallax: 'Parallax',
  caldera: 'Caldera Run', bedrock: 'Bedrock Crown', thunderhead: 'Thunderhead',
  glacier: 'Glacier Palace', iron: 'Iron Resolve', willow: 'Willow Lanterns',
  wyrm: 'Wings of Valor', laurel: 'Laurel Summit',
  whiteout: 'Whiteout', sunfall: 'Sunfall', singularity: 'Singularity',
};

const gymThemes = new Map([
  ['Brock','faultline'], ['Misty','ripples'], ['Lt. Surge','breaker'], ['Erika','petals'],
  ['Koga','smoke'], ['Sabrina','parallax'], ['Blaine','caldera'], ['Giovanni','bedrock'],
]);
const leagueThemes = new Map([
  ['Lorelei','glacier'], ['Bruno','iron'], ['Agatha','willow'], ['Lance','wyrm'],
  ['Champion Gary','laurel'],
]);
// Expeditions identify their opponent by lead card, independent of the unlock trainer.
const legendaryThemes = new Map([
  ['base3-15','thunderhead'], ['base3-2','whiteout'], ['base3-12','sunfall'], ['base1-10','singularity'],
]);

export function battleTheme(scene) {
  const theme = scene?.badge ? gymThemes.get(scene.name) : legendaryThemes.get(scene?.enemy?.lead);
  return theme ?? leagueThemes.get(scene?.name) ?? 'table';
}

export function playlist(saved) {
  const ids = Object.keys(tunes);
  const selected = ids.filter(id => Array.isArray(saved?.songs) && saved.songs.includes(id));
  const mode = [...ids, 'shuffle'].includes(saved?.mode) ? saved.mode : 'default';
  return { mode, songs: selected.length ? selected : ids, remaining: [], last: null };
}

export function advance(list) {
  if (!list.remaining.length) list.remaining = [...list.songs];
  const choices = list.remaining.filter(id => id !== list.last || list.remaining.length === 1);
  list.last = choices[Math.floor(Math.random() * choices.length)];
  list.remaining.splice(list.remaining.indexOf(list.last), 1);
  return list.last;
}
