import {eliminated} from './cup-format.js';
import {loadPortraits,poster,roundPoster,roundProgress,matchStatus,svgUrl,zoomPoster,stageNames} from './cup-art.js';
import {CARDS,DECKS} from './cards.js';
import {stock,deckError} from './kanto.js';

import {spectate} from './spectator.js';

function watchList(request,list,items) {
  list.replaceChildren();
  if(!items.length) list.textContent='No matches available yet.';
  for(const item of items) {
    const button=document.createElement('button');
    button.textContent=item.title?'Replay · '+item.title:item.labels.join(' vs ')+' · '+item.viewers+' watching';
    button.onclick=()=>spectate(request,item.id,!!item.title);
    list.append(button);
  }
}

const time=stamp=>new Date(stamp).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
import {callLog} from './stadium.js';
export function cupRecords(request) {
  const history=document.createElement('details');
  history.className='kt-stock cup-records';
  history.innerHTML='<summary>Past tournaments · Results and placements</summary><div></div><button>Show results</button>';
  const more=history.querySelector('button');
  let before;
  async function load() {
    if(more.disabled || more.hidden) return;
    more.disabled=true;
    try {
      const page=await request('cupHistory',{before});
      for(const item of page.items) {
        const result=document.createElement('article');
        result.innerHTML='<button><img></button><details><summary></summary><ol></ol></details>';
        const title=item.mode+' · '+(item.finished?new Date(item.finished).toLocaleString():'Previous event');
        result.querySelector('summary').textContent=title+' · All placements';
        const img=result.querySelector('img');
        img.alt=title+' · View full bracket';
        img.src=svgUrl(item.small);
        const enlarge=result.querySelector('button');
        enlarge.onclick=async()=>{
          enlarge.disabled=true;
          try {
            const {hires}=await request('cupImage',{id:item.id});
            if(result.isConnected) zoomPoster(hires);
          } catch { img.alt='Unable to load bracket. Click to retry.'; }
          finally { enlarge.disabled=false; }
        };
        for(const row of item.placements) {
          const li=document.createElement('li');
          li.value=row.place;
          li.textContent=row.label+(row.bot?' · CPU':'')+' · '+row.wins+' wins · '+row.prizes+' prizes';
          result.querySelector('ol').append(li);
        }
        if(item.calls?.length) result.append(callLog(item.calls).desk);
        const replays=document.createElement('button'), list=document.createElement('div');
        replays.textContent='Match replays';
        replays.onclick=async()=>{
          try { watchList(request,list,await request('replays',{event:item.id})); }
          catch(e) { list.textContent=e.message; }
        };
        result.querySelector('details').append(replays,list);
        history.querySelector('div').append(result);
        before=item.seq;
      }
      more.hidden=!page.more;
      more.textContent='Older tournaments';
      if(!before) history.querySelector('div').textContent='No completed tournaments yet.';
    } catch { more.textContent='Retry loading tournaments'; }
    finally { more.disabled=false; }
  }
  history.ontoggle=()=>{if(history.open && !before) load();};
  more.onclick=load;
  return history;
}


const compact=ids=>Object.entries(ids.reduce((a,id)=>{a[id]=(a[id]||0)+1;return a;},{}));

