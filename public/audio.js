import { tunes, playlist, advance } from './soundtrack.js';
import { t } from './i18n.js';

// Keep playback independent of animation speed and game state transitions.
const music = document.querySelector('#opt-music');
const menu = document.querySelector('#opt-menu-music');
const effects = document.querySelector('#opt-effects');
const tracks = new Map();
function loadList(key) {
  try { return playlist(JSON.parse(localStorage.getItem(key))); }
  catch { return playlist(); }
}
const lists = { match: loadList('match-playlist'), menu: loadList('menu-playlist') };
let current, activeList;

function choose(list, fallback) {
  const id = list.mode === 'default' ? fallback :
    list.mode === 'shuffle' ? list.last || advance(list) : list.mode;
  const audio = loop(id);
  audio.loop = list.mode !== 'shuffle' || list.songs.length === 1;
  activeList = list;
  return audio;
}

function loop(name) {
  if (!tracks.has(name)) {
    const audio = new Audio('audio/' + name + '.mp3');
    audio.onended = () => {
      if (current !== audio || !audio.ended || activeList.mode !== 'shuffle') return;
      advance(activeList);
      syncMusic();
    };
    audio.volume = name === 'table' ? 0.28 : 0.22;
    tracks.set(name, audio);
  }
  return tracks.get(name);
}
const clips = new Map();
let playing = false;
let previewing = false;

function syncMusic() {
  let track;
  if (!document.hidden) {
    if (playing || previewing) {
      if (music.checked) track = choose(lists.match, 'table');
    } else if (menu.checked && !document.querySelector('#start').hidden) {
      track = choose(lists.menu, document.querySelector('dialog.kanto[open], dialog[data-campaign][open]') ? 'story' : 'arcade');
    }
  }
  if (current !== track) {
    current?.pause();
    current = track;
  }
  if (track?.paused) {
    // An interrupted preload can leave the element unusable until it is reloaded.
    if (track.error) track.load();
    track.play().catch(error => {
      // A restored match may need the next user gesture. Pausing cancels pending play.
      if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn('Match music unavailable', error);
    });
  }
}

export function matchAudio(active) {
  if (active && !playing && lists.match.mode === 'shuffle') advance(lists.match);
  playing = active;
  syncMusic();
}

export function cue(name) {
  if (!effects.checked || document.hidden) return;
  if (!clips.has(name)) clips.set(name, new Audio('audio/' + name + '.mp3'));
  const clip = clips.get(name);
  clip.volume = 0.52;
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
