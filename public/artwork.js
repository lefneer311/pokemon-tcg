// Keep the server's mount allowlist and the client lookup rules in sync.
export const folders=['trainers','decks','packs','routes','buildings','gyms','coins','sleeves','badges','scenes','stickers','maps'];
export const storyImages = {};
export const gameArt = (group,id) => storyImages[group+'-'+id] || `art/${group}/${id}.webp`;
export const slug=value=>String(value).toLowerCase().replaceAll('.','').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const aliases={
  'champion-gary':'gary',gary:'champion-gary',
  sam:'bug-catcher-sam',ivy:'lass-ivy',lass:'lass-ivy',rex:'biker-rex',ada:'scientist-ada'
};
export function trainerImage(images,name) {
  const id=slug(name);
  return images['trainers-'+id] || (aliases[id] && images['trainers-'+aliases[id]]);
}

export const versusScenes = ['versus','versus-woodland','versus-summit','versus-harbor','versus-conservatory'];
export function versusArt(random = Math.random) {
  return gameArt('scenes', versusScenes[Math.floor(random() * versusScenes.length)]);
}
