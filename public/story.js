import {gameArt} from './artwork.js';
import { equipment } from './playmat.js';
import {headshot,editAvatar} from './avatar.js';
import {dailyBonus,cooldowns} from './rematches.js';
import {restrictions,bonuses,challengeReward} from './battle-challenges.js';
import {showCup,cupRecords} from './tournament-ui.js';
import { milestones, regions, setRank, trainerName } from './progression.js';
import { tradeViews } from './trade-board.js';
import { openAudio, watchStoryMenu } from './audio.js';
import { t } from './i18n.js';
import { accessories, premium, premiumCost, rematchLimit, rotation, tracks, tokens, label, monthlyPrize, skins, backArt, coinArt, baseCoins, winnerCoins } from './league.js';
import { available, price, values, surplus, trades, expeditions } from './exchanges.js';
import { promoFace } from './promos.js';
import { covers, theme, coverImage, boxNameLimit } from './deck-covers.js';
import { face } from './classic.js';
import { badgeIcon, illustration, portrait, product, deckBox, environment } from './story-art.js';
import { CARDS, DECKS, promos } from './cards.js';
import { regionMap } from './kanto-map.js';
import { finish, setSizes, slotsFor } from './boosters.js';
import { route, rewardSet, winCoins, catalog, stock, prices, bundles, deckError } from './kanto.js';

export let arcadeAvatar;
export function setArcadeAvatar(avatar) { arcadeAvatar=avatar; }
export async function storyRequest(op, fields = {}) {
  const res = await fetch('/api/story', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, ...fields }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || 'Could not load account.');
  return data;
}
export function openBugReport() {
  const dialog=document.createElement('dialog');
  dialog.className='bug-report';
  dialog.setAttribute('aria-label','Report a bug');
  dialog.innerHTML=`<form>
    <h2>Report a bug</h2>
    <label>What happened?<textarea required rows="5" placeholder="Include the card, move or screen and what you expected."></textarea></label>
    <output>0 / 300</output>
    <p role="status"></p>
    <button type="button">Cancel</button> <button class="primary" disabled>Send report</button>
  </form>`;
  const form=dialog.querySelector('form'), input=form.querySelector('textarea');
  const [close,send]=form.querySelectorAll('button'), status=form.querySelector('p');
  close.onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  dialog.onkeydown=e=>e.stopPropagation();
  input.oninput=()=>{
    const chars=Array.from(input.value);
    if (chars.length>300) input.value=chars.slice(0,300).join('');
    form.querySelector('output').textContent=Math.min(chars.length,300)+' / 300';
    send.disabled=!input.value.trim();
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if (send.disabled) return;
    send.disabled=input.disabled=true;
    try {
      await storyRequest('reportBug',{body:input.value});
      status.textContent='Report sent. Thank you!';
      send.hidden=true;
      close.textContent='Close';
      close.focus();
    } catch (error) {
      status.textContent=error.message;
      send.disabled=input.disabled=false;
    }
  };
  document.body.append(dialog);
  dialog.showModal();
}
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const sum = list => Object.values(list).reduce((n, v) => n + v, 0);
const artwork = id => CARDS[id] || promos[id];
const art = (id, clickable = false) => `<img ${clickable ? 'role="button" tabindex="0"' : ''} loading="lazy" data-art="${id}" src="${esc(artwork(id).img)}" alt="${esc(artwork(id).name)}">`;
const numbers = Object.keys(CARDS).filter(id=>CARDS[id].set==='basep' || Object.hasOwn(setSizes,CARDS[id].set));
const numberLabel = id => {
  const [set,n]=id.split('-');
  if (set==='basep') return 'Black Star '+n+'/53';
  return stock.find(s=>s.id===set).name+' '+n+'/'+(set==='base5'?82:setSizes[set]);
};
const tabs = ['Journey', 'Shop', 'Collection', 'Decks', 'Promos', 'Side quests', 'PvP rewards', 'Accessories', 'Trades', 'Achievements', 'Tournaments'];
const collectionPages=[2,3,4,7];
const playerTrades=tradeViews({art,esc,numberLabel,numbers});

