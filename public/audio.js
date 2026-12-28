import { t } from './i18n.js';

// Keep playback independent of animation speed and game state transitions.
const music = document.querySelector('#opt-music');
const effects = document.querySelector('#opt-effects');
const track = new Audio('audio/table.mp3');
track.loop = true;
track.volume = 0.28;
const clips = new Map();
let playing = false;
let previewing = false;

function syncMusic() {
  if ((!playing && !previewing) || !music.checked || document.hidden) {
    track.pause();
  } else if (track.paused) {
    // An interrupted preload can leave the element unusable until it is reloaded.
    if (track.error) track.load();
    track.play().catch(error => {
      // A restored match may need the next user gesture. Pausing cancels pending play.
      if (!['NotAllowedError', 'AbortError'].includes(error.name)) console.warn('Match music unavailable', error);
    });
  }
}

export function matchAudio(active) {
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

for (const toggle of [music, effects]) {
  try {
    const saved = localStorage.getItem(toggle.id);
    if (saved !== null) toggle.checked = saved === 'true';
  } catch { /* Storage may be disabled. */ }
  toggle.addEventListener('change', () => {
    try { localStorage.setItem(toggle.id, String(toggle.checked)); } catch { /* Session only. */ }
    if (toggle === music) syncMusic();
    else if (effects.checked) cue('card');
    else for (const clip of clips.values()) clip.pause();
  });
}
document.addEventListener('visibilitychange', syncMusic);
document.addEventListener('click', syncMusic);
document.addEventListener('keydown', syncMusic);
document.addEventListener('pointerup', syncMusic);
window.addEventListener('online', syncMusic);

// Mirror the match switches so storage, effects previews and playback have one owner.
export function openAudio() {
  const panel = document.createElement('dialog');
  panel.className = 'audio-panel';
  panel.setAttribute('aria-label', t('ui.audio'));
  panel.innerHTML = '<h2></h2><form method="dialog"><button class="primary"></button></form>';
  panel.querySelector('h2').textContent = t('ui.audio');
  panel.querySelector('button').textContent = t('ui.close');
  for (const original of [music, effects]) {
    const row = original.closest('label').cloneNode(true);
    const toggle = row.querySelector('input');
    toggle.removeAttribute('id');
    toggle.checked = original.checked;
    toggle.onchange = () => {
      if (original === music) previewing = toggle.checked;
      original.checked = toggle.checked;
      original.dispatchEvent(new Event('change'));
    };
    panel.querySelector('form').before(row);
  }
  panel.onclose = () => {
    previewing = false;
    syncMusic();
    panel.remove();
  };
  document.body.append(panel);
  panel.showModal();
}
