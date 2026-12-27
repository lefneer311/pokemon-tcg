import { CARDS, DECKS } from './cards.js';
import { route, stock, prices, deckError } from './kanto.js';

export async function storyRequest(op, fields = {}) {
  const res = await fetch('/api/story', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, ...fields }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || 'Could not load account.');
  return data;
}
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const sum = list => Object.values(list).reduce((n, v) => n + v, 0);
const art = id => `<img loading="lazy" src="${esc(CARDS[id].img)}" alt="${esc(CARDS[id].name)}">`;
const tabs = ['Journey', 'Shop', 'Collection & decks'];

export function openStory(start) {
  const dialog = document.createElement('dialog');
  dialog.className = 'kanto';
  document.body.append(dialog);
  const el = s => dialog.querySelector(s);
  const all = s => dialog.querySelectorAll(s);
  let p, page = 0, selected = 'ash', busy = false;
  const choices = () => [...p.decks.map(id => ({ ...DECKS[id], id })), ...p.custom];
  const options = () => choices().map(d => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}${d.format ? '' : ' · Custom'}</option>`).join('');
  dialog.onclose = () => dialog.remove();

  async function refresh(op = 'profile', fields, reward) {
    if (busy) return;
    busy = true;
    dialog.setAttribute('aria-busy', 'true');
    try {
      p = await storyRequest(op, fields);
      if (op === 'save') selected = fields.id || p.custom.at(-1).id;
      if (!p.name || !choices().some(d => d.id === selected)) selected = 'ash';
      render(reward || p.reward);
    } catch (e) {
      el('[role=alert]').textContent = e.message;
    } finally {
      busy = false;
      dialog.removeAttribute('aria-busy');
    }
  }
  function render(reward) {
    dialog.innerHTML = `
      <div class="kt-bar"><strong>Kanto League</strong>
        ${p?.name ? `<span>${esc(p.name)}</span><b>● ${p.coins} coins</b><button id="kt-out">Sign out</button>` : ''}
        <button id="kt-back">Arcade</button></div>
      ${p?.name ? `<nav>${tabs.map((t, i) => `<button aria-pressed="${page === i}">${t}</button>`).join('')}</nav>` : ''}
      <div role="alert"></div><section></section>`;
    el('#kt-back').onclick = () => dialog.close();
    dialog.scrollTop = 0;
    if (!p) return;
    if (!p.name) {
      page = 0;
      el('section').innerHTML = `<div class="kt-login"><div>
        <small>Classic • Story Mode</small><h2>From Pallet Town to the League</h2>
        <p>Start with Ash’s deck. Earn eight badges, open boosters and build a team to challenge Gary.</p>
        <div class="kt-fan">${DECKS.ash.featured.map(art).join('')}</div></div>
        <form><h3>Trainer account</h3>
        <label>Trainer name<input name="name" required pattern="[A-Za-z0-9_\\-]{3,24}" autocomplete="username" placeholder="3–24 letters, digits, _ or -"></label>
        <label>Password<input type="password" name="password" required minlength="8" maxlength="128" autocomplete="current-password" placeholder="At least 8 characters"></label>
        <button class="primary" value="login">Sign in</button><button value="register">Create account</button>
        <small>Sign in on any device on this server to resume between battles.</small></form></div>`;
      el('form').onsubmit = e => {
        e.preventDefault();
        refresh(e.submitter?.value || 'login', Object.fromEntries(new FormData(e.target)));
      };
      return;
    }
    el('#kt-out').onclick = () => refresh('logout');
    all('nav button').forEach((b, i) => b.onclick = () => { page = i; render(); });
    [journey, shop, builder][page]();
    if (reward) {
      el('section').insertAdjacentHTML('afterbegin', `<div class="kt-prize">
        <button>Continue</button><h3>${reward.coins ? 'Victory! +' + reward.coins + ' coins' : 'Added to collection'}</h3>
        ${reward.deck ? `Deck unlocked · ${esc(DECKS[reward.deck].name)}` : ''}
        ${reward.cards ? `<div class="kt-pulls">${reward.cards.map(id => `<div>${art(id)}${esc(CARDS[id].name)}</div>`).join('')}</div>` : ''}</div>`);
      el('.kt-prize button').onclick = () => el('.kt-prize').remove();
    }
  }
  function journey() {
    const badges = route.slice(0, p.progress).filter(r => r.badge);
    let index = Math.min(p.progress, route.length - 1);
    el('section').innerHTML = `<div class="kt-badges"><b>${badges.length}/8 badges</b>
      ${route.filter(r => r.badge).map(r => `<span class="${badges.includes(r) ? 'earned' : ''}">${r.badge}</span>`).join('')}</div>
      <div class="kt-road"><div class="kt-stops">${route.map((r, i) =>
        `<button ${i > p.progress ? 'disabled' : ''}>${i < p.progress ? '✓' : i + 1} · ${r.place}${r.badge ? ' ◆' : ''}</button>`).join('')}</div>
      <div class="kt-encounter"></div></div>`;
    function focus(i) {
      index = i;
      const r = route[i], repeat = i < p.progress;
      all('.kt-stops button').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      const featured = DECKS[r.deck]?.featured || (i === 0 ? ['base1-45','base2-33','base1-69'] : ['base1-57','base1-27','base1-48']);
      el('.kt-encounter').innerHTML = `
        <small>${p.progress === route.length ? 'Kanto Champion • ' : ''}${r.place} • ${r.badge ? r.badge + ' Badge' : 'Classic'}</small>
        <h2>${r.name}</h2><div class="kt-fan">${featured.map(art).join('')}</div>
        <p>${r.text}</p><b>${repeat ? (r.badge ? 60 : 35) + ' coins' : r.badge ? '350 coins + ' + esc(DECKS[r.deck].name) : '120 coins + booster'}</b>
        <div class="kt-controls"><label>Battle deck <select>${options()}</select></label>
        <button class="primary">${repeat ? 'Rematch' : 'Battle'}</button></div>`;
      el('select').onchange = e => selected = e.target.value;
      el('.kt-encounter button').onclick = () => {
        if (busy) return;
        dialog.close();
        start(selected, { name: p.name, index }, reward => {
          document.body.append(dialog);
          dialog.showModal();
          refresh('profile', {}, reward);
        });
      };
    }
    all('.kt-stops button').forEach((b, i) => b.onclick = () => focus(i));
    focus(index);
    el('.kt-stops').scrollTop = Math.max(0, (index - 2) * 44);
  }
  function shop() {
    el('section').innerHTML = `<h2>Poké Mart</h2><p>Each booster adds 10 random cards from this set’s playable pool. Decks add all 60 cards.</p>
      ${stock.map(s => `<div class="kt-stock"><b>${s.name}</b>
        ${s.unlock > p.progress ? 'Unlock after defeating ' + s.after : `
          <button data-pack="${s.id}" ${p.coins < prices.pack ? 'disabled' : ''}>Booster · ${prices.pack}</button>
          ${s.decks.map(key => `<button data-deck="${key}" ${p.decks.includes(key) || p.coins < prices.deck ? 'disabled' : ''}>
            ${esc(DECKS[key].name)} · ${p.decks.includes(key) ? 'Owned' : prices.deck}</button>`).join('')}`}</div>`).join('')}`;
    all('.kt-stock button').forEach(b => b.onclick = () => {
      const [op, id] = Object.entries(b.dataset)[0];
      refresh(op, { id });
    });
  }
  function builder() {
    const base = choices().find(d => d.id === selected);
    const list = { ...base.list };
    el('section').innerHTML = `<div class="kt-controls">
      <label>Load deck <select id="kt-load">${options()}</select></label>
      <input maxlength="32" id="kt-name" aria-label="Deck name" value="${esc(base.format ? base.name + ' remix' : base.name)}">
      <button class="primary" id="kt-save">Save ${base.format ? 'copy' : 'changes'}</button>
      ${base.format ? '' : '<button id="kt-copy">Save copy</button><button id="kt-delete">Delete</button>'}
      <button id="kt-clear">Clear list</button></div>
      <div class="kt-controls"><strong></strong><span id="kt-hint"></span></div>
      <div class="kt-controls"><b>${sum(p.owned)} owned</b>
      <input type="search" placeholder="Search name or type" aria-label="Search collection">
      <select aria-label="Filter collection" id="kt-kind"><option value="">All cards</option><option value="list">In deck</option><option value="pokemon">Pokémon</option><option value="energy">Energy</option><option value="trainer">Trainer</option></select>
      <select id="kt-set" aria-label="Filter set"><option value="">All sets</option>${stock.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></div>
      <div class="kt-cards"></div>`;
    el('#kt-load').onchange = e => { selected = e.target.value; builder(); };
    const save = id => refresh('save', { id, name: el('#kt-name').value, list });
    el('#kt-save').onclick = () => save(base.format ? null : selected);
    if (!base.format) {
      el('#kt-copy').onclick = () => save(null);
      el('#kt-delete').onclick = () => { if (confirm('Delete this custom deck? Your cards will stay in your collection.')) refresh('delete', { id: selected }); };
    }
    el('#kt-clear').onclick = () => { for (const id in list) delete list[id]; grid(); };
    function grid() {
      const error = deckError(list, p.owned, CARDS);
      el('.kt-controls strong').textContent = sum(list) + ' / 60 cards';
      el('#kt-hint').textContent = error || 'Ready to save';
      all('#kt-save,#kt-copy').forEach(b => b.disabled = !!error);
      const kind = el('#kt-kind').value, set = el('#kt-set').value;
      const query = el('input[type=search]').value.trim().toLowerCase();
      const ids = Object.keys(p.owned).filter(id => {
        const c = CARDS[id];
        return (!set || set === c.set) && (!kind || (kind === 'list' ? list[id] : c.kind === kind))
          && [c.name,c.type,c.energyType].join(' ').toLowerCase().includes(query);
      });
      el('.kt-cards').innerHTML = ids.map(id => `<div>${art(id)}<b>${esc(CARDS[id].name)}</b><small>${id} · ${p.owned[id]} owned</small>
        <div><button aria-label="Remove ${esc(CARDS[id].name)}" ${!list[id] ? 'disabled' : ''}>−</button>
        <strong>${list[id] || 0}</strong><button aria-label="Add ${esc(CARDS[id].name)}" ${list[id] === p.owned[id] ? 'disabled' : ''}>+</button></div></div>`).join('') || 'No matching cards.';
      all('.kt-cards button').forEach((b, i) => b.onclick = () => {
        const id = ids[Math.floor(i / 2)];
        list[id] = (list[id] || 0) + (i % 2 ? 1 : -1);
        if (!list[id]) delete list[id];
        grid();
      });
    }
    all('#kt-kind,#kt-set,input[type=search]').forEach(e => e.oninput = grid);
    grid();
  }
  render();
  dialog.showModal();
  refresh();
}
