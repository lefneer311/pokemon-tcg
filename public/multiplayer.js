import { t } from './i18n.js';
import { cue, matchAudio } from './audio.js';

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const label = x => esc(t(x.key, x.params));

function card(c) {
  const extra = c.hp == null ? '' : [c.hp + '/' + c.max + ' HP', ...c.energy, ...c.tools,
    ...c.status.map(s => t('st.' + s))].map(esc).join(' · ');
  return `<span class="mp-card"><img src="${esc(c.img)}" alt="" loading="lazy">
    <b>${esc(c.name)}</b><small>${extra}</small></span>`;
}

function inspectable(c) {
  return `<button class="mp-inspect" data-large="${esc(c.large || c.img)}">${card(c)}</button>`;
}

function side(p, who) {
  const stats = [['ui.deck', p.deck], ['ui.prizes', p.prizes], ['ui.handCount', p.count]]
    .filter(([, n]) => n != null).map(([key, n]) => esc(t(key)) + ' ' + n).join(' · ');
  return `<section><strong>${esc(t(who))}</strong> · ${stats}
    <div class="mp-row">${p.active ? '<small>' + esc(t('ui.active')) + '</small>' + inspectable(p.active) : ''}
      ${p.bench.length ? '<small>' + esc(t('ui.bench')) + '</small>' + p.bench.map(inspectable).join('') : ''}</div>
    ${p.discard.length ? '<details><summary>' + esc(t('ui.discard')) + ' (' + p.discard.length + ')</summary><div class="mp-row">' + p.discard.map(inspectable).join('') + '</div></details>' : ''}
  </section>`;
}

function render(view) {
  const q = view.prompt;
  const status = view.result ? { win: 'ui.youWin', loss: 'mp.loss', draw: 'ui.drawGame' }[view.result]
    : q ? q.title : 'mp.wait';
  const options = q?.options.map((o, i) => {
    const content = o.label ? label(o.label) : o.card ? card(o.card) : esc(t('ui.prizes')) + ' ' + (i + 1);
    return `<button data-choice="${i}">${content}</button>`;
  }).join('') || '';
  return `<div class="mp-board"><div>
    ${side(view.other, 'mp.other')}
    <p>${esc(t('ui.turn', { n: view.turn }))} · ${esc(view.stadium || '')} ${view.lastMove ? label(view.lastMove) : ''}</p>
    ${side(view.mine, 'pl.0')}
    <section><strong>${esc(t('ui.hand'))}</strong><div class="mp-row">${view.mine.hand.map(inspectable).join('')}</div></section>
    </div><section class="mp-choices"><h2 role="status">${esc(t(status, q?.params))}</h2>
    ${q?.text ? '<p>' + esc(t(q.text, q.params)) + '</p>' : ''}
    <div class="mp-row">${options}</div></section></div>`;
}

async function request(data) {
  const response = await fetch('/api/match', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(10000), keepalive: data.op === 'leave',
  });
  if (!response.ok) throw Error('Match request failed: ' + response.status);
  return response.json();
}

export function findMatch(deck, format) {
  const dialog = document.createElement('dialog');
  dialog.className = 'mp';
  dialog.innerHTML = `<header><b>${esc(t('mp.find'))} · ${esc(t('format.' + format))}</b>
    <button>${esc(t('ui.cancel'))}</button></header><div class="mp-content"></div>`;
  document.body.append(dialog);
  const content = dialog.querySelector('.mp-content');
  const leave = dialog.querySelector('button');
  content.textContent = t('mp.search');
  let token, seq = 0, finished = false, timer;
  function release() {
    clearTimeout(timer);
    if (token) request({ token, op: 'leave' }).catch(() => {});
    token = null;
    matchAudio(false);
  }
  function close() {
    if (seq && !finished && !confirm(t('mp.confirm'))) return;
    release();
    window.removeEventListener('pagehide', release);
    dialog.remove();
  }
  function end(key) {
    finished = true;
    if (key) content.textContent = t(key);
    leave.textContent = t('ui.close');
    release();
  }
  leave.onclick = close;
  dialog.oncancel = e => { e.preventDefault(); close(); };
  window.addEventListener('pagehide', release);
  dialog.showModal();

  async function poll() {
    try {
      const view = await request({ token, op: 'poll', seq });
      if (!token) return;
      if (view.result === 'left' || view.result === 'error') return end('mp.' + view.result);
      if (view.seq) {
        if (!seq) matchAudio(true);
        seq = view.seq;
        leave.textContent = t('mp.leave');
        content.innerHTML = render(view);
        if (view.result) {
          cue(view.result === 'win' ? 'victory' : 'finish');
          return end();
        }
        if (view.sound) cue(view.sound);
      }
      timer = setTimeout(poll, 750);
    } catch { if (token) end('mp.error'); }
  }
  content.onclick = async event => {
    const picture = event.target.closest('[data-large]');
    if (picture) {
      const preview = document.createElement('dialog');
      preview.className = 'mp-preview';
      preview.innerHTML = `<img src="${esc(picture.dataset.large)}" alt="${esc(picture.innerText)}">
        <button>${esc(t('ui.close'))}</button>`;
      dialog.append(preview);
      preview.onclick = () => preview.close();
      preview.onclose = () => preview.remove();
      preview.showModal();
      return;
    }
    const button = event.target.closest('[data-choice]');
    if (!button || !token) return;
    content.querySelectorAll('[data-choice]').forEach(b => { b.disabled = true; });
    cue('card');
    try {
      await request({ op: 'move', token, seq, index: Number(button.dataset.choice) });
    } catch { if (token) end('mp.error'); }
  };
  request({ op: 'join', deck }).then(data => {
    token = data.token;
    if (dialog.isConnected) poll();
    else request({ token, op: 'leave' }).catch(() => {});
  }).catch(() => end('mp.error'));
}
