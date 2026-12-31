export const tunes = {
  arcade: 'Arcade', story: 'Story', table: 'Battle Table',
  rooftop: 'Rooftop Rally', drift: 'Cloud Drift', circuit: 'Neon Circuit',
  lanterns: 'Paper Lanterns', summit: 'Summit Trail', midnight: 'Midnight Crossing',
  relay: 'Rocket Relay', grove: 'Hidden Grove', tide: 'Turning Tide', finale: 'Final Round',
  fern: 'Fernlight Café', ferry: 'Island Ferry', starlit: 'Starlit Waltz',
  voltage: 'Voltage Rush', sparring: 'Sparring Partners', pursuit: 'Prism Pursuit',
};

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
