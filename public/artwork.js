// Keep the server's mount allowlist and the client lookup rules in sync.
export const folders=['trainers','decks','packs','routes','buildings','gyms','coins','sleeves','badges','scenes','stickers','maps','entrances'];
export const storyImages = {};
export const gameArt = (group,id) => storyImages[group+'-'+id] || `art/${group}/${id}.webp`;
export const slug=value=>String(value).toLowerCase().replaceAll('.','').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const aliases={
  'champion-gary':'gary',gary:'champion-gary',
  sam:'bug-catcher-sam',ivy:'lass-ivy',lass:'lass-ivy',rex:'biker-rex',ada:'scientist-ada'
};
const paintedTrainers = new Set([
  'red','blue','jeff','professor',
  'ace-trainer-lee','agatha','articuno','beauty-kim','biker-rex',
  'bird-keeper-finn','black-belt-jin','blaine','brock','bruno',
  'bug-catcher-sam','champion-gary','channeler-eve','collector-reed','engineer-max',
  'erika','explorer-sol','fisher-ned','fossil-hunter-cal','gambler-lou',
  'giovanni','hiker-finn','koga','lance','lass-ivy',
  'lorelei','lt-surge','mewtwo','misty','moltres',
  'picnicker-june','ranger-may','rocker-ray','rocket-grunt','sabrina',
  'sailor-gus','scientist-ada','swimmer-jan','swimmer-kai','swimmer-tess',
  'tamer-vic','youngster-ben','zapdos'
]);
export function bundledTrainer(name) {
  const id=slug(name);
  const key=paintedTrainers.has(id) ? id : aliases[id];
  return paintedTrainers.has(key) ? `art/trainers/${key}.webp` : undefined;
}
export function trainerImage(images,name) {
  const id=slug(name);
  return images['trainers-'+id] || (aliases[id] && images['trainers-'+aliases[id]]);
}

export const versusScenes = ['versus','versus-woodland','versus-summit','versus-harbor','versus-conservatory'];
export function versusArt(random = Math.random) {
  return gameArt('scenes', versusScenes[Math.floor(random() * versusScenes.length)]);
}
