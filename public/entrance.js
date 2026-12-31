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

export function showEntrance(dialog, scene, art) {
  const lineup = cinematic.get(scene.name);
  if (lineup) {
    const [members, paintings, badge] = lineup;
    const sources = brockSources(art.cards, {...paintings, ...storyImages}, members);
    if (sources.every(Boolean)) {
      const panel = pewterScene({...art, badge:gameArt('badges',badge)}, sources, () => {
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