// The zoom dialog lives outside the tournament pane, which is replaced between rounds.
let liveZoom;
export function showCup(root,p,{art,esc,send,confirm,status,play,history,request}) {
  const t=p.tournament;
  const rounds=stageNames(t);
  const capacity=t.capacity??t.next.capacity??16;
  const find=s=>root.querySelector(s);
  const started=Date.now();
  const joined=t.seat>=0;
  const active=t.id && !['Finished','Cancelled'].includes(t.phase);
  const label=i=>esc(t.roster[i].label)+(t.roster[i].bot?' · CPU':'')+(i===t.seat?' · You':'');
  const cards=ids=>`<div class="kt-cards">${compact(ids).map(([id,n])=>`<div>${art(id,true)}<b>${n} × ${esc(CARDS[id].name)}</b></div>`).join('')}</div>`;
  const action=(op,data)=>send(op,{...data,event:t.id});
  const pane=document.createElement('div');
  root.replaceChildren(pane);
  pane.innerHTML=`<div class="kt-controls"><h2>${t.mode || 'Friday'} Tournament</h2>
    ${t.phase?`<b>${t.phase} ${t.phase==='Battle'?'· '+rounds[t.rounds.length-1]:''}</b>`:''}
    <strong class="cup-clock"></strong></div>
    <p>Fridays at 5:30 pm server time · Registration opens 30 minutes early. Next scheduled event in your time zone · ${t.next.mode} · ${t.next.capacity??16} players · ${time(t.next.start)}</p>
    <p>${t.spectatingLocked?'Watching and replays unlock after your last match in this tournament. You can still follow round scores.':'Tournament matches have delayed public boards and replays. Hands stay private.'}</p><p>${capacity} players · ${capacity>16?'Single elimination until four remain. Double elimination starts at the semifinals. The lower finalist must win twice in the grand final.':!t.id||t.doubleElimination?'Double elimination. A first loss sends you to the lower bracket. A second loss eliminates you. The lower finalist must win twice in the grand final.':'Two rounds, semifinals and simultaneous gold and bronze matches.'} CPU trainers fill empty spots. After 12 minutes the prize leader wins. A tied score goes to the only player present or a coin toss.</p>
    <p>Challenger tokens · ${p.tickets.challenger||0}</p>
    ${t.id?`<div class="kt-stock"><b>1st · ${t.prizes[0]} &nbsp; 2nd · ${t.prizes[1]} &nbsp; 3rd · ${t.prizes[2]} coins</b>
      ${t.podium?t.podium.map((i,n)=>`<h3>${n+1} · ${label(i)}</h3>`).join(''):''}
      ${joined && active?`<p>✓ Registered · ${esc(t.deck||'Draft pool')}</p>`:''}
      <div class="cup-action"></div></div>`:''}
    <p class="cup-sync" role="status" hidden></p>
    <div class="cup-board"></div>
    <details class="kt-stock"><summary>Watch casual multiplayer</summary>
      <p>Both players must opt in. Matches are delayed by at least 15 seconds.</p>
      <button class="watch-refresh">Refresh matches</button><div class="watch-list"></div></details>`;
  const log=callLog(t.calls,true);
  pane.querySelector('.cup-board').before(log.desk);
  const refreshChannels=async()=>{
    const list=pane.querySelector('.watch-list');
    try { watchList(request,list,await request('channels')); }
    catch(e) { list.textContent=e.message; }
  };
  const channels=find('.watch-refresh');
  channels.onclick=refreshChannels;
  channels.parentElement.ontoggle=()=>{if(channels.parentElement.open) refreshChannels();};
  let refreshBoard;
  if(t.rounds?.length) {
    const board=find('.cup-board');
    board.innerHTML=`<div class="cup-stages" role="group" aria-label="Tournament rounds">
      ${rounds.map((name,n)=>`<button type="button" ${t.rounds[n]?'':'disabled'}><b>${name}</b><small></small></button>`).join('')}
      </div>
      <div class="kt-controls"><h3></h3><button type="button">Enlarge round</button></div>
      <div class="cup-grid"></div>
      <button class="cup-poster" type="button"><img alt="Enlarge tournament bracket"></button>`;
    const buttons=[...board.querySelectorAll('.cup-stages button')];
    let selected=t.rounds.length-1;
    function renderRound() {
      buttons.forEach((button,n)=>{
        button.setAttribute('aria-pressed',n===selected);
        button.querySelector('small').textContent=roundProgress(t.rounds[n]);
      });
      board.querySelector('h3').textContent=rounds[selected]+' · Prizes taken';
      const byes=selected===0 && t.byes?.length ? '<article class="kt-stock"><b>Opening byes</b><p>'+t.byes.map(label).join(', ')+'</p></article>' : '';
      find('.cup-grid').innerHTML=byes+t.rounds[selected].map((g,j)=>{
        const title=g.stage?g.stage+' · Match '+(j+1):selected===3?(j?'Third place':'Championship'):'Match '+(j+1);
        return `<article class="kt-stock">
          <b>${title}</b> · <small>${esc(matchStatus(g))}</small>
          ${g.seats.map((i,k)=>`<p class="${g.winner===i?'cup-won':''}">
            <span>${g.winner===i?'✓ ':''}${label(i)}${g.winner==null && g.joined.length===1 && g.joined.includes(i)?' · Ready':''}</span>
            <b>${g.score[k]}</b></p>`).join('')}
          ${g.broadcast==='replay'?'<button data-replay data-game="'+j+'">Replay</button>':
            g.broadcast==='pending'?'<small>Replay available after broadcast delay</small>':
            g.broadcast==='live' && !g.seats.includes(t.seat) && !g.seats.every(i=>t.roster[i].bot)
              ? '<button data-game="'+j+'">Watch match</button>':''}</article>`;
      }).join('');
    }
    find('.cup-grid').onclick=e=>{
      const b=e.target.closest('button[data-game]');
      if(b) spectate(request,t.rounds[selected][Number(b.dataset.game)].id,b.hasAttribute('data-replay'));
    };
    buttons.forEach((button,n)=>button.onclick=()=>{ selected=n; renderRound(); });
    const img=board.querySelector('img');
    const updatePoster=()=>{ if(img.isConnected) img.src=svgUrl(poster(t)); };
    loadPortraits().then(updatePoster);
    function enlarge(draw) {
      const image=zoomPoster(draw(t));
      liveZoom={id:t.id,update:latest=>{ image.src=svgUrl(draw(latest)); }};
      image.closest('dialog').addEventListener('close',()=>{ liveZoom=undefined; },{once:true});
    }
    board.querySelector('.kt-controls button').onclick=()=>enlarge(v=>roundPoster(v,selected));
    board.querySelector('.cup-poster').onclick=()=>enlarge(v=>poster(v,2));
    renderRound();
    refreshBoard=latest=>{
      t.rounds=latest.rounds;
      renderRound();
      updatePoster();
    };
  }
  root.append(history);
  const box=find('.cup-action');
  if(t.phase==='Registration') {
    box.innerHTML=`<p>${t.roster.length} / ${capacity} · ${t.roster.map((_,i)=>label(i)).join(', ')}</p>
      <p>${t.mode==='Draft'?'Study 30 cards for 5 minutes. Pick 11 times per pack, 1 minute per pick. Build for 5 minutes. Keep your cards and saved deck.':
        (t.mode==='Limited'?'Preconstructed decks only.':'Custom and preconstructed decks allowed.')+' Your selection locks until the tournament ends.'}</p>`;
    if(!joined && t.roster.length<capacity) {
      const decks=p.decks.map(id=>({id,name:DECKS[id].name}));
      if(t.mode==='Unlimited') decks.push(...p.custom);
      box.innerHTML+=`<div class="kt-controls">${t.mode==='Draft'?'':`<label>Deck <select>${decks.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>`}
        <button data-pay="coins" ${p.coins<t.fee?'disabled':''}>Enter · ${t.fee} coins</button>
        <button data-pay="challenger" ${p.tickets.challenger?'':'disabled'}>Enter · 1 challenger token</button></div>`;
      for(const b of box.querySelectorAll('button')) b.onclick=()=>{
        const deck=box.querySelector('select');
        confirm('Enter '+t.mode+'?',`<p>${b.textContent} · ${esc(deck?.selectedOptions[0].textContent||'Draft')} · Entry is final. Your trainer name and title will appear on the bracket.</p>`,'Register',
          ()=>action('enterCup',{payment:b.dataset.pay,deck:deck?.value}));
      };
    }
  }
  if(t.starter) {
    box.innerHTML=`<div id="draft-work"></div><details ${t.phase==='Study'?'open':''}><summary>Starter deck · 30</summary>${cards(t.starter)}</details>
      <details><summary>Drafted cards · ${t.picks.length}</summary>${cards(t.picks)}</details>`;
    const work=find('#draft-work');
    if(t.phase==='Draft') {
      work.innerHTML=`<h3>Pack ${1+Math.floor(t.step/11)} / 4 · ${stock.find(s=>s.id===t.set).name} · Pick ${1+t.step%11} / 11</h3>
        <p>Select one card and confirm before time runs out. Otherwise a random card is selected.</p>
        <button class="primary" disabled>${t.chosen!=null?'Confirmed · Waiting for players':'Confirm pick'}</button>
        <div class="kt-cards">${t.hand.map((id,i)=>`<div>${art(id,true)}<button data-pick="${i}" aria-pressed="${t.chosen===i}" ${t.chosen!=null?'disabled':''}>${esc(CARDS[id].name)}</button></div>`).join('')}</div>`;
      const confirmPick=work.querySelector('button');
      const buttons=work.querySelectorAll('[data-pick]');
      buttons.forEach((b,index)=>b.onclick=()=>{
        buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));
        confirmPick.disabled=false;
        confirmPick.textContent='Confirm · '+b.textContent;
        confirmPick.onclick=()=>action('pickCard',{index,step:t.step});
      });
    }
    if(t.phase==='Build') {
      if(t.ready) work.textContent='Deck locked. Waiting for other players.';
      else builder(work,t,art,esc,list=>action('buildCup',{list}));
    }
  }
  if(joined && t.phase==='Battle') {
    const game=t.rounds.at(-1).find(g=>g.seats.includes(t.seat));
    let note='Eliminated · You can follow the rest of the bracket here.';
    if(t.doubleElimination && !t.game) {
      const losses=t.rounds.flat().filter(g=>g.loser===t.seat).length;
      if(t.rounds.length===1 && t.byes?.includes(t.seat)) note='Opening bye · You advance directly to the next round.';
      else if(!eliminated(t,t.seat)) note=(losses?'One loss':'Undefeated')+' · Waiting for the next round.';
      else if(game && ['Lower final','Grand final','Reset final'].includes(game.stage)) note='Match complete · Waiting for final standings.';
    } else if(game) {
      if(t.game) note=(game.stage?game.stage+' · ':'')+'Your opponent · '+label(game.seats.find(i=>i!==t.seat))+' · Leaving an active match forfeits it.';
      else if(t.rounds.length===4) note='Match complete · Waiting for final standings.';
      else if(game.winner===t.seat) note='You advanced! The next round starts when all matches finish.';
      else if(t.rounds.length===3) note='Your next match is the third-place playoff.';
    }
    box.innerHTML='<p>'+note+'</p>';
  }
  if(t.game) {
    box.innerHTML+='<button class="primary">Play tournament match</button>';
    box.querySelector('button').onclick=()=>play(t.game,started+t.end-t.now);
  }
  // Keep the selected round and keyboard focus through score and check-in updates.
  const key=v=>JSON.stringify([v.id,v.next?.capacity,v.phase,v.step,v.ready,v.chosen,v.roster,v.rounds?.length,v.game,v.spectatingLocked]);
  const tick=async()=>{
    if(!pane.isConnected) return;
    const secs=Math.max(0,Math.ceil((t.end-t.now-Date.now()+started)/1000));
    if(active) find('.cup-clock').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
    try {
      const latest=await status();
      if(!pane.isConnected) return;
      find('.cup-sync').hidden=true;
      log.update(latest.calls);
      const changed=latest.id===t.id && JSON.stringify(latest.rounds)!==JSON.stringify(t.rounds);
      if(changed && liveZoom?.id===latest.id) liveZoom.update(latest);
      if(key(latest)===key(t)) {
        if(changed) refreshBoard?.(latest);
      } else if(!root.parentElement.querySelector('.kt-confirm')) {
        const deck=find('.cup-action select')?.value;
        await send('profile');
        const select=find('.cup-action select');
        if(deck && select && latest.id===t.id) select.value=deck;
        if(!pane.isConnected) return;
      }
    } catch {
      if(!pane.isConnected) return;
      find('.cup-sync').textContent='Tournament updates paused. Showing the last results while reconnecting…';
      find('.cup-sync').hidden=false;
    }
    setTimeout(tick,active?1000:10000);
  };
  tick();
}

