import { DECKS } from './cards.js';
import { covers } from './deck-covers.js';
import { deckBox, badgeIcon } from './story-art.js';
import { skins } from './league.js';
import { route } from './kanto.js';

// Cover and mint mark. Leaders stamp their actual Journey badge.
const trainers = {
  'Bug Catcher Sam':['grove','✤'], 'Lass Ivy':['rose','✿'],
  Brock:['dune'], 'Youngster Ben':['summit','➤'], 'Fossil Hunter Cal':['jadepeak','◎'],
  'Gambler Lou':['gold','♠'], Misty:['jade'], 'Picnicker June':['grove','☀'],
  'Sailor Gus':['tide','⚓︎'], 'Lt. Surge':['flash'], 'Hiker Finn':['dune','▲'],
  'Channeler Eve':['orbit','☽'], 'Rocker Ray':['flash','♫'], Erika:['grove'],
  'Biker Rex':['forge','⚙︎'], 'Ranger May':['dusk','✥'], Koga:['dusk'],
  'Beauty Kim':['rose','♥'], 'Fisher Ned':['jade','≈'], 'Rocket Grunt':['forge','R'],
  Sabrina:['orbit'], 'Swimmer Jan':['frost','≋'], 'Explorer Sol':['frost','✳'],
  'Swimmer Kai':['jade','≋'], 'Scientist Ada':['halo','⚛︎'], Blaine:['ember'],
  'Ace Trainer Lee':['storm','♠'], 'Tamer Vic':['gold','✦'], Giovanni:['dune'],
  'Black Belt Jin':['jadepeak','✊︎'], 'Champion Gary':['gold','♛'],
  Zapdos:['storm','ϟ'], Articuno:['frost','❄︎'], Moltres:['ember','☀'], Mewtwo:['orbit','◈'],
};

export function trainerKit(index, name) {
  const trainer=route[index];
  const [cover,mark]=trainers[name] || ['halo','★'];
  return { cover, title:name, badge:trainer?.badge, mark, trainer:true };
}

export function equipment({key,cover,title,coin,trainer,badge,mark}) {
  const name=DECKS[key]?.name || title || covers[cover]?.[0] || 'League';
  const box=deckBox(key,key ? undefined : cover || 'halo',name);
  const skin=skins[coin];
  const colors=trainer ? [covers[cover][1],covers[cover][3]] : skin?.colors;
  const face=badge ? badgeIcon(badge) : mark ? `<svg viewBox="0 0 40 40"><text x="20" y="30" text-anchor="middle" font-family="sans-serif" font-size="29" font-weight="900" fill="currentColor">${mark}</text></svg>` : '<div class="pokeball"></div>';
  const label=trainer ? (badge || name)+' coin' : skin?.name || 'Standard gold coin';
  return {name,box,colors,face,label};
}
