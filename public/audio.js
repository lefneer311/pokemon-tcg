import { musicTrack } from './music-player.js';
import { tunes, playlist, battleTheme, advance } from './soundtrack.js';
import { t } from './i18n.js';

// Keep playback independent of animation speed and game state transitions.
const music = document.querySelector('#opt-music');
const menu = document.querySelector('#opt-menu-music');
const effects = document.querySelector('#opt-effects');
const tracks = new WeakMap();
function loadList(key) {
  try { return playlist(JSON.parse(localStorage.getItem(key))); }
  catch { return playlist(); }
}
const lists = { match: loadList('match-playlist'), menu: loadList('menu-playlist') };
let current, opening;
export const splashMs = 10000;

export function endSplash() {
  stopVenue();
  if (!opening) return;
  const early = performance.now() < opening.until;
  opening = null;
  if (early) {
    current?.pause();
    syncMusic();
  }
}

function choose(list, fallback) {
  const id = list.mode === 'default' ? fallback :
    list.mode === 'shuffle' ? list.last || advance(list) : list.mode;
  // Keep each playlist's progress independent, even when both use the same song.
  const plays = list.mode === 'shuffle' && list.songs.length > 1 ? 3 : Infinity;
  const prior = tracks.get(list);
  if (prior?.id === id && prior.plays === plays) return prior.audio;
  const audio = musicTrack(id, () => {
    if (current !== audio || list.mode !== 'shuffle') return;
    advance(list);
    syncMusic();
  }, plays);
  tracks.set(list, { id, plays, audio });
  return audio;
}
const clips = new Map();
let playing = false;
let matchTheme = 'table';
let previewing = false;

function syncMusic() {
  let track;
  if (!document.hidden) {
    if (playing || previewing) {
      if (music.checked) track = choose(lists.match, matchTheme);
    } else if (menu.checked && !document.querySelector('#start').hidden) {
      track = choose(lists.menu, document.querySelector('dialog.kanto[open], dialog[data-campaign][open]') ? 'story' : 'arcade');
    }
  }
  if (current !== track) {
    current?.pause();
    current = track;
  }
  if (track && !track.paused) track.resume();
  if (track?.paused) {
    const seconds=opening ? (opening.until-performance.now())/1000 : 0;
    track.play(seconds>0 ? {theme:opening.theme,seconds} : undefined).catch(error => {
      // A restored match may need the next user gesture. Pausing cancels pending play.
      if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn('Match music unavailable', error);
    });
  }
}

export function matchAudio(active, scene, splash=false) {
  matchTheme = battleTheme(scene);
  const leadIn = active && splash && matchTheme !== 'table';
  if (opening || leadIn) {
    current?.pause();
    current=null;
    tracks.delete(lists.match);
  }
  opening=leadIn
    ? {theme:matchTheme,until:performance.now()+splashMs} : null;
  playing = active;
  syncMusic();
}

let crowd, venue;
function stopVenue() {
  for (const name of [crowd, venue]) clips.get(name)?.pause();
  crowd = venue = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopVenue();
});
export function prepareCrowd(scene) {
  stopVenue();
  if (document.hidden) return;
  const theme = battleTheme(scene);
  venue = theme + '-venue';
  crowd = theme + '-crowd';
  cue(venue);
  if (effects.checked && !clips.has(crowd)) clips.set(crowd, new Audio('audio/' + crowd + '.mp3'));
}
export function cheer() {
  if (crowd) cue(crowd);
}
export function cue(name) {
  if (!effects.checked || document.hidden) return;
  if (!clips.has(name)) clips.set(name, new Audio('audio/' + name + '.mp3'));
  const clip = clips.get(name);
  clip.volume = name===crowd ? .31 : name===venue ? .11 : .52;
  clip.currentTime = 0;
  clip.play().catch(() => {});
}

