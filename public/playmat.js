import { DECKS } from './cards.js';
import { covers } from './deck-covers.js';
import { deckBox, badgeIcon } from './story-art.js';
import { skins, coinArt } from './league.js';

export { trainerKit } from './league.js';

export function equipment({key,cover,title,shortName,coin,box:boxId,trainer,badge,mark}) {
  const design=skins[boxId];
  const name=design?.name || DECKS[key]?.name || title || covers[cover]?.[0] || 'League';
  const box=trainer || design ? deckBox(undefined,design?.cover || cover,design?.title || title,boxId,shortName) : deckBox(key,cover ?? (key ? undefined : 'halo'),name,undefined,shortName);
  const skin=skins[coin];
  badge ??= skin?.badge;
  mark ??= skin?.mark;
  const colors=trainer ? [covers[cover][1],covers[cover][3]] : skin?.colors;
  const face=coinArt(coin) || skin?.face || (badge ? badgeIcon(badge) : mark ? `<svg viewBox="0 0 40 40"><text x="20" y="30" text-anchor="middle" font-family="sans-serif" font-size="29" font-weight="900" fill="currentColor">${mark}</text></svg>` : '<div class="pokeball"></div>');
  const label=trainer ? (badge || name)+' coin' : skin?.name || 'Standard gold coin';
  return {name,box,colors,face,label};
}
