import {restrictions,bonuses} from './battle-challenges.js';
import { CARDS, DECKS } from './cards.js';
import { Game } from './engine.js';
import { stickerChat } from './stickers.js';
import { t, getLang } from './i18n.js';

async function request(data) {
  const response = await fetch('/api/match', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data), signal: AbortSignal.timeout(10000), keepalive: data.op === 'leave',
  });
  if (response.status === 409 && ['select','ready','preferences'].includes(data.op)) return; // Lobby changed in flight.
  if (!response.ok) throw Error('Match request failed: ' + response.status);
  return response.json();
}

// The shared table always seats the local player at the bottom (index 0).
// Restore only the public board and our cards. The engine never runs on this copy.
const backs = count => Array.from({ length: count }, (_, i) => ({ uid: -1 - i }));
const localCard = ref => ref && ({ ...CARDS[ref.id], uid: ref.uid });
function localize(view) {
  const relative = i => i == null ? i : i ^ view.seat;
  function translatePlayers(obj) {
    if (!obj || typeof obj !== 'object') return;
    if ('$pl' in obj) obj.$pl = relative(obj.$pl);
    else Object.values(obj).forEach(translatePlayers);
  }
  translatePlayers(view.events);
  translatePlayers(view.prompt);
  translatePlayers(view.reason);
  for (const { type, data } of view.events) {
    if (!data) continue;
    if (data.p != null) data.p = relative(data.p);
    if (type === 'onCoin' && data.why === 'first' && view.seat) {
      [data.heads, data.tails] = [data.tails, data.heads];
    }
    if (type === 'onEvolve') {
      data.from = localCard(data.from);
      data.to = localCard(data.to);
    }
    if (data.card) data.card = localCard(data.card);
  }
  if (view.prompt?.kind === 'rps') view.prompt.params.by = relative(view.prompt.params.by);
  if (view.stadium) view.stadium.owner = relative(view.stadium.owner);
  return {
    turn: view.turn, phase: view.phase, first: relative(view.first), current: relative(view.current),
    stadium: view.stadium, learned: [],
    players: [view.mine, view.other].map(p => ({
      ...p, deck: backs(p.deck), hand: p.hand || backs(p.count), prizes: backs(p.prizes),
    })),
  };
}

async function choose(human, game, prompt) {
  const p = game.players[0];
  const mons = game.players.flatMap(player => game.allMons(player));
  const options = prompt.options.map((o, i) => ({
    ...o, id: o.id ?? String(i), card: localCard(o.card),
    target: mons.find(m => m.id === o.target), mon: mons.find(m => m.id === o.mon),
  }));
  if (prompt.kind === 'call') return (await human.callCoin()) === 'heads' ? 0 : 1;
  if (prompt.kind === 'action') return options.indexOf(await human.chooseAction(game, p, options));
  if (prompt.kind === 'setup-bench') {
    const ids = await human.setupBench(game, p, options.map(o => o.card));
    return ids.map(uid => options.findIndex(o => o.card.uid === uid));
  }
  const id = await human.choose(game, p, { ...prompt, options });
  return options.findIndex(o => o.id === id);
}

