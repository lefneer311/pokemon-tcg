import {CARDS,CARD_BACK} from './cards.js';
import {face} from './classic.js';
import {headshot} from './avatar.js';
import {rivalHeadshot} from './rival-avatar.js';
import {cue,matchAudio} from './audio.js';

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function card(m,active=false) {
  if(!m) return '<span>Empty</span>';
  const art=CARDS[m.id]?.img;
  return `<div class="watch-card ${active?'lead':''}">
    <img data-id="${esc(m.id)}" src="${esc(art || CARD_BACK)}" alt="">
    <span>${esc(m.name)}${m.hp==null?'':`<small>${m.hp}/${m.max} HP · ${m.energy} Energy</small>
    ${m.status.length?'<small>'+m.status.map(esc).join(' · ')+'</small>':''}`}</span></div>`;
}
const back = `<img src="${CARD_BACK}" alt="">`;
function side(p,s,turn,top) {
  const remaining=s.prizes ?? Math.max(0,6-s.taken);
  const discard=CARDS[s.discardTop];
  const slots=Array.from({length:Math.max(5,s.bench.length)},(_,i)=>s.bench[i]
    ? card(s.bench[i]) : '<div class="watch-empty">Bench</div>');
  return `<section class="${top?'watch-top':''} ${turn?'watch-turn':''}">
    <header>${p.bot?rivalHeadshot(p.label):headshot(p.avatar)}
      <strong>${esc(p.label)}</strong>${turn?'<b>Playing</b>':''}
      <div class="watch-hand">${back.repeat(Math.min(12,s.hand))}</div>Hand ${s.hand}
    </header>
    <div class="watch-field">
      <div class="prizes"><span class="cap">Prizes ${remaining}</span>${back.repeat(remaining)}</div>
      ${card(s.active,true)}
      <div class="watch-bench">${slots.join('')}</div>
      <div class="watch-stacks">
        ${s.deck?back:'<i></i>'}Deck ${s.deck}
        ${discard?`<img data-id="${esc(s.discardTop)}" src="${esc(discard.img)}" alt="${esc(discard.name)}">`:'<i></i>'}
        Discard ${s.discard??'–'}
      </div>
    </div></section>`;
}

// A read-only dialog. It never joins the match, acquires a seat or sends a move.
export function spectate(request,id,replay=false) {
  const dialog=document.createElement('dialog');
  dialog.className='watch-match';
  dialog.setAttribute('aria-label',replay?'Tournament replay':'Spectating');
  dialog.innerHTML=`<header><strong></strong><button>Back</button></header>
    <p role="status">Connecting…</p><main></main><footer></footer>
    <div class="watch-controls" hidden><button>Pause</button>
    <input aria-label="Replay position" type="range" min="0" value="0"><span></span></div>`;
  const find=q=>dialog.querySelector(q);
  const status=find('p'), controls=find('.watch-controls'), slider=find('input');
  let timer, previous, playing=true;
  dialog.addEventListener('error',event=>{
    const img=event.target;
    const card=CARDS[img.dataset?.id];
    if(card && !img.src.startsWith('data:')) img.src=face(card);
  },true);
  document.body.append(dialog);
  dialog.showModal();
  matchAudio(true);
  const close=()=>dialog.close();
  find('header button').onclick=close;
  window.addEventListener('enter-match',close);
  dialog.onclose=()=>{
    clearTimeout(timer);
    window.removeEventListener('enter-match',close);
    if(!replay) request('unwatch',{id}).catch(()=>{});
    if(document.querySelector('#table').hidden) matchAudio(false);
    dialog.remove();
  };
  function draw(data,board,log,result) {
    const {players,stage}=data;
    find('header strong').textContent=stage+(replay?' · Replay':' · '+data.delay+'s delay · '+data.viewers+' watching');
    const outcome={win:players[0].label+' won',loss:players[1].label+' won',draw:'Draw',
      left:'Forfeit',timeout:'Time expired',error:'Match interrupted'};
    status.textContent=result ? (outcome[result]||'Match ended') :
      board ? 'Turn '+board.turn : 'Waiting for the delayed opening board…';
    if(!board || JSON.stringify(board)===JSON.stringify(previous)) return;
    const hit=previous && board.sides.some((s,i)=>s.active?.hp<previous.sides[i].active?.hp);
    if(previous) cue(hit?'hit':'card');
    previous=board;
    find('main').innerHTML=side(players[1],board.sides[1],board.current===1,true)
      + '<div class="watch-divider">' + esc(board.stadium || 'Battlefield') + '</div>'
      + side(players[0],board.sides[0],board.current===0,false);
    find('footer').textContent=log.slice(-4).map(a=>players[a.p].label+' used '+a.atk).join('  •  ') || 'Battle log · Waiting for the first attack';
  }
  function playback(data) {
    const {boards}=data;
    controls.hidden=false;
    slider.max=boards.length-1;
    const button=find('.watch-controls button');
    function render() {
      clearTimeout(timer);
      const i=slider.valueAsNumber, last=i===boards.length-1;
      draw(data,boards[i],boards.slice(0,i+1).flatMap(b=>b.attacks),last?data.result:null);
      find('.watch-controls span').textContent=(i+1)+' / '+boards.length;
      if(last) playing=false;
      button.textContent=last?'Restart':playing?'Pause':'Play';
      if(playing) timer=setTimeout(()=>{ slider.stepUp(); render(); },1400);
    }
    button.onclick=()=>{
      if(slider.value===slider.max) slider.value=0;
      playing=!playing;
      render();
    };
    slider.oninput=()=>{playing=false;render();};
    render();
  }
  async function poll() {
    try {
      const data=await request(replay?'replay':'watch',{id});
      if(!dialog.open) return;
      if(replay) return playback(data);
      draw(data,data.board,data.log,data.result);
      if(data.result) return;
    } catch(error) {
      if(!dialog.open) return;
      status.textContent=error.message;
      if(replay || !(error instanceof TypeError)) return;
    }
    timer=setTimeout(poll,1500);
  }
  poll();
}
