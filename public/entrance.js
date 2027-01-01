import { cast, ceruleanPaintings, ceruleanCast, celadonCast, celadonPaintings, vermilionCast, vermilionPaintings, brockSources, pewterScene, pewterPaintings } from './brock.js';
import { CARDS, DECKS, TYPES, storyImages } from './cards.js';
import { gameArt, slug } from './artwork.js';
import { environment } from './story-art.js';

// Supporter pairs face the trainer on the right. Mirror the two left-facing pairs.
const supporters = new Map([
  ['Brock',0], ['Misty',1], ['Lt. Surge',2], ['Erika',3],
  ['Koga',4], ['Sabrina',4], ['Blaine',0], ['Giovanni',5],
  ['Lorelei',1], ['Bruno',2], ['Agatha',4], ['Lance',5], ['Champion Gary',5],
]);

export function entrance(scene) {
  const pair = supporters.get(scene?.name);
  if (pair === undefined) return;
  return {
    background: environment(scene),
    trainer: gameArt('entrances', slug(scene.name)),
    fans: gameArt('entrances', 'fans-' + pair),
    flip: pair === 2 || pair === 5,
    cards: (scene.featured || DECKS[scene.deck].featured).map(id => CARDS[id]),
  };
}

function add(parent, tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

function layer(parent, className, url, fallback) {
  const img = add(parent, 'img', className);
  img.alt = '';
  img.onerror = () => {
    if (fallback) {
      img.src = fallback;
      fallback = null;
    } else img.remove();
  };
  img.src = url;
  return img;
}
const cinematic = new Map([
  ['Brock', [cast, pewterPaintings, 'boulder']],
  ['Misty', [ceruleanCast, ceruleanPaintings, 'cascade']],
  ['Lt. Surge', [vermilionCast, vermilionPaintings, 'thunder']],
  ['Erika', [celadonCast, celadonPaintings, 'rainbow']],
]);

// Only approved artwork is included. Add individual [card ID, depth role]
// pairs to the final array as they pass review, independently of deck order.
export const leagueLineups = new Map([
  ['Koga', ['Fuchsia City Gym', 'soul', '#cca2ff', [['gym2-9','rear'],['gym2-47','middle'],['gym2-50','front']]]],
  ['Sabrina', ['Saffron City Gym', 'marsh', '#ffa2cb', [['gym2-55','rear'],['gym2-58','middle'],['gym2-16','front']]]],
  ['Blaine', ['Cinnabar Island Gym', 'volcano', '#ffad68', [['gym2-32','rear'],['gym2-31','middle'],['gym2-1','front']]]],
  ['Giovanni', ['Viridian City Gym', 'earth', '#ffc073', [['gym2-42','rear'],['gym2-44','middle'],['gym2-45','front']]]],
  ['Lorelei', ['Elite Four  ·  I', null, '#96efff', [['base3-2','rear'],['base1-25','middle'],['base3-10','front']]]],
  ['Bruno', ['Elite Four  ·  II', null, '#ffc492', [['base1-7','rear'],['base3-7','middle'],['base1-8','front']]]],
  ['Agatha', ['Elite Four  ·  III', null, '#cdb1ff', [['base3-34','rear'],['base3-6','middle'],['base3-5','front']]]],
  ['Lance', ['Elite Four  ·  IV', null, '#ffab98', [['base1-6','rear'],['base1-18','middle'],['base3-4','front']]]],
  ['Champion Gary', ['Kanto Champion', null, '#ffdf75', [['base4-19','rear'],['base4-63','middle'],['base4-46','front']]]],
]);
for (const [name, [,badge,,approved]] of leagueLineups) {
  const members = approved.map(([id,role])=>({
    id, role, name:CARDS[id].name.replace(/^.*'s /,''),
  }));
  const paintings = Object.fromEntries(members.map(({id})=>['entrances-'+id, 'art/entrances/'+id+'.webp']));
  cinematic.set(name,[members,paintings,badge]);
}

export function showEntrance(dialog, scene, art) {
  const lineup = cinematic.get(scene.name);
  if (lineup) {
    const [members, paintings, badge] = lineup;
    const sources = brockSources(art.cards, {...paintings, ...storyImages}, members);
    if (sources.every(Boolean)) {
      const panel = pewterScene({...art, title:scene.name, billing:leagueLineups.get(scene.name), badge:badge && gameArt('badges',badge)}, sources, () => {
        if (panel.parentNode !== dialog || panel.className !== 'pewter') return;
        panel.replaceChildren();
        standardEntrance(panel, scene, art, true);
      }, members);
      dialog.append(panel);
      return panel;
    }
  }
  return standardEntrance(add(dialog, 'section', 'league-entry'), scene, art);
}

function standardEntrance(panel, scene, art, cardsOnly=false) {
  panel.className = 'league-entry';
  panel.style.backgroundImage = 'url("' + art.background + '")';
  layer(panel, 'entry-fans' + (art.flip ? ' flipped' : ''), art.fans);
  layer(panel, 'entry-hero', art.trainer);
  const title = add(panel, 'div', 'entry-title');
  if (scene.badge) layer(title, 'entry-badge', gameArt('badges', slug(scene.badge)));
  add(title, 'div', 'entry-place', scene.place + (scene.badge ? ' Gym' : ''));
  add(title, 'strong', '', scene.name);
  if (leagueLineups.has(scene.name)) return panel;
  const team = add(panel, 'div', 'entry-team');
  for (const card of art.cards) {
    const slot = add(team, 'div', 'entry-member');
    slot.style.setProperty('--element', TYPES[card.type].color);
    const frame = add(slot, 'div', 'entry-art');
    // A supplied transparent painting takes precedence over the card illustration.
    const painting = !cardsOnly && storyImages['entrances-' + card.id];
    if (painting) {
      slot.classList.add('painted-member');
      layer(frame, 'entry-painting', painting);
    } else {
      const mark = add(frame, 'span', 'ei ei-' + card.type);
      mark.title = card.type;
      add(mark, 'i', '');
      add(frame, 'small', '', card.hp + ' HP');
      // Some classic prints are text-only SVG rules sheets without an art window.
      if (!card.img.startsWith('data:')) {
        const print = layer(frame, 'entry-print', card.img, card.imgLarge !== card.img && card.imgLarge);
        print.onload = () => print.classList.add('loaded');
      }
    }
    add(slot, 'span', '', card.name.replace(scene.name + "'s ", ''));
  }
  return panel;
}