for (const toggle of [music, menu, effects]) {
  // Respect existing music preferences until the player sets a separate menu choice.
  if (toggle === menu) menu.checked = music.checked;
  try {
    const saved = localStorage.getItem(toggle.id);
    if (saved !== null) toggle.checked = saved === 'true';
    else if (toggle === menu) localStorage.setItem(menu.id, String(menu.checked));
  } catch { /* Storage may be disabled. */ }
  toggle.addEventListener('change', () => {
    try { localStorage.setItem(toggle.id, String(toggle.checked)); } catch { /* Session only. */ }
    if (toggle !== effects) syncMusic();
    else if (effects.checked) cue('card');
    else for (const clip of clips.values()) clip.pause();
  });
}
// Story Mode is a modal above the Arcade screen. Closing it can also start a battle.
export function watchStoryMenu(dialog) {
  new MutationObserver(syncMusic).observe(dialog, { attributeFilter: ['open'] });
}
document.addEventListener('visibilitychange', syncMusic);
document.addEventListener('click', syncMusic);
document.addEventListener('keydown', syncMusic);
document.addEventListener('pointerup', syncMusic);
window.addEventListener('online', syncMusic);

function picker(row, kind, preview) {
  const list = lists[kind];
  const box = document.createElement('div');
  box.className = 'tune-picker';
  const title = t(kind === 'match' ? 'ui.music' : 'ui.menuMusic');
  box.innerHTML = `<select aria-label="${title}"></select>
    <details><summary></summary><div></div></details>`;
  const select = box.querySelector('select');
  const details = box.querySelector('details');
  const summary = box.querySelector('summary');
  const choices = box.querySelector('div');
  select.add(new Option(t('ui.tuneDefault'), 'default'));
  select.add(new Option(t('ui.tuneShuffle'), 'shuffle'));
  for (const [id, name] of Object.entries(tunes)) {
    select.add(new Option(name, id));
    const label = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.value = id;
    check.checked = list.songs.includes(id);
    label.append(check, name);
    choices.append(label);
  }
  select.value = list.mode;
  const boxes = [...choices.querySelectorAll('input')];
  function render() {
    details.hidden = list.mode !== 'shuffle';
    summary.textContent = t('ui.tuneSongs') + ' · ' + list.songs.length + '/' + boxes.length;
    for (const check of boxes) check.disabled = check.checked && list.songs.length === 1;
  }
  function update() {
    const songs = boxes.filter(check => check.checked).map(check => check.value);
    list.mode = select.value;
    list.songs = songs;
    if (!songs.includes(list.last)) list.last = null;
    list.remaining = songs.filter(id => id !== list.last);
    try { localStorage.setItem(kind + '-playlist', JSON.stringify({ mode: list.mode, songs })); }
    catch { /* Session only. */ }
    if (preview) previewing = kind === 'match' && music.checked;
    render();
    syncMusic();
  }
  select.onchange = () => {
    details.open = select.value === 'shuffle';
    update();
  };
  choices.onchange = update;
  render();
  row.after(box);
}

export function refreshMusicSettings() {
  document.querySelectorAll('#settings .tune-picker').forEach(box => box.remove());
  picker(music.closest('label'), 'match', false);
  picker(menu.closest('label'), 'menu', false);
}

// Mirror the match switches so storage, effects previews and playback have one owner.
export function openAudio() {
  const panel = document.createElement('dialog');
  panel.className = 'audio-panel';
  panel.setAttribute('aria-label', t('ui.audio'));
  panel.innerHTML = '<h2></h2><form method="dialog"><button class="primary"></button></form>';
  panel.querySelector('h2').textContent = t('ui.audio');
  panel.querySelector('button').textContent = t('ui.close');
  for (const original of [music, menu, effects]) {
    const row = original.closest('label').cloneNode(true);
    const toggle = row.querySelector('input');
    toggle.removeAttribute('id');
    toggle.checked = original.checked;
    toggle.onchange = () => {
      if (original !== effects) previewing = original === music && toggle.checked;
      original.checked = toggle.checked;
      original.dispatchEvent(new Event('change'));
    };
    panel.querySelector('form').before(row);
    if (original !== effects) picker(row, original === music ? 'match' : 'menu', true);
  }
  panel.onclose = () => {
    previewing = false;
    syncMusic();
    panel.remove();
  };
  document.body.append(panel);
  panel.showModal();
}