export function openStory(explainCard, start, online) {
  const dialog = document.createElement('dialog');
  dialog.className = 'kanto';
  watchStoryMenu(dialog);
  document.body.append(dialog);
  const el = s => dialog.querySelector(s);
  const all = s => dialog.querySelectorAll(s);
  let hideBasic = false, editingDeck = false;
  const launch=document.querySelector('#story-start');
  let launchCup=launch?.dataset.cup==='yes';
  let p, page = launchCup?10:0, selected = 'ash', busy = false;
  if (launch) delete launch.dataset.cup;
  const choices = () => [...p.decks.map(id => ({ ...DECKS[id], id })), ...p.custom];
  const options = () => choices().map(d => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}${d.format ? '' : ' · Custom'}</option>`).join('');
  let rewardTimer, clockOffset=0;
  const serverNow=()=>Date.now()+clockOffset;
  dialog.onclose = () => {clearInterval(rewardTimer);dialog.remove()};

  let queue, queued=false;
  function queueStatus(active) {
    queued=active;
    const button=el('#kt-online');
    if (button) button.textContent=active?'Multiplayer · Queued':'Multiplayer';
    const badge=el('#kt-queue');
    if (badge) badge.hidden=!active;
  }
  let targetBattle, history, historyKey;
  function objective(c) {
    return `Beat ${route[c.index].name} with ${esc(DECKS[c.deck].name)}. Opponent may take ${c.limit === 0 ? 'no Prizes' : 'at most '+c.limit+' Prize'+(c.limit===1?'':'s')}.`;
  }
  function promoGallery() {
    el('section').innerHTML = `<h2>Black Star Promos · ${p.promos.length} / 53</h2>
      <p>Earn a playable copy on every qualifying win with the original deck. Filter by Black Star Promos in the deck builder.</p>
      <div class="kt-cards kt-album">${Object.values(promos).map(c => {
        const won = p.promos.includes(c.id), ready = c.index <= p.progress && p.decks.includes(c.deck);
        return `<div class="${won ? 'kt-earned' : ''}">${art(c.id,true)}<b>★ ${c.number} · ${esc(c.name)}</b>
          <small>${objective(c)}</small>
          ${won ? `<strong>✓ Completed · ${p.owned[c.id] || 0} owned</strong>` : ''}<button data-goal="${c.id}" ${ready?'':'disabled'}>${won?'Repeat challenge':ready?'View challenge':'Locked'}</button></div>`;
      }).join('')}</div>`;
    all('[data-goal]').forEach(b => b.onclick = () => {
      const c = promos[b.dataset.goal];
      targetBattle = c.index;
      selected = c.deck;
      page = 0;
      if (p.regions.kanto.hard && c.index>p.regions.kanto.hardProgress) return refresh('difficulty',{hard:false});
      render();
      el('.kt-encounter').scrollIntoView({block:'nearest'});
    });
  }

  dialog.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const card = artwork(img.dataset.art);
    if (card && !img.src.startsWith('data:')) img.src = card.id.startsWith('basep-') ? promoFace(promos[card.id]) : face(card);
  }, true);
  function inspectImage(event) {
    const image = event.target.closest('img[data-art][role="button"]');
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
      p = await storyRequest(op, { ...fields, cup:page===10, board:page===8, demand:page===2 });
      clockOffset=(p.serverTime ?? Date.now())-Date.now();
      setArcadeAvatar(p.avatar);
      if (p.name) launchCup=false;
      if (['register','login','logout'].includes(op)) window.dispatchEvent(new Event('trainer-session'));
      if (op === 'delete' || op === 'logout') editingDeck = false;
      if (op === 'save') {
        selected = fields.id || p.custom.at(-1).id;
        editingDeck = true;
      }
      if (!p.name || !choices().some(d => d.id === selected)) selected = 'ash';
      if (op==='deckStyle') {
        const status=el('#kt-style-status');
        if (status) status.textContent='Saved for this deck';
      } else if (op==='theme') applyTheme();
      else if (op==='mark' && page===2) {
        const scroll = dialog.scrollTop;
        el('#kt-ownership').dispatchEvent(new Event('input'));
        dialog.scrollTop = scroll;
      } else {
        render(reward || p.reward);
        const message={buyChallenger:'Added 1 challenger token to your wallet.',postOffer:'Listing posted. Your cards are set aside for 14 days.',cancelOffer:'Listing cancelled. Your cards are back in your collection.',acceptOffer:'Trade completed. Your new cards are in Collection → Cards.'}[op];
        if (message) el('section').insertAdjacentHTML('afterbegin',`<p role="status" class="kt-goal">${message}</p>`);
        if (op==='register' && dialog.open) introduction();
      }
    } catch (e) {
      el('[role=alert]').textContent = e.message;
      if (page===8) dialog.scrollTop=0;
    } finally {
      busy = false;
      dialog.removeAttribute('aria-busy');
    }
  }
  function introduction() {
    const intro=document.createElement('dialog');
    intro.className='kt-confirm kt-welcome';
    intro.setAttribute('aria-labelledby','kt-welcome-title');
    const pages=[
      ['A deck of your own',portrait({name:'Professor'})+deckBox('ash'),
        `Welcome to the Academy, ${esc(p.name)}! I’m the professor here in Pallet Town. I’ve set aside Ash’s deck for you. Take a look through it. Which Pokémon would you like to send into battle first?`],
      ['Into Viridian Forest',portrait(route[0],0),
        `That’s ${route[0].name}. He knows every shortcut through the forest, but he’ll want a battle before he shows you the way. Find him on your Journey map or in the battle list. Your first win earns a booster pack and coins.`],
      ['Try a new strategy',DECKS.ash.featured.slice(0,3).map(id=>art(id)).join(''),
        'When you open a pack, look for a card that could have helped in your last battle. Visit Decks to try it in a copy of Ash’s deck. You can always come back to the original.'],
      ['Eight badges to earn',route.filter(r=>r.badge).map(r=>badgeIcon(r.badge)).join(''),
        'Brock is waiting in Pewter City. Beat him to earn your first badge and his deck. Collect all eight badges, then head to the Indigo Plateau to face Gary. Come back and tell me which cards surprised you!'],
    ];
    let step=0;
    function show() {
      const [title,image,text]=pages[step];
      const lab=step===0 ? gameArt('scenes','pallet-town') : step===2 ? gameArt('scenes','lab-interior') : environment({place:'Laboratory'});
      intro.innerHTML=`<small>PALLET TOWN · PROFESSOR’S LAB · ${step+1} / ${pages.length}</small>
        <div class="kt-scene" ${lab?`style="background:center/cover url('${lab}')"`:''}>${image}</div>
        <div aria-live="polite"><h2 id="kt-welcome-title">${title}</h2><p>${text}</p></div>
        <div class="kt-controls"><button data-skip>Skip</button>
        <button data-prev ${step?'':'disabled'}>Back</button>
        <button class="primary" data-next>${step===pages.length-1?'Finish':'Next'}</button></div>`;
      intro.querySelector('[data-skip]').onclick=()=>intro.close();
      intro.querySelector('[data-prev]').onclick=()=>{step--;show();};
      const next=intro.querySelector('[data-next]');
      next.onclick=()=>{if (++step===pages.length) intro.close(); else show();};
      next.autofocus=true;
      if (intro.open) next.focus();
    }
    intro.onclose=()=>intro.remove();
    dialog.append(intro);
    show();
    intro.showModal();
  }

  function applyTheme() {
    const dark=!!p?.dark;
    dialog.classList.toggle('kt-dark',dark);
    el('#kt-theme')?.setAttribute('aria-pressed',String(dark));
  }
  function render(reward) {
    clearInterval(rewardTimer);
    const collection=collectionPages.includes(page);
    const tab=(i,label,active)=>`<button data-page="${i}" aria-pressed="${active}">${label}</button>`;
    dialog.innerHTML = `
      <div class="kt-bar"><strong>Kanto League</strong>
        ${p?.name ? `<span>${esc(trainerName(p,p.name))}</span><b>● ${p.coins} coins</b>
          <button id="kt-queue" hidden>Queued · Manage</button><button id="kt-notices" ${p.tradeNotices?.length?'':'hidden'}>Trade receipts · ${p.tradeNotices?.length||0}</button>` : ''}
        ${p?.name ? `<button id="kt-avatar" aria-label="Edit trainer avatar" title="Edit trainer avatar">${headshot(p.avatar)}</button>` : ''}
        <details class="kt-more"><summary aria-label="Story options">•••</summary><div>
          <button id="kt-back">Arcade</button>
          <button id="kt-audio">${esc(t('ui.audio'))}</button>
          ${p?.name ? `<button id="kt-studio">Avatar</button><button id="kt-theme">Dark mode</button><button id="kt-online">Multiplayer</button>
          <button id="kt-intro">Replay introduction</button><button id="kt-report">Report bug</button><hr><button id="kt-out">Sign out</button>` : ''}
        </div></details></div>
      ${p?.name ? `<nav aria-label="Story Mode">${[0,1,2,8,5,6,10,9].map(i=>tab(i,tabs[i],i===2?collection:page===i)).join('')}
        ${collection?`<div class="kt-subtabs" role="group" aria-label="Collection">${collectionPages.map(i=>tab(i,i===2?'Cards':tabs[i],page===i)).join('')}</div>`:''}</nav>` : ''}
      <div role="alert"></div><section></section>
      <footer class="kt-credit">Illustrations by <a href="https://openmoji.org/" target="_blank" rel="noopener">OpenMoji</a> · <a href="vendor/openmoji/LICENSE.txt" target="_blank" rel="noopener">CC BY-SA 4.0</a></footer>`;
    applyTheme();
    queueStatus(queued);
    const more=el('.kt-more');
    dialog.onclick=e=>{if (!e.target.closest('.kt-more summary')) more.open=false;};
    dialog.oncancel=e=>{if (e.target===dialog && more.open) {e.preventDefault();more.open=false;} else if (e.target===dialog) queue?.close();};
    el('#kt-audio').onclick = openAudio;
    el('#kt-back').onclick = () => { queue?.close(); dialog.close(); };
    dialog.scrollTop = 0;
    if (!p) return;
    if (!p.name) {
      if (page!==10 || !launchCup) page = 0;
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
    const notices=el('#kt-notices');
    notices.onclick=()=>playerTrades.notice(dialog,p.tradeNotices[0],async id=>{
      try {
        const updated=await storyRequest('readTrade',{id});
        p.tradeNotices=updated.tradeNotices;
        notices.hidden=!p.tradeNotices.length;
        notices.textContent='Trade receipts · '+p.tradeNotices.length;
      } catch (err) { el('[role=alert]').textContent=err.message; }
    });
    el('#kt-avatar').onclick=el('#kt-studio').onclick=()=>
      editAvatar(dialog,p.avatar,avatar=>refresh('avatar',{avatar}));
    el('#kt-report').onclick = openBugReport;
    el('#kt-intro').onclick = introduction;
    el('#kt-theme').onclick=()=>refresh('theme',{dark:!p.dark});
    el('#kt-queue').onclick=el('#kt-online').onclick = () => {
      if (queue) return queue.show();
      const entry = {profile:p, selected, queued:queueStatus, ended(){
        if (queue===handle) { queue=undefined; queueStatus(false); }
      }};
      const handle=online(entry, dialog, reward => {
        if (reward?.pvp) page=tabs.indexOf('PvP rewards');
        document.body.append(dialog); dialog.showModal(); refresh('profile',{},reward);
      });
      queue=handle;
    };
    el('#kt-out').onclick = () => { queue?.close(); refresh('logout'); };
    all('nav button').forEach(b=>b.onclick=()=>{
      if (busy) return;
      page=Number(b.dataset.page);
      editingDeck=false;
      if ([0,2,5,6,7,8,9,10].includes(page)) refresh();
      else render();
    });
    [journey, shop, () => library(false), editingDeck ? () => library(true) : deckPicker, promoGallery, sideQuests, league, gallery,
      ()=>playerTrades.board(el('section'),p,refresh,confirmExchange), achievements,
      ()=>{
        const key=[p.name,p.tournament.id,p.tournament.phase==='Finished'].join('/');
        if(key!==historyKey) {
          historyKey=key;
          history=cupRecords(storyRequest);
        }
        showCup(el('section'),p,{history,art,esc,request:storyRequest,send:refresh,confirm:confirmExchange,status:()=>storyRequest('cupStatus'),
        play:(cup,until)=>{
          queue?.close();
          dialog.close();
          const resume=()=>{document.body.append(dialog); dialog.showModal(); refresh();};
          start('ash',{cup,until,name:trainerName(p,p.name),dark:p.dark,resume},resume);
        }});
      }][page]();
    if (reward) {
      el('section').insertAdjacentHTML('afterbegin', `<div class="kt-prize">
        <button>Continue</button><h3>${reward.pvp ? (reward.pvp==='win'?'Multiplayer victory':'Match complete')+' · +'+reward.coins+' coins' : reward.proceeds ? 'Sold · +'+reward.proceeds+' coins' : reward.coins ? 'Victory! +' + reward.coins + ' coins' : reward.count ? reward.cards.length + ' cards added' : 'Added to collection'}</h3>
        ${reward.pvp ? `<p>${baseCoins} completion coins${reward.pvp==='win'?' + '+(winnerCoins-baseCoins)+' win bonus':''}</p>
          ${reward.bonuses.length ? '<b>Monthly bonuses · '+reward.bonuses.join(' · ')+'</b>':''}` : ''}
        ${reward.daily ? `<p>★ Daily rematch bonus · +${reward.daily} coins</p>` : ''}
        ${reward.challenge ? `<p>Battle challenges · ${reward.challenge.base} base coins + ${reward.challenge.bonus} bonus coins (+${reward.challenge.percent}%)</p>` : ''}
        ${reward.champion ? `<p>♛ ${reward.champion} · Equip your new title in Achievements.</p>` : ''}
        ${reward.upgrade ? `<p>★ ${reward.upgrade} Badge upgraded</p>` : ''}
        ${reward.design ? `<p>Unlocked · ${esc(reward.design)} · Equip under PvP rewards → Battle designs</p>` : ''}
        ${reward.received ? `<div class="kt-pulls"><div>${art(reward.received,true)}<b>${esc(CARDS[reward.received].name)}</b></div></div>` : ''}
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
      const firstGym=route.find(r=>r.badge);
      if (reward.coins && reward.deck===firstGym.deck) {
        el('.kt-prize').insertAdjacentHTML('beforeend', `<aside class="kt-goal">
          <b>Professor’s tip · ${firstGym.badge} Badge</b>
          <p>Your first badge, ${esc(p.name)}! Which cards helped you beat ${firstGym.name}? Try building a deck around one of them.</p>
          <p>Open <b>Collection → Decks → Create deck</b>, give it a name and use <b>+</b> to add 60 cards, including a Basic Pokémon. Choose <b>Save deck</b>, then pick it in the Journey battle menu.</p>
          <p>Want a head start? Open ${firstGym.name}’s deck in Decks, change a few cards and choose <b>Save copy</b>.</p>
          ${createButton()}</aside>`);
        el('#kt-create').onclick=createDeck;
      }
      el('.kt-prize button').onclick = () => el('.kt-prize').remove();
    }
  }
  let mapMode = true;
  function star(set) {
    const rank=setRank(p.owned,set.id);
    const label=rank===4?'Four or more of every card':rank?'Complete set':'Incomplete set';
    return `<span class="kt-star rank-${rank}" role="img" title="${label}" aria-label="${label}">${rank?'★':'☆'}</span>`;
  }

  function badges() {
    const {hardProgress}=p.regions.kanto;
    return `<div class="kt-badges">${route.map((r,i)=>{
      if (!r.badge) return '';
      const gold=i<hardProgress, earned=i<p.progress;
      const status=gold?'Hard Mode cleared':earned?'Earned':'Locked';
      return `<span class="${earned?'earned':''} ${gold?'gilded':''}" title="${r.name} · ${status}">
        ${badgeIcon(r.badge)}${r.badge}${gold?' ★':''}</span>`;
    }).join('')}</div>`;
  }

  function achievements() {
    const earned=milestones.filter(m=>p.achievements.includes(m.id));
    el('section').innerHTML=`<h2>Achievements · ${earned.length} / ${milestones.length}</h2>
      <div class="kt-stock">
        <label>Trainer title <select id="kt-title"><option value="">No title</option>
          ${earned.filter(m=>m.title).map(m=>`<option value="${m.id}" ${p.title===m.id?'selected':''}>${m.title}</option>`).join('')}
        </select></label>
        <p>Equipping a title shows your trainer name and title to multiplayer opponents. Choose No title to use a player ID.</p>
        <div class="kt-badges">${regions.map(r=>{
          const won=p.regions[r.id]?.champion;
          return `<span class="${won?'earned champion':''}">♛ ${r.name} Champion · ${won?'Earned':p.unlockedRegions.includes(r.id)?'Unclaimed':'Locked'}</span>`;
        }).join('')}</div>
        ${badges()}
      </div>
      <div class="kt-milestones">${milestones.map(m=>{
        const done=earned.includes(m);
        return `<article class="kt-stock ${done?'won':''}"><strong>${done?'✓':'○'} ${m.name}</strong>
          <p>${m.goal}${m.ids?' · '+m.ids.filter(id=>p.owned[id]>0).length+' / '+m.ids.length:''}</p>${m.title?`<b>Title · ${m.title}</b>`:''}</article>`;
      }).join('')}</div>`;
    el('#kt-title').onchange=e=>refresh('title',{id:e.target.value});
  }

  function dailyLabel(id,kind) {
    return `<small class="kt-daily" data-id="${esc(id)}" data-kind="${kind}"></small>`;
  }
  function updateDaily() {
    for (const label of all('.kt-daily')) {
      const {id,kind}=label.dataset;
      const amount=dailyBonus(p.rematches,p.rematchRules,id,kind,serverNow());
      if (label.dataset.amount===String(amount)) continue;
      label.dataset.amount=amount;
      label.textContent=amount ? '★ Daily bonus +'+amount+' coins · resets at 00:00 UTC' :
        p.rematchRules[kind] ? 'Daily bonus claimed · resets at 00:00 UTC' : '';
      const picker=label.parentElement.querySelector('.kt-challenges');
      if (picker) updateTotal(picker);
    }
  }
  function challengePicker(base,hard) {
    const progress=hard?p.regions.kanto.hardProgress:p.progress;
    if(progress<route.length) return '';
    return `<details class="kt-challenges" data-base="${base}">
      <summary>Battle challenges · <span aria-live="polite">0 selected · +0% · ${base} coins</span></summary>
      <p>${hard?'Hard Mode':'Standard'} · Choose for this battle only. Bonuses for 1–4 challenges are ${bonuses.slice(1).join('%, ')}%.</p>
      ${restrictions.map(r=>`<label><input type="checkbox" value="${r.id}">
        <span><strong>${r.name}</strong> · ${r.rule}</span></label>`).join('')}
    </details>`;
  }
  function chosenRules(container) {
    return [...container.querySelectorAll('.kt-challenges input:checked')].map(input=>input.value);
  }
  dialog.addEventListener('change',e=>{
    const picker=e.target.closest('.kt-challenges');
    if(!picker) return;
    updateTotal(picker);
  });
  function updateTotal(picker) {
    const daily=Number(picker.parentElement.querySelector('.kt-daily')?.dataset.amount || 0);
    const count=chosenRules(picker).length;
    const {coins}=challengeReward(Number(picker.dataset.base),count);
    picker.querySelector('summary span').textContent=`${count} selected · +${bonuses[count]}% · ${coins+daily} coins${daily?" incl. daily bonus":""}`;
  }

  function journey() {
    const {hard,hardProgress,champion}=p.regions.kanto;
    const progress=hard ? hardProgress : p.progress;
    el('nav').insertAdjacentHTML('afterend', `
      <div class="kt-switch" role="group" aria-label="Journey view">
        <button id="kt-map-view">${illustration('1F5FA')}Map</button>
        <button id="kt-list-view">${illustration('1F9ED')}Battle List</button>
        ${champion?`<button id="kt-hard" aria-pressed="${hard}">Hard Mode · ${hard?'On':'Off'}</button>`:''}
      </div>`);
    if (champion) el('#kt-hard').onclick=()=>refresh('difficulty',{hard:!hard});
    let index = targetBattle ?? Math.min(progress, route.length - 1);
    targetBattle = undefined;
    el('section').innerHTML = `<div class="kt-badges">
      <b>Kanto · ${p.progress}/${route.length} battles · ${route.slice(0,p.progress).filter(r=>r.badge).length}/8 badges</b>
      ${champion?`<span class="earned champion">♛ Kanto Champion</span>
        <b>Hard Mode · ${hardProgress}/${route.length}</b> · Johto unlocked (coming soon)`:''}</div>
      ${badges()}
      ${hard?'<p class="kt-hard-info">Hard Mode · Start with 5 cards against 8. Face upgraded decks for 25% more coins (rounded to the nearest 5) and a booster per first win. Beat gyms to gild your badges.</p>':''}
      <p class="kt-key">Choose a trainer or gym. ✓ Cleared · Gold next · Gray locked · ◷ Resting</p>
      <div class="kt-road ${hard?"kt-hard":""}">${regionMap(progress,p.trades,p.legends)}<div class="kt-stops">${route.map((r, i) =>
        `<button ${i > progress ? 'disabled' : ''}>${portrait(r,i)}${i < progress ? '✓' : i + 1} · ${r.place}${r.badge ? ' ◆' : ''}<small>${r.name}</small></button>`).join('')}</div>
      <div class="kt-encounter"></div></div>`;
    if (!hard) el('.kt-switch').insertAdjacentHTML('beforeend',
      '<small class="kt-key">Optional · ⇄ Trainer trade · ★ Legendary battle · Gray = locked</small>');
    function scenery(encounter) {
      const url=environment(encounter);
      const panel=el('.kt-encounter');
      panel.classList.toggle('with-art',!!url);
      panel.style.setProperty('--scene',url?`url("${url}")`:'none');
    }
    const pins=all('.kt-pin'), stops=all('.kt-stops button');
    function tick() {
      updateDaily();
      const now=serverNow();
      for (let i=0;i<progress;i++) {
        const {badge}=route[i];
        if (!badge) continue;
        const {leader,global}=cooldowns(p.rematches,p.rematchRules,badge,now);
        const resting=!!(leader || global);
        for (const b of [pins[i],stops[i]]) {
          if (b.classList.contains('resting')===resting) continue;
          b.classList.toggle('resting',resting);
          b.dataset.label ??= b.getAttribute('aria-label') || b.textContent;
          b.setAttribute('aria-label',b.dataset.label+(resting?' · Resting':''));
        }
        const info=el('.kt-rest');
        if (i!==index || !info) continue;
        el('.kt-encounter .primary').disabled=resting;
        info.hidden=!resting;
        if (!resting) continue;
        const describe=(title,item,unit)=>{
          if (!item) return '';
          const seconds=Math.ceil((item.until-now)/1000);
          const time=Math.floor(seconds/60)+'m '+String(seconds%60).padStart(2,'0')+'s';
          return `<div><b>${esc(title)} · ${time}</b> · ${item.done}/${item.goal} complete<br>${unit}</div>`;
        };
        info.firstElementChild.innerHTML=describe(route[i].name,leader,'Refresh early with wins over different trainers or completed league matches.')+
          describe('All gyms',global,'Refresh early with wins over different trainers.')+
          (leader && global ? 'Both cooldowns must clear.' : '');
      }
    }
    function focus(i) {
      all('.kt-side-pin').forEach(b=>b.setAttribute('aria-pressed',false));
      index = i;
      const r = route[i], repeat = i < progress;
      const base=winCoins(r,repeat,hard);
      for (const selector of ['.kt-stops button', '.kt-pin']) {
        all(selector).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      }
      const featured = r.featured || DECKS[r.deck]?.featured || (i === 0 ? ['base1-45','base2-33','base1-69'] : ['base1-57','base1-27','base1-48']);
      scenery(r);
      el('.kt-encounter').innerHTML = `
        <small>${progress === route.length ? (hard?'Kanto Master • ':'Kanto Champion • ') : ''}${r.place} • ${r.badge ? r.badge + ' Badge' : 'Classic'}</small>
        <h2 class="kt-opponent">${portrait(r,i)}${r.name}</h2><div class="kt-fan">${featured.map(id=>art(id)).join('')}</div>
        <p>${r.text}</p><b>${base} ${progress>=route.length?'base ':''}coins${repeat ? '' : ' + ' + (r.badge && !hard ? esc(DECKS[r.deck].name) : rewardSet(i).name + ' booster')}</b>
        ${r.badge && repeat ? `<div class="kt-goal">${preview(r.badge)} <b>${r.badge} card back</b> · ${p.styles.unlocked.includes(r.badge)?'✓ Unlocked':'Win a rematch with '+esc(DECKS[r.deck].name)+' and let '+r.name+' take at most '+rematchLimit+' prizes.'}</div>` : ''}
        ${Object.values(promos).filter(c=>c.index===i).map(c=>`<div class="kt-goal"><b>★ #${c.number} ${esc(c.name)}</b> · ${(p.promos.includes(c.id)?'✓ Repeat · ':'')+objective(c)}</div>`).join('')}
        ${repeat?dailyLabel(r.badge || r.name,r.badge?'gym':'trainer'):''}
        ${challengePicker(base,hard)}
        ${repeat && r.badge && p.rematchRules.globalMinutes ? `<small class="kt-streak">Gym rematch streak · ${p.rematches?.streak || 0}/${p.rematchRules.streak} wins before all gyms rest. A trainer win resets the streak.</small>` : ''}
        ${repeat && r.badge?'<div class="kt-rest" hidden><div></div><button type="button">View available trainers</button></div>':''}
        <div class="kt-controls"><label>Battle deck <select>${options()}</select></label>
        <button class="primary">${repeat ? 'Rematch' : 'Battle'}</button></div>`;
      el('select').onchange = e => selected = e.target.value;
      tick();
      const trainers=el('.kt-rest button');
      if (trainers) trainers.onclick=()=>{
        const target=route.findIndex((candidate,j)=>j<=progress && !candidate.badge &&
          !p.rematches?.leaders[r.badge]?.trainers.includes(candidate.name) &&
          !p.rematches?.global?.trainers.includes(candidate.name));
        focus(Math.max(0,target));
        switchView(false);
      };
      el('.kt-encounter .primary').onclick = () => {
        if (busy) return;
        dialog.close();
        start(selected, { name: p.name, index, dark:p.dark, challenges:chosenRules(el('.kt-encounter')) }, reward => {
          document.body.append(dialog);
          dialog.showModal();
          refresh('profile', {}, reward);
        });
      };
    }
    function switchView(map) {
      if (!map && el('.kt-side-pin[aria-pressed=true]')) focus(index);
      el('.kt-key').hidden = !map;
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
    all('.kt-side-pin').forEach(pin=>pin.onclick=()=>{
      const q = [...trades,...expeditions].find(item=>item.id===pin.dataset.side);
      all('.kt-side-pin, .kt-pin, .kt-stops button').forEach(b=>b.setAttribute('aria-pressed',b===pin));
      const panel = el('.kt-encounter');
      scenery(q);
      panel.innerHTML = `<small>Optional · ${q.place}</small>
        ${q.want ? tradePanel(q,available(p)) : `<label>Battle deck <select id="kt-expedition">${options()}</select></label>${legendPanel(q)}`}`;
      bindQuests();
      panel.scrollIntoView({block:'nearest'});
    });
    focus(index);
    switchView(mapMode);
    rewardTimer=setInterval(tick,1000);
  }
  function confirmExchange(title, description, submit, accept) {
    if (busy || el('.kt-confirm')) return;
    const modal = document.createElement('dialog');
    modal.className = 'kt-confirm';
    modal.setAttribute('aria-label',title);
    modal.innerHTML = `<h2>${title}</h2>${description}<form method="dialog">
      <button value="cancel" autofocus>Cancel</button><button value="ok" class="primary">${submit}</button></form>`;
    modal.onclose = () => {
      modal.remove();
      if (modal.returnValue === 'ok') accept();
    };
    dialog.append(modal);
    modal.showModal();
  }

  function reviewSale(op,fields,list) {
    let total = 0;
    const rows = Object.entries(list).map(([id,n])=>{
      const value = n * price(id);
      total += value;
      return `<li>${n} × ${esc(CARDS[id].name)} · ${numberLabel(id)}<br>
        ${value} coins · ${p.owned[id]-n} left</li>`;
    });
    if (!total) return;
    confirmExchange('Sell '+sum(list)+' cards?',`<ul class="kt-sale">${rows.join('')}</ul>
      <p>Balance after sale · ${p.coins+total} coins</p>`,'Sell for '+total+' coins',()=>refresh(op,fields));
  }

  function buyback() {
    const view = el('#kt-buyback');
    view.innerHTML = `<h3>Card buyback</h3>
      <p>Favorites and cards needed by your decks are protected. Bulk sales also skip cards marked for trade.</p>
      <p>${Object.entries(values).map(([tier,n])=>tier+' '+n).join(' · ')} coins per card</p>
      <div class="kt-controls"><button id="kt-single">Choose individual cards</button>
      <button id="kt-excess"></button></div>
      <div class="kt-controls"><label>Keep basic Energy per printing (minimum ${p.reserve})
      <input type="number" min="0" max="9999" value="${p.keepEnergy}" id="kt-keep"></label>
      <button id="kt-energy"></button></div>`;
    el('#kt-single').onclick = async () => {
      page=2; await refresh();
      if (!el('#kt-ownership')) return;
      el('#kt-ownership').value='free';
      el('#kt-ownership').dispatchEvent(new Event('input'));
    };
    function offer(energy) {
      const b = el(energy?'#kt-energy':'#kt-excess');
      const keep = energy ? el('#kt-keep').valueAsNumber : p.reserve;
      const list = Number.isInteger(keep) && keep>=0 && keep<=9999 ? surplus(p,energy,keep) : {};
      b.disabled = !sum(list);
      b.textContent = (energy?'Review Energy sale':`Review extras over ${p.reserve} per printing`)+' · '+sum(list)+' cards';
      b.onclick = () => reviewSale('bulk',{energy,keep,list},list);
    }
    el('#kt-keep').oninput = () => offer(true);
    offer(true); offer(false);
  }

  function legendPanel(q) {
    const done = p.legends.includes(q.id), locked = p.progress < q.unlock;
    return `<div class="kt-side"><b class="kt-quest-name">${portrait(CARDS[q.id])}${CARDS[q.id].name} · ${q.place}</b>
      ${art(q.id,true)}<small>${q.story}</small>
      <small>${done?'✓ Holo claimed · '+winCoins({},true)+' coins per win':'Win one holo · Retry losses freely'}</small>
      ${done?dailyLabel(q.id,'legend')+challengePicker(winCoins({},true),false):''}
      <button data-quest="${q.index}" ${locked?'disabled':''}>
        ${done?'Rematch':locked?'Defeat '+q.gate:'Battle'}</button></div>`;
  }
  function tradePanel(t, free) {
    const lines = {
      route2: 'I looked away for a second and Abra teleported out of my binder! Got a spare?',
      cerulean: 'I’ve been practicing my turns. Think Poliwhirl could teach me that spiral?',
      vermilion: 'Every morning I hear a Spearow above the docks. I’d love one for my deck.',
      cinnabar: 'The lab needs a steady charge. Electrode gets a little too excited around the equipment…'
    };
    const printings = numbers.filter(id=>CARDS[id].name===t.want);
    const eligible = printings.filter(id=>free[id]>0);
    const locked = p.progress<t.unlock, done = p.trades.includes(t.id);
    const preview = eligible[0] || printings.find(id=>p.owned[id]) || printings[0];
    return `<div class="kt-side"><b class="kt-quest-name">${portrait({name:t.trainer})}${t.trainer} · ${t.place}</b>
      <small>“${done?'Thanks for the trade!':lines[t.id]}”</small>
      <div class="kt-pair">
        <div>You give${art(preview,true)}<b>${t.want}</b></div>
        <div>You get${art(t.give,true)}<b>${esc(CARDS[t.give].name)}</b><small>${numberLabel(t.give)}</small></div>
      </div>
      ${!locked && !done && eligible.length ? `<select aria-label="Choose ${t.want}">${eligible.map(id=>`<option value="${id}">${numberLabel(id)} · ${free[id]} spare</option>`).join('')}</select>`:'<small>Any spare printing accepted</small>'}
      <button data-trade="${t.id}" ${locked||done||!eligible.length?'disabled':''}>
      ${done?'✓ Traded':locked?'Defeat '+t.gate:eligible.length?'Review trade':'Need spare '+t.want}</button></div>`;
  }
  function sideQuests() {
    const free = available(p);
    el('section').innerHTML = `<h2>Legendary encounters · ${p.legends.length}/4</h2>
      <label>Battle deck <select id="kt-expedition">${options()}</select></label>
      <div class="kt-cards kt-quests">${expeditions.map(legendPanel).join('')}</div>
      <h2>Trainer trades · ${p.trades.length}/4</h2>
      <p>Each trainer trades once. Choose any spare printing of the requested card.</p>
      <div class="kt-cards kt-quests kt-trades">${trades.map(t=>tradePanel(t,free)).join('')}</div>`;
    bindQuests();
    rewardTimer=setInterval(updateDaily,1000);
  }
  function bindQuests() {
    updateDaily();
    const deck = el('#kt-expedition');
    if (deck) deck.onchange = e => selected=e.target.value;
    all('.kt-side select').forEach(select=>select.onchange=()=>{
      select.closest('.kt-side').querySelector('.kt-pair img').outerHTML = art(select.value,true);
    });
    all('[data-quest]').forEach(b=>b.onclick=()=>{
      if (busy) return;
      dialog.close();
      start(selected,{name:p.name,dark:p.dark,index:Number(b.dataset.quest),challenges:chosenRules(b.closest('.kt-side'))},reward=>{
        document.body.append(dialog);
        dialog.showModal();
        refresh('profile',{},reward);
      });
    });
    all('[data-trade]').forEach(b=>b.onclick=()=>{
      const t = trades.find(x=>x.id===b.dataset.trade);
      const card=b.previousElementSibling.value;
      confirmExchange('Confirm trade',`<p>Give one ${t.want} (${numberLabel(card)}) to ${t.trainer} for one ${esc(CARDS[t.give].name)} (${numberLabel(t.give)}).</p>`,
        'Trade',()=>refresh('trade',{id:t.id,card}));
    });
  }

  function wallet() {
    return `<div class="kt-wallet"><b>Redemption tokens</b>${Object.entries({...tokens,accessory:"Accessory",challenger:"Challenger"}).map(([id,name])=>
      `<span>${name} <strong>× ${p.tickets[id]||0}</strong></span>`).join('')}</div>`;
  }
  function preview(id) {
    const item=skins[id];
    if (!item) return '';
    if (item.kind==='back') return `<img src="${backArt(id)}" width="48" alt="">`;
    if (item.kind==='box') return deckBox(undefined,item.cover,item.title,id);
    const [dark,light]=item.colors;
    return `<span class="kt-medal" style="color:#${dark};background:radial-gradient(#${light} 35%,#${dark})">
      ${coinArt(id) || item.face || (item.badge ? badgeIcon(item.badge) : item.mark || '★')}</span>`;
  }

  function gallery() {
    const boxes=catalog.flatMap(group=>group.decks);
    const owned=id=>boxes.includes(id) ? p.decks.includes(id) : p.styles.unlocked.includes(id);
    const featured=rotation(p.monthly.month);
    const groups={box:'Deck boxes',back:'Card backs',coin:'Coins'};
    const ids=[...boxes,...Object.keys(skins)];
    const items=kind=>ids.filter(id=>(skins[id]?.kind ?? "box")===kind);
    function source(id) {
      if (boxes.includes(id)) {
        const leader=route.find(r=>r.badge && r.deck===id);
        return id==='ash'?'Starter deck':leader?'Defeat '+leader.name:'Shop · Included with deck';
      }
      const item=skins[id];
      const set=accessories.find(a=>a.coin===id || a.box===id);
      if (set) return (set.index<p.progress?'Shop':'Defeat '+set.name+' to unlock')+' · '+set.cost+' coins per set';
      if (item.badge && item.kind==='back') {
        const leader=route.find(r=>r.badge===item.badge);
        return `Beat ${leader.name} again with ${esc(DECKS[leader.deck].name)}. Allow at most ${rematchLimit} prizes.`;
      }
      if (item.badge) {
        return Array.from({length:12},(_,i)=>{
          const month=new Date(Date.UTC(Number(p.monthly.month.slice(0,4)),i,1));
          const {mid,top}=rotation(month.toISOString().slice(0,7));
          return mid===id || top===id ? month.toLocaleString('en',{month:'short',timeZone:'UTC'})+' · '+(mid===id?12:40)+' matches' : '';
        }).filter(Boolean).join(' / ');
      }
      if (premium.some(pair=>pair[item.kind]===id)) {
        const step=tracks.played.find(([,key])=>featured[key]===id);
        return 'Shop · '+premiumCost.toLocaleString('en-US')+' coins'+(step?' or '+step[0]+' matches this month':'');
      }
      return 'Past PvP reward';
    }
    el('section').innerHTML=`<h2>Accessories · ${ids.filter(owned).length} / ${ids.length} collected</h2>
      <p>Equip defaults under PvP rewards, or open a deck under Decks to choose its own coin and card back.</p>
      <div class="kt-controls">${Object.entries(groups).map(([kind,title])=>{
        const group=items(kind);
        return `<button data-group-kind="${kind}">${title} · ${group.filter(owned).length} / ${group.length}</button>`;
      }).join('')}
      <select aria-label="Accessory ownership"><option value="all">All designs</option><option value="owned">Collected</option><option value="missing">Missing</option></select></div>
      <div class="kt-products"></div>`;
    const filter=el('section select');
    function display(kind) {
      all('[data-group-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.groupKind===kind));
      const list=items(kind).filter(id=>filter.value==='all' || owned(id)===(filter.value==='owned'));
      el('.kt-products').innerHTML=list.map(id=>`<div class="kt-offer"><div>${boxes.includes(id)?deckBox(id):preview(id)}</div>
        <b>${esc((skins[id] || DECKS[id]).name)}</b><strong>${owned(id)?'✓ Collected':'Missing'}</strong>
        <small>${source(id)}</small></div>`).join('') || '<p>No designs match this filter.</p>';
      filter.onchange=()=>display(kind);
    }
    all('[data-group-kind]').forEach(b=>b.onclick=()=>display(b.dataset.groupKind));
    display('box');
  }

  function coinTimeline(month) {
    const year=month.slice(0,4);
    const months=Array.from({length:12},(_,i)=>{
      const key=year+'-'+String(i+1).padStart(2,'0');
      const title=new Date(key+'-01T00:00:00Z').toLocaleString('en',{month:'short',timeZone:'UTC'});
      return {title,active:key===month,...rotation(key)};
    });
    const row=(tier,count)=>`<tr><th scope="row">${count} matches</th>${months.map(m=>{
      const id=m[tier], item=skins[id];
      const name=item.name.replace(/ coin$/,'');
      return `<td class="${m.active?'current':''}" title="${item.badge ? item.badge+' Badge' : 'Collector coin'}">
        ${item.badge ? badgeIcon(item.badge) : preview(id)}<span>${esc(name)}</span></td>`;
    }).join('')}</tr>`;
    return `<div class="kt-stock kt-calendar">
      <h3>${year} · Gym leader coin timeline</h3>
      <p>Play 12 matches for the top row and 40 for the bottom row. Every third month features collector coins.</p>
      <div tabindex="0" role="region" aria-label="Monthly coin rewards">
        <table><thead><tr><th scope="col">Played</th>${months.map(m=>
          `<th scope="col" ${m.active?'aria-current="date" class="current"':''}>${m.title}</th>`).join('')}</tr></thead>
        <tbody>${row('mid',12)}${row('top',40)}</tbody></table>
      </div></div>`;
  }

  function league() {
    const {month}=p.monthly;
    const featured=rotation(month);
    const end=new Date(month+'-01T00:00:00Z');
    end.setUTCMonth(end.getUTCMonth()+1);
    el('section').innerHTML=`<h2>Multiplayer rewards · ${month}</h2>
      <p>Choose Multiplayer from the ••• menu. Finish a match for ${baseCoins} coins, plus ${winnerCoins-baseCoins} for a win.
      Leaving ends the match without rewards for either player. Matches against your own account don’t count.</p>
      <p>Bonuses arrive automatically. Both tracks reset ${end.toISOString().slice(0,10)} at 00:00 UTC. Tokens and designs carry over.</p>
      <p>Gym coins swap tiers after six months. March, June, September and December feature collector coins. Repeat designs pay 60 coins.</p>
      <div class="kt-tracks">${Object.entries(tracks).map(([key,steps])=>{
        const total=p.monthly[key], goal=steps.at(-1)[0];
        return `<div class="kt-stock"><h3>${key==='wins'?'Wins':'Matches played'} · ${total} / ${goal}</h3>
          <progress value="${Math.min(total,goal)}" max="${goal}"></progress>
          ${steps.map(([n,prize])=>`<div class="kt-step ${total>=n?'earned':''}"><b>${n}</b>
            <span class="kt-milestone">${featured[prize] ? preview(featured[prize])+skins[featured[prize]].name+(monthlyPrize(p,prize)===60?' · 60 coins':'') : label(monthlyPrize(p,prize))}</span><small>${total>=n?'✓ Earned':n-total+' to go'}</small></div>`).join('')}</div>`;
      }).join('')}</div>
      ${wallet()}<button id="kt-spend">Redeem in Shop</button>
      <h3>Battle designs</h3><p>Equip unlocked designs for Story Mode and multiplayer. Find more in the Shop and in gym rematches.</p>
      ${['back','coin','box'].map(kind=>`<h4>${{back:'Card backs',coin:'Coins',box:'Deck boxes'}[kind]}</h4>
        <div class="kt-controls kt-gear">${['',...p.styles.unlocked.filter(id=>skins[id]?.kind===kind)].map(id=>
          `<button data-style="${id}" data-kind="${kind}" aria-pressed="${(p.styles[kind]||'')===id}">
            ${preview(id)}${skins[id]?.name || 'Default '+kind}${(p.styles[kind]||'')===id?' ✓':''}</button>`).join('')}</div>`).join('')}`;
    el('section').insertAdjacentHTML('beforeend',coinTimeline(month));
    el('#kt-spend').onclick=()=>{page=1;render();};
    all('[data-style]').forEach(b=>b.onclick=()=>refresh('style',b.dataset));
  }

  function shop() {
    function tokenChoices(id,deck=false) {
      const choices=deck ? [['deck',1]] : [['single',1],['five',5],['ten',10]];
      const buttons=choices.filter(([key])=>p.tickets[key]).map(([key,count])=>
        `<button data-ticket="${key}" data-count="${count}" value="${id}">Redeem ${deck?'deck':count+'× booster'} token · ${p.tickets[key]} owned</button>`);
      return `<div class="kt-token-pay"><small>or pay with a token</small>
        ${buttons.join('') || '<button disabled>No '+(deck?'deck':'booster')+' tokens</button>'}</div>`;
    }
    function booster(set) {
      const locked = set.unlock > p.progress;
      const slots=slotsFor(set.id);
      return `<div class="kt-product">${product(set.id, true)}
        <b>${set.name} boosters<br><small>${slots.Common} common · ${slots['Basic Energy']} Energy</small></b>
        ${locked ? `<small>Defeat ${set.after}</small><button disabled>Locked</button>` : `
          <select aria-label="${set.name} coin purchase quantity">${bundles.map(b =>
            `<option value="${b.count}">${b.count}× · ${b.cost} coins</option>`).join('')}</select>
          <button class="primary" data-pack="${set.id}">Buy boosters</button>
          ${tokenChoices(set.id)}`}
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
        ${available ? tokenChoices(key,true) : ''}
      </div>`;
    }
    const offers=accessories.filter(item=>item.index<p.progress);
    const featured=Object.values(rotation(p.monthly.month));
    function offer(id,title,image,cost) {
      const owned=p.styles.unlocked.includes(id);
      return `<div class="kt-offer"><div>${image}</div><b>${title}</b>
        ${featured.includes(id)?'<small>Also on this month’s track</small>':''}
        <button data-offer="${id}" ${owned || p.coins<cost?'disabled':''}>${owned?'✓ Owned':'Buy · '+cost.toLocaleString('en-US')+' coins'}</button>
        ${owned?'':`<button data-offer="${id}" data-redeem ${p.tickets.accessory?'':'disabled'}>Redeem · 1 accessory token</button>`}</div>`;
    }
    el('section').innerHTML = `<h2>Poké Mart</h2>${wallet()}
      <div class="kt-stock">
        <h3>Challenger token · ${prices.challenger} coins</h3>
        <p>Use one token to enter a tournament. Limit one purchase per week. Resets Monday at 00:00 UTC.</p>
        <button class="primary" id="kt-challenger" disabled>Buy 1 challenger token</button>
      </div>
      <p>Choose a quantity for a coin purchase, or redeem a matching token at no extra cost.</p><div class="kt-stock" id="kt-buyback"></div>
      <details class="kt-stock"><summary>Trainer accessories · ${offers.length} sets available</summary>
        <p>Defeat trainers on your Journey to buy their deck box and coin together. Equip each separately under PvP rewards.</p>
        <div class="kt-products">${offers.map(a=>offer(a.box,a.name+' set',preview(a.box)+preview(a.coin),a.cost)).join('')}</div></details>
      ${['coin','back'].map(kind=>`<details class="kt-stock"><summary>Collector ${kind==='coin'?'coins':'card backs'} · 40 designs</summary>
        <p>Permanent cosmetic unlocks. Equip under PvP rewards → Battle designs. Owning a monthly reward converts it to 60 coins.</p>
        <div class="kt-products">${premium.map(pair=>pair[kind]).map(id=>offer(id,skins[id].name,preview(id),premiumCost)).join('')}</div></details>`).join('')}
      <p>☆ Incomplete · <span class="kt-star rank-1">★</span> Every card · <span class="kt-star rank-4">★</span> Four or more of every card</p>
      <p>Each deck purchase adds all 60 cards to your collection, including duplicates.</p>
      <p>Each 11-card pack includes 3 uncommons and 1 rare. Common and basic Energy counts vary by set.</p>
      <p>Game odds per pack · 1 in 3 for a holo, including a 1 in 72 chance of a secret rare in Team Rocket. Buy 24 packs for the price of 20 or a 36-pack box for 2,100 coins.</p>
      ${catalog.map(({ group, set, decks }) => `<div class="kt-stock" data-group="${group}">
        <h3>${set?star(set):''} ${set?.name || 'Anime trainers'} · ${decks.filter(k => p.decks.includes(k)).length}/${decks.length} decks owned</h3>
        <div class="kt-products">${set ? booster(set) : ''}${decks.map(precon).join('')}</div>
      </div>`).join('')}`;

    const challenger=el('#kt-challenger');
    function updateChallenger() {
      const sold=p.challengerAvailableAt>serverNow();
      const short=p.coins<prices.challenger;
      challenger.disabled=sold || short;
      challenger.textContent=sold ? 'Purchased this week' : short ? 'Not enough coins' : 'Buy 1 challenger token';
      if (sold) rewardTimer=setTimeout(updateChallenger,p.challengerAvailableAt-serverNow());
    }
    challenger.onclick=()=>confirmPurchase('buyChallenger',{},'1 challenger token · Weekly offer',prices.challenger);
    updateChallenger();
    buyback();
    all('[data-offer]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.offer, set=offers.find(a=>a.box===id);
      if (b.hasAttribute('data-redeem')) {
        const item=set ? set.name+' deck box and coin' : skins[id].name;
        return confirmExchange('Redeem accessory token',`<p>Use one accessory token for ${esc(item)}? No coins will be spent.</p>
          <p>Tokens remaining · <b>${p.tickets.accessory-1}</b></p>`,'Redeem 1 token',
          ()=>refresh(set?'accessory':'design',{id,ticket:'accessory'}));
      }
      if (set) confirmPurchase('accessory',{id},set.name+' deck box and coin',set.cost);
      else confirmPurchase('design',{id},skins[id].name,premiumCost);
    });
    all('[data-ticket]').forEach(b=>b.onclick=()=>{
      const ticket=b.dataset.ticket, id=b.value, deck=ticket==='deck';
      const item=deck ? DECKS[id].name : stock.find(x=>x.id===id).name;
      confirmExchange('Redeem token',`<p>Use one ${tokens[ticket]} token for ${esc(item)}? No coins will be spent.</p><p>Tokens remaining · <b>${p.tickets[ticket]-1}</b></p>`,
        'Redeem 1 token',()=>refresh(deck?'deck':'pack',{ticket,id,count:Number(b.dataset.count||1)}));
    });
    function confirmPurchase(op, fields, item, cost) {
      if (busy || cost > p.coins || el('.kt-confirm')) return;
      const modal = document.createElement('dialog');
      modal.className = 'kt-confirm';
      modal.setAttribute('aria-labelledby', 'kt-confirm-title');
      modal.innerHTML = `<h2 id="kt-confirm-title">Confirm coin purchase</h2>
        <p>${esc(item)}</p>
        <p>${op==='buyChallenger' ? 'Challenger tokens after purchase · '+((p.tickets.challenger||0)+1)+'.' : 'Tokens unchanged.'} Balance after purchase · <b>${(p.coins - cost).toLocaleString('en-US')} coins</b></p>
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
        b.textContent = `Buy ${bundle.count}× · ${bundle.cost} coins`;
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
  function createButton() {
    return p.custom.length>=20
      ? '<button id="kt-create" disabled>Create deck · 20/20 saved</button>'
      : '<button id="kt-create" class="primary">＋ Create deck</button>';
  }
  function createDeck() {
    page=tabs.indexOf('Decks');
    editingDeck='new';
    render();
    el('#kt-name').focus();
  }
  function personalBox(d, shortName, box=p.deckStyles?.[d.id]?.box ?? p.styles.box) {
    return equipment({key:d.id,cover:d.cover,title:d.name,box,shortName}).box;
  }
  function deckPicker() {
    const decks = choices();
    el('section').innerHTML = `<div class="kt-controls"><h2>Choose a deck</h2>${createButton()}</div>
      <p>Customize the deck box, label, coin and card back, view the card list or edit a copy. Your original decks stay intact.</p>
      <div class="kt-decks">${decks.map(d => `<button>
        ${personalBox(d,p.deckStyles?.[d.id]?.shortName)}<b>${esc(d.name)}</b>
        <small>${d.format ? 'Preconstructed' : 'Custom'} · ${sum(d.list)} cards</small>
        </button>`).join('')}</div>`;
    el('#kt-create').onclick=createDeck;
    all('.kt-decks button').forEach((button, i) => button.onclick = () => {
      selected = decks[i].id;
      editingDeck = true;
      render();
    });
  }
  function deckSettings(deck) {
    const id=deck.id;
    const panel=el('#kt-deck-style');
    const kinds=['back','coin','box'];
    const value=kind=>panel.elements[kind].value;
    function update() {
      const cover=deck.format ? undefined : el('.kt-design input:checked').value;
      const box=value('box')==='inherit'?p.styles.box:value('box');
      panel.querySelector('[data-preview="box"]').innerHTML=personalBox({...deck,cover},value('shortName').trim(),box);
      for (const kind of ['back','coin']) {
        const style=value(kind)==='inherit'?p.styles[kind]:value(kind);
        panel.querySelector('[data-preview="'+kind+'"]').innerHTML=preview(style);
      }
      el('#kt-style-status').textContent='';
    }
    panel.innerHTML=`<b>Battle designs</b>
      <span data-preview="box"></span>
      <label>Deck short name
        <input name="shortName" maxlength="${boxNameLimit}" placeholder="Default label">
        <small>Box only · Up to ${boxNameLimit} characters · Visible in battle</small>
      </label>${kinds.map(kind=>{
      const options=p.styles.unlocked.filter(key=>skins[key]?.kind===kind);
      return `<label>${kind==='back'?'Card back':kind==='box'?'Deck box':'Coin'} <select name="${kind}">
        <option value="inherit">Account · ${skins[p.styles[kind]]?.name || 'Standard'}</option>
        <option value="">${kind==='box'?'Deck cover':'Standard'}</option>
        ${options.map(key=>`<option value="${key}">${esc(skins[key].name)}</option>`).join('')}
        </select></label>${kind==='box'?'':`<span data-preview="${kind}"></span>`}`;
    }).join('')}<button>Save designs</button><small role="status" id="kt-style-status"></small>`;
    panel.elements.shortName.value=p.deckStyles?.[id]?.shortName || '';
    panel.elements.shortName.oninput=update;
    for (const kind of kinds) panel.elements[kind].value=p.deckStyles?.[id]?.[kind] ?? 'inherit';
    update();
    panel.onchange=update;
    function designs() {
      const fields={shortName:value('shortName').trim()};
      for (const kind of kinds) fields[kind]=value(kind)==='inherit'?null:value(kind);
      return fields;
    }
    panel.onsubmit=async e=>{
      e.preventDefault();
      const fields={id,...designs()};
      if (!deck.format) fields.cover=el('.kt-design input:checked').value;
      const controls=all('#kt-deck-style button,#kt-deck-style select,#kt-deck-style input,.kt-design input');
      controls.forEach(c=>c.disabled=true);
      try { await refresh('deckStyle',fields); }
      finally { controls.forEach(c=>c.disabled=false); }
    };
    return {designs, useCover() {
      panel.elements.box.value='';
      update();
    }};
  }

  function library(editing) {
    const creating=editing && editingDeck==='new';
    const base = creating ? {name:'New deck',list:{},cover:'halo'} : choices().find(d => d.id === selected);
    const list = { ...base.list };
    const chosen = base.cover || theme(base.id,base.types?.[0]);
    const editor = `<div class="kt-controls">
      <button id="kt-load">← All decks</button><b>${esc(base.name)}</b>
      <input maxlength="32" id="kt-name" aria-label="Deck name" placeholder="Name your deck" value="${creating ? '' : esc(base.format ? base.name + ' remix' : base.name)}">
      <button class="primary" id="kt-save">Save ${creating ? 'deck' : base.format ? 'copy' : 'changes'}</button>
      ${creating || base.format ? '' : '<button id="kt-copy">Save copy</button><button id="kt-delete">Delete</button>'}
      <button id="kt-clear">Clear list</button></div>
      ${creating ? '<p>Use + and − to choose 60 cards from your collection. Include a Basic Pokémon. You can use up to four cards with the same name, except basic Energy. Select “In deck” to review your list.</p>' : '<form id="kt-deck-style" class="kt-controls"></form>'}
      <details class="kt-design"><summary>${base.format?'Cover for custom copy':'Deck cover'} · <span>${covers[chosen][0]}</span></summary>
        <div>${Object.entries(covers).map(([key,[label]])=>`<label>
          <input type="radio" name="design" value="${key}" ${key===chosen?'checked':''}>
          <img src="${coverImage(key)}" alt="" loading="lazy">${label}</label>`).join('')}</div>
      </details>
      <div class="kt-controls"><strong></strong><span id="kt-hint"></span></div>`;
    el('section').innerHTML = `${editing ? editor : `<h2>Collection · ${Object.keys(p.owned).length} / ${numbers.length}</h2>
        <p>Favorites protect every copy of a printing. Other players see anonymous wishlist counts. Sell spare copies here or use bulk buyback in the Shop.</p>
        <form id="kt-reserve" class="kt-controls">
          <label>Keep copies per printing <input type="number" required min="0" max="9999" value="${p.reserve}"></label>
          <button>Save reserve</button>
          <small>Only copies above this amount count as spares for sales and trades. Set to 0 to allow selling your last copy.</small>
        </form>
        <button id="kt-album">★ Black Star Promos · ${p.promos.length} / 53</button>
        <div class="kt-progress">${stock.map(s=>{
          const total=setSizes[s.id], have=Object.keys(p.owned).filter(id=>CARDS[id].set===s.id).length;
          return `<button value="${s.id}">${s.name}<br>${have} / ${total}<progress max="${total}" value="${have}"></progress></button>`;
        }).join('')}</div>`}
      <div class="kt-controls"><b>${sum(p.owned)} owned</b>
      ${editing ? '' : `<label><input id="kt-hide-basic" type="checkbox" ${hideBasic ? 'checked' : ''}> Hide basic Energy</label>`}
      <input type="search" placeholder="Search name or type" aria-label="Search collection">
      <select aria-label="Filter collection" id="kt-kind"><option value="">All cards</option>${editing ? '<option value="list" selected>In deck</option>' : ''}<option value="pokemon">Pokémon</option><option value="energy">Energy</option><option value="trainer">Trainer</option></select>
      <select id="kt-set" aria-label="Filter set"><option value="">All sets</option><option value="basep">Black Star Promos</option>${stock.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select>
      ${editing?'':`<select id="kt-ownership" aria-label="Ownership"><option value="owned">Owned</option><option value="all">All printings</option><option value="missing">Missing</option><option value="copies">Duplicates</option><option value="free">Available to sell</option><option value="favorites">Favorites</option><option value="trading">For trade</option><option value="wishlist">Wishlist</option></select>`}
      <select id="kt-rarity" aria-label="Rarity"><option value="">All rarities</option>${['Common','Basic Energy','Uncommon','Rare','Holo rare','Secret rare','Promo'].map(r=>`<option>${r}</option>`).join('')}</select>
      <select id="kt-sort"  aria-label="Sort cards">
        <option value="name">Name · A–Z</option><option value="reverse">Name · Z–A</option>
        <option value="set">Set &amp; number</option><option value="owned">Most owned</option>
        <option value="fewest">Fewest owned</option><option value="type">Type</option>
        <option value="hp">Highest HP</option>
        ${editing?'':'<option value="demand">Most wishlisted by others</option>'}
      </select></div>
      <div class="kt-cards"></div>`;
    if (!editing) el('#kt-reserve').onsubmit = e => {
      e.preventDefault();
      refresh('reserve', {reserve: el('#kt-reserve input').valueAsNumber});
    };
    if (!editing) el('#kt-album').onclick = () => { page=4; render(); };
    if (editing) {
      if (creating) {
        el('#kt-kind').value='';
      }
      const settings=creating ? null : deckSettings(base);
      el('#kt-name').oninput=validate;
      el('#kt-load').onclick = () => { editingDeck = false; render(); };
      const design = () => el('.kt-design input:checked').value;
      el('.kt-design').onchange = () => {
        el('.kt-design span').textContent = covers[design()][0];
        if (!base.format) settings?.useCover();
      };
      const save = id => refresh('save', { id, name: el('#kt-name').value, list, cover: design(), designs: base.format || creating ? {box:''} : settings.designs() });
      el('#kt-save').onclick = () => save(creating || base.format ? null : selected);
      if (!creating && !base.format) {
        el('#kt-copy').onclick = () => save(null);
        el('#kt-delete').onclick = () => { if (confirm('Delete this custom deck? Your cards will stay in your collection.')) refresh('delete', { id: selected }); };
      }
      el('#kt-clear').onclick = () => { for (const id in list) delete list[id]; el('#kt-kind').value = ''; grid(); };
    }
    function validate() {
      const error = deckError(list, p.owned, CARDS) || (!el('#kt-name').value.trim() && 'Name your deck.');
      el('.kt-controls strong').textContent = sum(list) + ' / 60 cards';
      el('#kt-hint').textContent = error || 'Ready to save';
      all('#kt-save,#kt-copy').forEach(b => b.disabled = !!error);
    }
    function grid() {
      if (editing) validate();
      const kind = el('#kt-kind').value, set = el('#kt-set').value;
      const query = el('input[type=search]').value.trim().toLowerCase();
      const mode=editing?'owned':el('#kt-ownership').value;
      const tier=el('#kt-rarity').value;
      const free = available(p);
      const ids = (mode==='owned'?Object.keys(p.owned):numbers).filter(id => {
        if (mode==='missing' && p.owned[id] || mode==='copies' && !(p.owned[id]>1)) return false;
        if (mode==='free' && (!free[id] || CARDS[id].set==='basep')) return false;
        if (['favorites','trading','wishlist'].includes(mode) && !p[mode].includes(id)) return false;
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
        demand: (a,b) => (p.demand?.[b]||0)-(p.demand?.[a]||0),
        name: byName, reverse: (a,b) => byName(b,a),
        set: (a,b) => a.localeCompare(b, 'en', { numeric: true }),
        owned: (a,b) => (p.owned[b]||0) - (p.owned[a]||0), fewest: (a,b) => (p.owned[a]||0) - (p.owned[b]||0),
        type: (a,b) => type(a).localeCompare(type(b)),
        hp: (a,b) => (CARDS[b].hp || 0) - (CARDS[a].hp || 0),
      };
      ids.sort((a,b) => compare[sort](a,b) || byName(a,b));
      el('.kt-cards').innerHTML = ids.map(id => `<div class="${p.owned[id]?'':'kt-missing'} ${!editing && p.demand?.[id]?'swap-hot':''}">${!editing && p.demand?.[id]?`<strong class="swap-interest">♥ ${p.demand[id]} wishlist${p.demand[id]===1?'':'s'}</strong>`:''}${p.owned[id]?art(id,true):'<span aria-hidden="true">?</span>'}<b>${esc(CARDS[id].name)}</b><small>${numberLabel(id)}<br>${finish(CARDS[id])} · ${p.owned[id]||0} owned</small>
        ${p.owned[id] ? `<details data-rules="${id}"><summary>Card details</summary><article></article></details>` : ''}
        ${editing?'':`<div class="kt-manage">${[['favorites','★ Favorite'],['trading','For trade'],['wishlist','Wishlist']].map(([flag,label])=>
          flag!=='wishlist' && !p.owned[id] ? '' : `<button data-flag="${flag}" value="${id}" aria-pressed="${p[flag].includes(id)}" ${flag==='trading'&&!free[id]?'disabled':''}>${label}</button>`).join('')}
          ${CARDS[id].set==='basep' && p.owned[id] ? `<small>${free[id]} spare · Not for sale</small>` : free[id]?`<small>${free[id]} spare · ${price(id)} coins each</small>
          <input type="number" min="1" max="${free[id]}" value="1" aria-label="Sell quantity for ${esc(CARDS[id].name)}">
          <button data-sell="${id}">Sell</button>`:p.owned[id]?'<small>0 spare · Protected</small>':''}</div>`}
        ${editing ? `<div><button aria-label="Remove ${esc(CARDS[id].name)}" ${!list[id] ? 'disabled' : ''}>−</button>
        <strong>${list[id] || 0}</strong><button aria-label="Add ${esc(CARDS[id].name)}" ${list[id] === p.owned[id] ? 'disabled' : ''}>+</button></div>` : ''}</div>`).join('') || 'No matching cards.';
      all('[data-rules]').forEach(d => d.ontoggle = () => {
        if (d.open) d.querySelector('article').innerHTML = explainCard(CARDS[d.dataset.rules]);
      });
      if (!editing) {
        all('[data-flag]').forEach(b=>b.onclick=()=>refresh('mark',{id:b.value,flag:b.dataset.flag,on:b.getAttribute('aria-pressed')!=='true'}));
        all('[data-sell]').forEach(b=>b.onclick=()=>{
          const id=b.dataset.sell, input=b.previousElementSibling;
          if (input.reportValidity() && input.valueAsNumber>0) reviewSale('sell',{id,count:input.valueAsNumber},{[id]:input.valueAsNumber});
        });
        return;
      }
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
    if (editing) el('#kt-set').addEventListener('input', () => {
      if (el('#kt-set').value && el('#kt-kind').value==='list') el('#kt-kind').value='';
    });
    all('#kt-rarity,#kt-ownership,#kt-kind,#kt-set,#kt-sort,input[type=search]').forEach(e => e.oninput = grid);
    grid();
  }
  render();
  dialog.showModal();
  refresh();
}