function builder(work,t,art,esc,lock) {
  work.innerHTML=`<p>Build from your pool and unlimited basic Energy. The suggested list locks automatically at timeout.</p>
    <div class="kt-controls cup-build"><b></b><button class="primary">Lock deck</button><button>Suggested</button><button>Clear</button></div>
    <div class="kt-cards">${Object.entries(t.pool).sort((a,b)=>b[1]-a[1]).map(([id,n])=>`<div>${art(id,true)}
      <label>${esc(CARDS[id].name)} · ${n===60?'∞':n}<input aria-label="${esc(CARDS[id].name)}" type="number" data-card="${id}" min="0" max="${n}" value="0"></label></div>`).join('')}</div>`;
  const [save,suggest,clear]=work.querySelectorAll('button');
  const inputs=[...work.querySelectorAll('input')];
  function update() {
    const list=Object.fromEntries(inputs.filter(i=>i.valueAsNumber!==0).map(i=>[i.dataset.card,i.valueAsNumber]));
    const error=deckError(list,t.pool,CARDS);
    work.querySelector('b').textContent=Object.values(list).reduce((a,b)=>a+b,0)+' / 60 · '+(error||'Ready');
    save.disabled=!!error;
    save.onclick=()=>lock(list);
  }
  function fill(list) {
    for(const input of inputs) input.value=list[input.dataset.card]||0;
    update();
  }
  suggest.onclick=()=>fill(t.suggested);
  clear.onclick=()=>fill({});
  work.oninput=update;
  fill(t.suggested);
}
