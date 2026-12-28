import { promoFace } from './promos.js';
import { covers, theme, coverImage } from './deck-covers.js';
import { face } from './classic.js';
import { illustration, portrait, product, deckBox } from './story-art.js';
import { CARDS, DECKS, promos } from './cards.js';
import { regionMap } from './kanto-map.js';
import { finish, setSizes, slotsFor } from './boosters.js';
import { route, rewardSet, winCoins, catalog, stock, prices, bundles, deckError } from './kanto.js';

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
const artwork = id => CARDS[id] || promos[id];
const art = (id, clickable = false) => `<img ${clickable ? 'role="button" tabindex="0"' : ''} loading="lazy" data-art="${id}" src="${esc(artwork(id).img)}" alt="${esc(artwork(id).name)}">`;
const numbers = Object.keys(CARDS).filter(id=>Object.hasOwn(setSizes,CARDS[id].set));
const numberLabel = id => {
  const [set,n]=id.split('-');
  return stock.find(s=>s.id===set).name+' '+n+'/'+(set==='base5'?82:setSizes[set]);
};
const tabs = ['Journey', 'Shop', 'Collection', 'Decks', 'Promos'];

export function openStory(explainCard, start) {
  const dialog = document.createElement('dialog');
  dialog.className = 'kanto';
  document.body.append(dialog);
  const el = s => dialog.querySelector(s);
  const all = s => dialog.querySelectorAll(s);
  let hideBasic = false, editingDeck = false;
  let p, page = 0, selected = 'ash', busy = false;
  const choices = () => [...p.decks.map(id => ({ ...DECKS[id], id })), ...p.custom];
  const options = () => choices().map(d => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}${d.format ? '' : ' · Custom'}</option>`).join('');
  dialog.onclose = () => dialog.remove();

  let targetBattle;
  function objective(c) {
    return `Beat ${route[c.index].name} with ${esc(DECKS[c.deck].name)}. Opponent may take ${c.limit === 0 ? 'no Prizes' : 'at most '+c.limit+' Prize'+(c.limit===1?'':'s')}.`;
  }
  function promoGallery() {
    el('section').innerHTML = `<h2>Black Star Promos · ${p.promos.length} / 53</h2>
      <p>Earn each collectible once on a first win or rematch. Use the original deck. Promos are stored in this album and cannot enter battle decks.</p>
      <div class="kt-cards kt-album">${Object.values(promos).map(c => {
        const won = p.promos.includes(c.id), ready = c.index <= p.progress && p.decks.includes(c.deck);
        return `<div>${art(c.id,true)}<b>★ ${c.number} · ${esc(c.name)}</b>
          <small>${objective(c)}</small>
          ${won ? '<strong>✓ Collected</strong>' : `<button data-goal="${c.id}" ${ready?'':'disabled'}>${ready?'View challenge':'Locked'}</button>`}</div>`;
      }).join('')}</div>`;
    all('[data-goal]').forEach(b => b.onclick = () => {
      const c = promos[b.dataset.goal];
      targetBattle = c.index;
      selected = c.deck;
      page = 0;
      render();
      el('.kt-encounter').scrollIntoView({block:'nearest'});
    });
  }

  dialog.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const card = artwork(img.dataset.art);
    if (card && !img.src.startsWith('data:')) img.src = card.id.startsWith('basep-') ? promoFace(card) : face(card);
  }, true);
  function inspectImage(event) {
    const image = event.target.closest('.kt-cards img[data-art], .kt-pulls img[data-art]');
    if (!image) return;
    event.preventDefault();
    const card = artwork(image.dataset.art);
    const viewer = document.createElement('dialog');
    viewer.className = 'kt-viewer';
    viewer.innerHTML = `<button>Close</button><strong>${esc(card.name)}</strong><img alt="${esc(card.name)}">`;
    const full = viewer.querySelector('img');
    full.onerror = () => { full.onerror = null; full.src = image.src; };
    full.src = card.imgLarge || card.img;
    viewer.onclick = () => viewer.close();
    viewer.onclose = () => viewer.remove();
    dialog.append(viewer);
    viewer.showModal();
  }
  dialog.addEventListener('click', inspectImage);
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') inspectImage(e);
  });

  async function refresh(op = 'profile', fields, reward) {
    if (busy) return;
    busy = true;
    dialog.setAttribute('aria-busy', 'true');
    try {
      p = await storyRequest(op, fields);
      if (op === 'delete' || op === 'logout') editingDeck = false;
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
      <div role="alert"></div><section></section>
      <footer class="kt-credit">Illustrations by <a href="https://openmoji.org/" target="_blank" rel="noopener">OpenMoji</a> · <a href="vendor/openmoji/LICENSE.txt" target="_blank" rel="noopener">CC BY-SA 4.0</a></footer>`;
    el('#kt-back').onclick = () => dialog.close();
    dialog.scrollTop = 0;
    if (!p) return;
    if (!p.name) {
      page = 0;
      el('section').innerHTML = `<div class="kt-login"><div>
        <small>Classic • Story Mode</small><h2>From Pallet Town to the League</h2>
        <p>Start with Ash’s deck. Earn eight badges, open boosters and build a team to challenge Gary.</p>
        <div class="kt-fan">${DECKS.ash.featured.map(id=>art(id)).join('')}</div></div>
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
    all('nav button').forEach((b, i) => b.onclick = () => { page = i; editingDeck = false; render(); });
    [journey, shop, () => library(false), editingDeck ? () => library(true) : deckPicker, promoGallery][page]();
    if (reward) {
      el('section').insertAdjacentHTML('afterbegin', `<div class="kt-prize">
        <button>Continue</button><h3>${reward.coins ? 'Victory! +' + reward.coins + ' coins' : reward.count ? reward.cards.length + ' cards added' : 'Added to collection'}</h3>
        ${reward.promos ? `<h3>Black Star reward</h3><div class="kt-pulls">${reward.promos.map(id=>`<div>${art(id,true)}<b>★ ${promos[id].number} · ${esc(promos[id].name)}</b></div>`).join('')}</div>` : ''}
        ${reward.deck ? `${reward.repeat ? '60 more cards added' : 'Deck unlocked'} · ${esc(DECKS[reward.deck].name)}` : ''}
        ${reward.cards ? '<div class="kt-open-pack"></div>' : ''}</div>`);
      if (reward.cards) {
        const set = stock.find(s => s.id === reward.set);
        const count = reward.count || 1;
        const packSize = reward.cards.length / count;
        function reveal(index) {
          const cards = reward.cards.slice(index * packSize, (index + 1) * packSize);
          el('.kt-open-pack').innerHTML = `
            <div class="kt-controls">
              <b>${set.name} booster · ${cards.length} cards</b>
              ${count > 1 ? `<button id="kt-prev" ${!index ? 'disabled' : ''}>Previous</button>
                <span>Pack ${index + 1} of ${count}</span>
                <button id="kt-next" ${index + 1 === count ? 'disabled' : ''}>Next</button>` : ''}
            </div>
            <div class="kt-pulls">${cards.map(id => `<div>${art(id,true)}<b>${esc(CARDS[id].name)}</b>
              <small>${finish(CARDS[id])}</small></div>`).join('')}</div>`;
          if (count > 1) {
            el('#kt-prev').onclick = () => reveal(index - 1);
            el('#kt-next').onclick = () => reveal(index + 1);
          }
        }
        reveal(0);
      }
      el('.kt-prize button').onclick = () => el('.kt-prize').remove();
    }
  }
  let mapMode = true;
  function journey() {
    el('nav').insertAdjacentHTML('afterend', `
      <div class="kt-switch" role="group" aria-label="Journey view">
        <button id="kt-map-view">${illustration('1F5FA')}Map</button>
        <button id="kt-list-view">${illustration('1F9ED')}Battle List</button>
      </div>`);
    const badges = route.slice(0, p.progress).filter(r => r.badge);
    let index = targetBattle ?? Math.min(p.progress, route.length - 1);
    targetBattle = undefined;
    el('section').innerHTML = `<div class="kt-badges"><b>${badges.length}/8 badges</b>
      ${route.filter(r => r.badge).map(r => `<span class="${badges.includes(r) ? 'earned' : ''}">${r.badge}</span>`).join('')}</div>
      <p class="kt-key">Choose a trainer or gym. ✓ Cleared · Gold next · Gray locked</p>
      <div class="kt-road">${regionMap(p.progress)}<div class="kt-stops">${route.map((r, i) =>
        `<button ${i > p.progress ? 'disabled' : ''}>${portrait(r,i)}${i < p.progress ? '✓' : i + 1} · ${r.place}${r.badge ? ' ◆' : ''}<small>${r.name}</small></button>`).join('')}</div>
      <div class="kt-encounter"></div></div>`;
    function focus(i) {
      index = i;
      const r = route[i], repeat = i < p.progress;
      for (const selector of ['.kt-stops button', '.kt-pin']) {
        all(selector).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      }
      const featured = DECKS[r.deck]?.featured || (i === 0 ? ['base1-45','base2-33','base1-69'] : ['base1-57','base1-27','base1-48']);
      el('.kt-encounter').innerHTML = `
        <small>${p.progress === route.length ? 'Kanto Champion • ' : ''}${r.place} • ${r.badge ? r.badge + ' Badge' : 'Classic'}</small>
        <h2 class="kt-opponent">${portrait(r,i)}${r.name}</h2><div class="kt-fan">${featured.map(id=>art(id)).join('')}</div>
        <p>${r.text}</p><b>${winCoins(r, repeat)} coins${repeat ? '' : ' + ' + (r.badge ? esc(DECKS[r.deck].name) : rewardSet(i).name + ' booster')}</b>
        ${Object.values(promos).filter(c=>c.index===i).map(c=>`<div class="kt-goal"><b>★ #${c.number} ${esc(c.name)}</b> · ${p.promos.includes(c.id)?'✓ Collected':objective(c)}</div>`).join('')}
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
    function switchView(map) {
      mapMode = map;
      el('#kt-map-view').setAttribute('aria-pressed', map);
      el('#kt-list-view').setAttribute('aria-pressed', !map);
      el('.kt-road').classList.toggle('mapped', map);
      el('.kt-stops').hidden = map;
      el('.kt-atlas').hidden = !map;
      const pane = el(map ? '.kt-atlas' : '.kt-stops');
      const pin = pane.querySelector('[aria-pressed=true]');
      const box = pane.getBoundingClientRect(), target = pin.getBoundingClientRect();
      pane.scrollLeft += target.left - box.left + (target.width - pane.clientWidth) / 2;
      pane.scrollTop += target.top - box.top + (target.height - pane.clientHeight) / 2;
    }
    el('#kt-map-view').onclick = () => switchView(true);
    el('#kt-list-view').onclick = () => switchView(false);
    for (const selector of ['.kt-stops button', '.kt-pin']) {
      all(selector).forEach((b, i) => b.onclick = () => focus(i));
    }
    focus(index);
    switchView(mapMode);
  }
  function shop() {
    function booster(set) {
      const locked = set.unlock > p.progress;
      const slots=slotsFor(set.id);
      return `<div class="kt-product">${product(set.id, true)}
        <b>${set.name} boosters<br><small>${slots.Common} common · ${slots['Basic Energy']} Energy</small></b>
        ${locked ? `<small>Defeat ${set.after}</small><button disabled>Locked</button>` : `
          <select aria-label="${set.name} booster quantity">${bundles.map(b =>
            `<option value="${b.count}">${b.count}× · ${b.cost} coins</option>`).join('')}</select>
          <button class="primary" data-pack="${set.id}">Buy boosters</button>`}
      </div>`;
    }
    function precon(key) {
      const gate = stock.find(s => s.decks.includes(key));
      const leader = route.find(r => r.badge && r.deck === key);
      const owned = p.decks.includes(key);
      const available = gate && gate.unlock <= p.progress;
      const source = leader ? 'Gym reward · ' + leader.name : key === 'ash' ? 'Starter deck'
        : available ? 'Preconstructed deck' : 'Defeat ' + gate.after;
      const action = available ? (owned ? 'Buy again' : 'Buy') + ' · ' + prices.deck + ' coins'
        : owned ? 'Owned' : leader ? 'Earn in Journey' : 'Locked';
      return `<div class="kt-product">
        ${deckBox(key)}<b>${esc(DECKS[key].name)}</b><small>${esc(source)}</small>
        <button data-deck="${key}" ${!available || p.coins < prices.deck ? 'disabled' : ''}>${action}</button>
      </div>`;
    }
    el('section').innerHTML = `<h2>Poké Mart</h2>
      <p>Each deck purchase adds all 60 cards to your collection, including duplicates.</p>
      <p>Each 11-card pack includes 3 uncommons and 1 rare. Common and basic Energy counts vary by set.</p>
      <p>Game odds per pack · 1 in 3 for a holo, including a 1 in 72 chance of a secret rare in Team Rocket. Buy 24 packs for the price of 20 or a 36-pack box for 2,100 coins.</p>
      ${catalog.map(({ group, set, decks }) => `<div class="kt-stock" data-group="${group}">
        <h3>${set?.name || 'Anime trainers'} · ${decks.filter(k => p.decks.includes(k)).length}/${decks.length} decks owned</h3>
        <div class="kt-products">${set ? booster(set) : ''}${decks.map(precon).join('')}</div>
      </div>`).join('')}`;

    function confirmPurchase(op, fields, item, cost) {
      if (busy || cost > p.coins || el('.kt-confirm')) return;
      const modal = document.createElement('dialog');
      modal.className = 'kt-confirm';
      modal.setAttribute('aria-labelledby', 'kt-confirm-title');
      modal.innerHTML = `<h2 id="kt-confirm-title">Confirm purchase</h2>
        <p>${esc(item)}</p>
        <p>Balance after purchase · <b>${(p.coins - cost).toLocaleString('en-US')} coins</b></p>
        <form method="dialog">
          <button value="cancel" autofocus>Cancel</button>
          <button value="buy" class="primary">Buy for ${cost.toLocaleString('en-US')} coins</button>
        </form>`;
      modal.onclose = () => {
        modal.remove();
        if (modal.returnValue === 'buy') refresh(op, fields);
      };
      dialog.append(modal);
      modal.showModal();
    }

    all('[data-pack]').forEach(b => {
      const select = b.previousElementSibling;
      select.onchange = () => {
        const bundle = bundles[select.selectedIndex];
        b.disabled = p.coins < bundle.cost;
        b.textContent = bundle.count === 1 ? 'Buy booster' : 'Buy ' + bundle.count + ' boosters';
      };
      select.onchange();
      b.onclick = () => {
        const id = b.dataset.pack;
        const { count, cost } = bundles[select.selectedIndex];
        const set = stock.find(s => s.id === id);
        confirmPurchase('pack', { id, count },
          `${set.name} · ${count} booster${count === 1 ? '' : 's'} · ${count * 11} cards`, cost);
      };
    });
    all('[data-deck]').forEach(b => b.onclick = () => {
      const id = b.dataset.deck;
      confirmPurchase('deck', { id },
        `${DECKS[id].name} · ${p.decks.includes(id) ? 'Additional copy' : 'Preconstructed deck'} · 60 cards`, prices.deck);
    });
  }
  function deckPicker() {
    const decks = choices();
    el('section').innerHTML = `<h2>Choose a deck</h2>
      <p>View the card list or edit a copy. Your original decks stay intact.</p>
      <div class="kt-decks">${decks.map(d => `<button>
        ${deckBox(d.id,d.cover,d.name)}<b>${esc(d.name)}</b>
        <small>${d.format ? 'Preconstructed' : 'Custom'} · ${sum(d.list)} cards</small>
        </button>`).join('')}</div>`;
    all('.kt-decks button').forEach((button, i) => button.onclick = () => {
      selected = decks[i].id;
      editingDeck = true;
      render();
    });
  }
  function library(editing) {
    const base = choices().find(d => d.id === selected);
    const list = { ...base.list };
    const chosen = base.cover || theme(base.id,base.types?.[0]);
    const editor = `<div class="kt-controls">
      <button id="kt-load">← All decks</button><b>${esc(base.name)}</b>
      <input maxlength="32" id="kt-name" aria-label="Deck name" value="${esc(base.format ? base.name + ' remix' : base.name)}">
      <button class="primary" id="kt-save">Save ${base.format ? 'copy' : 'changes'}</button>
      ${base.format ? '' : '<button id="kt-copy">Save copy</button><button id="kt-delete">Delete</button>'}
      <button id="kt-clear">Clear list</button></div>
      <details class="kt-design"><summary>Deck cover · <span>${covers[chosen][0]}</span></summary>
        <div>${Object.entries(covers).map(([key,[label]])=>`<label>
          <input type="radio" name="design" value="${key}" ${key===chosen?'checked':''}>
          <img src="${coverImage(key)}" alt="" loading="lazy">${label}</label>`).join('')}</div>
      </details>
      <div class="kt-controls"><strong></strong><span id="kt-hint"></span></div>`;
    el('section').innerHTML = `${editing ? editor : `<h2>Collection · ${Object.keys(p.owned).length} / ${numbers.length}</h2>
        <button id="kt-album">★ Black Star Promos · ${p.promos.length} / 53</button>
        <div class="kt-progress">${stock.map(s=>{
          const total=setSizes[s.id], have=Object.keys(p.owned).filter(id=>CARDS[id].set===s.id).length;
          return `<button value="${s.id}">${s.name}<br>${have} / ${total}<progress max="${total}" value="${have}"></progress></button>`;
        }).join('')}</div>`}
      <div class="kt-controls"><b>${sum(p.owned)} owned</b>
      ${editing ? '' : `<label><input id="kt-hide-basic" type="checkbox" ${hideBasic ? 'checked' : ''}> Hide basic Energy</label>`}
      <input type="search" placeholder="Search name or type" aria-label="Search collection">
      <select aria-label="Filter collection" id="kt-kind"><option value="">All cards</option>${editing ? '<option value="list" selected>In deck</option>' : ''}<option value="pokemon">Pokémon</option><option value="energy">Energy</option><option value="trainer">Trainer</option></select>
      <select id="kt-set" aria-label="Filter set"><option value="">All sets</option>${stock.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
      ${editing?'':`<select id="kt-ownership" aria-label="Ownership"><option value="owned">Owned</option><option value="all">All printings</option><option value="missing">Missing</option><option value="copies">Duplicates</option></select>`}
      <select id="kt-rarity" aria-label="Rarity"><option value="">All rarities</option>${['Common','Basic Energy','Uncommon','Rare','Holo rare','Secret rare'].map(r=>`<option>${r}</option>`).join('')}</select>
      <select id="kt-sort"  aria-label="Sort cards">
        <option value="name">Name · A–Z</option><option value="reverse">Name · Z–A</option>
        <option value="set">Set &amp; number</option><option value="owned">Most owned</option>
        <option value="fewest">Fewest owned</option><option value="type">Type</option>
        <option value="hp">Highest HP</option>
      </select></div>
      <div class="kt-cards"></div>`;
    if (!editing) el('#kt-album').onclick = () => { page=4; render(); };
    if (editing) {
      el('#kt-load').onclick = () => { editingDeck = false; render(); };
      const design = () => el('.kt-design input:checked').value;
      el('.kt-design').onchange = () => el('.kt-design span').textContent = covers[design()][0];
      const save = id => refresh('save', { id, name: el('#kt-name').value, list, cover: design() });
      el('#kt-save').onclick = () => save(base.format ? null : selected);
      if (!base.format) {
        el('#kt-copy').onclick = () => save(null);
        el('#kt-delete').onclick = () => { if (confirm('Delete this custom deck? Your cards will stay in your collection.')) refresh('delete', { id: selected }); };
      }
      el('#kt-clear').onclick = () => { for (const id in list) delete list[id]; el('#kt-kind').value = ''; grid(); };
    }
    function grid() {
      if (editing) {
        const error = deckError(list, p.owned, CARDS);
        el('.kt-controls strong').textContent = sum(list) + ' / 60 cards';
        el('#kt-hint').textContent = error || 'Ready to save';
        all('#kt-save,#kt-copy').forEach(b => b.disabled = !!error);
      }
      const kind = el('#kt-kind').value, set = el('#kt-set').value;
      const query = el('input[type=search]').value.trim().toLowerCase();
      const mode=editing?'owned':el('#kt-ownership').value;
      const tier=el('#kt-rarity').value;
      const ids = (mode==='owned'?Object.keys(p.owned):numbers).filter(id => {
        if (mode==='missing' && p.owned[id] || mode==='copies' && !(p.owned[id]>1)) return false;
        if (tier && finish(CARDS[id])!==tier) return false;
        const c = CARDS[id];
        if (!editing && hideBasic && c.kind === 'energy' && !c.special) return false;
        return (!set || set === c.set) && (!kind || (kind === 'list' ? list[id] : c.kind === kind))
          && [c.name,c.type,c.energyType].join(' ').toLowerCase().includes(query);
      });
      const sort = el('#kt-sort').value;
      const byName = (a, b) => CARDS[a].name.localeCompare(CARDS[b].name);
      const type = id => CARDS[id].type || CARDS[id].energyType || CARDS[id].kind;
      const compare = {
        name: byName, reverse: (a,b) => byName(b,a),
        set: (a,b) => a.localeCompare(b, 'en', { numeric: true }),
        owned: (a,b) => (p.owned[b]||0) - (p.owned[a]||0), fewest: (a,b) => (p.owned[a]||0) - (p.owned[b]||0),
        type: (a,b) => type(a).localeCompare(type(b)),
        hp: (a,b) => (CARDS[b].hp || 0) - (CARDS[a].hp || 0),
      };
      ids.sort((a,b) => compare[sort](a,b) || byName(a,b));
      el('.kt-cards').innerHTML = ids.map(id => `<div class="${p.owned[id]?'':'kt-missing'}">${p.owned[id]?art(id,true):'<span aria-hidden="true">?</span>'}<b>${esc(CARDS[id].name)}</b><small>${numberLabel(id)}<br>${finish(CARDS[id])} · ${p.owned[id]||0} owned</small>
        ${p.owned[id] ? `<details data-rules="${id}"><summary>Card details</summary><article></article></details>` : ''}
        ${editing ? `<div><button aria-label="Remove ${esc(CARDS[id].name)}" ${!list[id] ? 'disabled' : ''}>−</button>
        <strong>${list[id] || 0}</strong><button aria-label="Add ${esc(CARDS[id].name)}" ${list[id] === p.owned[id] ? 'disabled' : ''}>+</button></div>` : ''}</div>`).join('') || 'No matching cards.';
      all('[data-rules]').forEach(d => d.ontoggle = () => {
        if (d.open) d.querySelector('article').innerHTML = explainCard(CARDS[d.dataset.rules]);
      });
      all('.kt-cards button').forEach((b, i) => b.onclick = () => {
        const id = ids[Math.floor(i / 2)];
        list[id] = (list[id] || 0) + (i % 2 ? 1 : -1);
        if (!list[id]) delete list[id];
        grid();
      });
    }
    if (!editing) el('#kt-hide-basic').onchange = e => { hideBasic = e.target.checked; grid(); };
    all('.kt-progress button').forEach(b=>b.onclick=()=>{
      el('#kt-set').value=b.value;
      el('#kt-ownership').value='all';
      el('#kt-sort').value='set';
      grid();
    });
    all('#kt-rarity,#kt-ownership,#kt-kind,#kt-set,#kt-sort,input[type=search]').forEach(e => e.oninput = grid);
    grid();
  }
  render();
  dialog.showModal();
  refresh();
}