export function findMatch(deck, format, table, campaign, story) {
  const dialog = document.createElement('dialog');
  dialog.className = story?.profile.dark || campaign?.dark ? 'mp kt-dark' : 'mp';
  if (campaign) dialog.dataset.campaign = "";
  dialog.innerHTML = `<header><b></b><button class="mp-close"></button></header>
    <div class="mp-content">
      <div class="mp-me"><div><small></small><strong></strong></div><span></span></div>
      <div class="mp-rules" hidden>
        <label>Match format<select class="mp-format">
          <option value="limited">Limited · Preconstructed only</option>
          <option value="unlimited">Unlimited · Custom decks allowed</option>
        </select></label>
        <label>Your deck · Private<select class="mp-deck" aria-label="Match deck"><option value=""></option></select></label>
        <small hidden>Save a custom deck in Story Mode to use it here.</small>
      </div>
      <label class="mp-share" hidden><input type="checkbox"> Allow delayed spectators if both players agree</label>
      <p role="status"></p>
      <div class="mp-players"></div>
      <button class="mp-quick primary" hidden></button>
    </div>`;
  const el = selector => dialog.querySelector(selector);
  el('header b').textContent = t('mp.find');
  el('.mp-close').textContent = t('ui.cancel');
  el('.mp-me small').textContent = t('mp.id');
  el('.mp-me span').textContent = t('format.' + format);
  el('p').textContent = t('mp.search');
  document.body.append(dialog);
  let token, closed = false, seq = 0, player, revision, myId;
  const rules = el('.mp-rules'), mode = el('.mp-format'), picker = el('.mp-deck');
  const formatLabel = (type,allow) => t('format.'+type) + (type==='classic' ? (allow?' · Unlimited':' · Limited') : '');
  if (!campaign && format === 'classic') {
    let preferred = '';
    picker.options[0].textContent=DECKS[deck].name;
    const syncPicker = () => {
      const unlimited=mode.value==='unlimited';
      const custom=picker.querySelectorAll('[data-custom]');
      for (const option of custom) option.hidden=option.disabled=!unlimited;
      el('.mp-rules small').hidden=!unlimited || !!custom.length;
    };
    if (story) {
      const profile=story.profile;
      for (const id of profile.decks) if (id!==deck) picker.add(new Option(DECKS[id].name,id));
      for (const d of profile.custom || []) {
        const option=new Option(d.name+' · Custom',d.id);
        option.dataset.custom='';
        picker.add(option);
        if (story?.selected===d.id) preferred=d.id;
      }
    } else {
      picker.disabled=true;
      el('.mp-rules small').textContent='Your Arcade deck stays selected. Unlimited lets opponents use custom decks.';
    }
    syncPicker();
    mode.onchange = picker.onchange = async event => {
      const allow=mode.value==='unlimited';
      if (event.target===mode && allow && preferred) picker.value=preferred;
      if (!allow && picker.selectedOptions[0]?.hasAttribute('data-custom')) picker.value='';
      if (event.target===picker) preferred=picker.value;
      syncPicker();
      mode.disabled=picker.disabled=true;
      try { await request({ op:'preferences', token, allow, deck:picker.value }); }
      catch (err) { if (dialog.isConnected) fail(err); }
      finally { mode.disabled=false; picker.disabled=!story; }
    };
  }
  let prompt, readyTimer, pending;
  function dismissOffer() {
    clearInterval(readyTimer);
    prompt?.remove();
    prompt = pending = null;
  }
  function showOffer(offer) {
    if (pending?.id === offer.id) return;
    dismissOffer();
    pending = offer;
    prompt = document.createElement('dialog');
    prompt.className = 'mp mp-ready';
    prompt.setAttribute('aria-label','Multiplayer match found');
    prompt.innerHTML = `<div class="mp-content"><h2>Match found · <span></span></h2>
      <p></p><strong></strong><footer><button class="primary">Accept</button>
      <button>Decline</button></footer><small>Decline leaves the queue. Timing out keeps your place.</small></div>`;
    prompt.querySelector('span').textContent = offer.opponent;
    const status = prompt.querySelector('p');
    status.textContent = story ? 'When both players accept, you’ll leave any active story battle and start PvP.' : 'Accept to start the multiplayer battle.';
    const [accept,decline] = prompt.querySelectorAll('button');
    const answer = async value => {
      accept.disabled = decline.disabled = true;
      try {
        const result = await request({op:'ready', token, offer:offer.id, accept:value});
        if (closed || pending !== offer) return;
        if (result?.removed) { token=null; close(); return; }
        if (!result) { dismissOffer(); return; }
        status.textContent = 'Accepted. Waiting for your opponent…';
        decline.disabled = false;
      } catch (error) { fail(error); }
    };
    accept.onclick = () => answer(true);
    decline.onclick = () => answer(false);
    prompt.oncancel = e => e.preventDefault();
    document.body.append(prompt);
    prompt.showModal();
    const deadline = Date.now()+offer.remaining;
    const tick = () => {
      const seconds = Math.ceil((deadline-Date.now())/1000);
      if (seconds<=0) { dismissOffer(); return; }
      prompt.querySelector('strong').textContent = seconds+' seconds remaining';
    };
    readyTimer = setInterval(tick,200);
    tick();
  }

  function roster(lobby) {
    if (revision === lobby.revision) return;
    revision = lobby.revision;
    myId = lobby.id;
    if (lobby.offer) {
      if (story && background) { story.queued(true); dialog.close(); background=false; }
      return showOffer(lobby.offer);
    }
    dismissOffer();
    el('.mp-me span').textContent=formatLabel(lobby.format,lobby.allow);
    rules.hidden = format !== 'classic';
    el('.mp-share').hidden=false;
    el('.mp-share input').disabled=!!lobby.choice;
    el('.mp-me strong').textContent = myId;
    const quick = lobby.choice === '*';
    if (story) {
      story.queued(!!lobby.choice);
      if (lobby.choice && background) { dialog.close(); background=false; }
    }
    el('p').textContent = quick
      ? (story ? 'Queued. You’ll have 20 seconds to accept a match.' : t('mp.auto'))
      : lobby.choice ? t('mp.sent', { id: lobby.choice })
      : story ? 'Invite a player or use Quick match to keep playing while you wait.'
      : t(lobby.players.length ? 'mp.select' : 'mp.empty');
    el('.mp-players').replaceChildren(...lobby.players.map(other => {
      const row = document.createElement('div');
      row.innerHTML = '<b></b><span></span><button></button>';
      row.querySelector('b').textContent = other.id;
      row.querySelector('span').textContent = formatLabel(other.format,other.allow);
      const button = row.querySelector('button');
      const selected = lobby.choice === other.id;
      button.disabled = other.format !== lobby.format || !!other.allow !== !!lobby.allow;
      button.textContent = t(button.disabled ? 'mp.mismatch' : selected ? 'ui.cancel' : other.invited ? 'mp.accept' : 'mp.invite');
      if (other.invited) button.className = 'primary';
      button.onclick = () => select(selected ? null : other.id);
      return row;
    }));
    el('.mp-quick').hidden = false;
    el('.mp-quick').textContent = story ? (quick ? 'Continue Story Mode' : 'Quick match · Queue and continue story') : t(quick ? 'ui.cancel' : 'mp.quick');
    el('.mp-quick').onclick = () => story && quick ? dialog.close() : select(quick ? null : '*');
  }
  let background=false;
  function select(target) {
    background=target==='*';
    request({ op: 'select', token, target, share:el('.mp-share input').checked }).catch(fail);
  }
  let playback = Promise.resolve(), chat;
  let countdown, audience;
  function close() {
    clearInterval(countdown);
    audience?.remove();
    if (closed) return;
    closed = true;
    dismissOffer();
    story?.ended();
    chat?.close();
    window.removeEventListener('pagehide', close);
    dialog.remove();
    if (token) request({ token, op: 'leave' }).catch(() => {});
  }
  function fail(error) {
    if (closed) return;
    close();
    if (player) table.exit();
    if (campaign?.cup && !player) campaign.resume();
    if (error==='timeout') return window.alert('Round ended. Check the tournament bracket for results.');
    if (error !== 'left') console.error(error);
    window.alert(t(error === 'left' ? 'mp.left' : 'mp.error'));
  }
  if (story) el('.mp-close').textContent='Leave queue';
  el('.mp-close').onclick = close;
  dialog.oncancel = close;
  window.addEventListener('pagehide', close);
  dialog.showModal();

  // Render effects against the previous board (the Energy is still in hand,
  // both combatants are still in play), then install the authoritative result.
  async function play(view) {
    if (closed) return;
    if (!player) {
      dismissOffer();
      story?.ended();
      dialog.remove();
      myId = view.display || myId;
      player = table.enter(close, myId, view.opponent, view.equipment, view.intro);
      await player.ready;
      if (closed) return;
      if (campaign?.challenges?.length) {
        const rules=restrictions.filter(r=>campaign.challenges.includes(r.id));
        const ids=document.querySelector('#match-ids');
        ids.textContent+=' · +'+bonuses[rules.length]+'% · '+rules.map(r=>r.name).join(' / ');
      }
      if (campaign?.cup) {
        const ids=document.querySelector('#match-ids');
        const names=ids.textContent;
        const update=()=>{
          const s=Math.max(0,Math.ceil((campaign.until-Date.now())/1000));
          ids.textContent=names+' · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
        };
        update();
        countdown=setInterval(update,1000);
      }
      if (view.viewers!=null) {
        audience=document.createElement('small');
        audience.textContent=' · '+view.viewers+' watching';
        document.querySelector('#match-ids').after(audience);
      }
      if (!campaign) chat = stickerChat(id=>request({op:'sticker',token,id}),getLang,myId,view.opponent);
      if (view.sticker) chat?.receive(view.sticker);
    }
    for (const card of view.cards) CARDS[card.id] ??= card;
    const state = localize(view);
    state.modern = format === 'modern';
    for (const { type, data } of view.events) {
      if (closed) return;
      if (type === 'move') table.move(data);
      else if (type === 'onPrize') await player.hooks.onPrize({ idx: 0, prizes: state.players[0].prizes }, localCard(data));
      else await player.hooks[type](data);
    }
    if (closed) return;
    const game = Game.restore(state, { controllers: [], hooks: {} });
    if (view.result) {
      game.winner = view.result === 'draw' ? 'draw' : game.players[view.result === 'win' ? 0 : 1];
      game.winReason = view.reason;
    }
    await table.draw(game, view.prompt);
    if (closed) return;
    if (view.result) {
      close();
      table.finish(game, view.reward);
    } else if (view.prompt) {
      const index = await choose(player.human, game, view.prompt);
      if (!closed) await request({ op: 'move', token, seq: view.seq, index });
    }
  }

  // Keep polling while a player thinks or an animation plays. This also lets
  // a disconnect dismiss a pending selection instead of leaving a frozen UI.
  async function poll() {
    try {
      const view = await request({ token, op: 'poll', seq, revision, wait: true });
      if (closed) return;
      if (view.result==='timeout') return fail('timeout');
      if (view.result === 'left' || view.result === 'error') return fail(view.result);
      if (view.removed) { token=null; return close(); }
      if (view.lobby) roster(view.lobby);
      if(audience && view.viewers!=null) audience.textContent=' · '+view.viewers+' watching';
      if (view.sticker) chat?.receive(view.sticker);
      if (view.seq) {
        seq = view.seq;
        playback = playback.then(() => play(view)).catch(fail);
        if (view.result) return;
      }
      poll();
    } catch (err) { fail(err); }
  }
  if (campaign) {
    myId = campaign.name;
    el('header b').textContent = 'Story Mode';
    el('.mp-me').hidden = true;
    el('p').textContent = campaign.cup?'Waiting for your tournament opponent…':'Preparing battle…';
    if(campaign.cup) dialog.oncancel=el('.mp-close').onclick=()=>{close();campaign.resume();};
  }
  request(campaign?.cup ? {op:'cup',game:campaign.cup} : campaign ? { op: 'story', deck, index: campaign.index, challenges:campaign.challenges } : { op: 'join', deck, story: !!story }).then(data => {
    token = data.token;
    if (!closed) { if (data.lobby) roster(data.lobby); poll(); }
    else request({ token, op: 'leave' }).catch(() => {});
  }).catch(fail);
  return {close, show:()=>{ if (!closed && !dialog.open) dialog.showModal(); }};
}
