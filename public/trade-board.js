import { CARDS } from './cards.js';
import { available } from './exchanges.js';
import { tokens } from './league.js';
import { canReceiveTrade } from './promos.js';

const payments = { coins:'Coins', ...Object.fromEntries(Object.entries(tokens).map(([k,v])=>[k,v+' tokens'])), card:'Specific card' };
const date = stamp => new Date(stamp).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});

export function tradeViews({art,esc,numberLabel,numbers}) {
  const title=id=>esc(CARDS[id].name)+' · '+numberLabel(id);
  const bundle=cards=>`<div class="swap-bundle">${Object.entries(cards).map(([id,n])=>
    `<span>${art(id,true)}<b>${n} × ${title(id)}</b></span>`).join('')}</div>`;
  const payment=want=>want.kind==='card' ? bundle({[want.id]:want.count}) :
    `<p><b>${want.count.toLocaleString()} ${want.kind==='coins'?'coins':'× '+tokens[want.kind]+' token'+(want.count===1?'':'s')}</b></p>`;

  function notice(dialog,receipt,read) {
    const modal=document.createElement('dialog');
    modal.className='kt-confirm swap-receipt';
    modal.setAttribute('aria-label','Trade completed');
    modal.innerHTML=`<h2>Trade completed</h2><p>${date(receipt.stamp)}</p>
      <h3>You received</h3>${payment(receipt.want)}
      <h3>You gave</h3>${bundle(receipt.cards)}
      <form method="dialog"><button class="primary">Done</button></form>`;
    modal.onclose=()=>modal.remove();
    dialog.append(modal);
    modal.showModal();
    read(receipt.id);
  }

  function board(section,p,refresh,confirm) {
    const {offers,demand}=p.board;
    const free=available(p);
    const wishlist=new Set(p.wishlist);
    const wished=numbers.filter(id=>wishlist.has(id)).sort((a,b)=>CARDS[a].name.localeCompare(CARDS[b].name));
    const owned=offers.filter(o=>o.mine);
    const other=offers.filter(o=>!o.mine);
    const find=s=>section.querySelector(s);
    const highlight=id=>demand[id] ? `<strong class="swap-interest">♥ ${demand[id]} wishlist${demand[id]===1?'':'s'}</strong>` : '';
    const top=Object.keys(demand).sort((a,b)=>demand[b]-demand[a]).slice(0,8);
    const list=items=>items.map(({id,mine,expires,cards,want})=>{
      const eligible=Object.keys(cards).every(key=>canReceiveTrade(p,key));
      const balance=want.kind==='card' ? free[want.id] : want.kind==='coins' ? p.coins : p.tickets[want.kind];
      const reason=!eligible?'Complete the promo challenge first':!(balance>=want.count)?'Insufficient '+(want.kind==='card'?'spares':payments[want.kind].toLowerCase()):'';
      return `<article class="kt-stock swap-listing"><div><b>${mine?'You offer':'You receive'}</b>${want.deck?'<h3>Custom deck · '+esc(want.deck.name)+'</h3>':''}${bundle(cards)}</div>
        <div><b>${mine?'You request':'You give'}</b>${payment(want)}</div>
        <div><small>Expires ${date(expires)}</small>
        <button data-listing="${id}" ${!mine&&reason?'disabled':''}>${mine?'Cancel listing':reason||'Review trade'}</button></div></article>`;
    }).join('') || '<p>No active listings.</p>';

    section.innerHTML=`<div class="kt-controls"><h2>Player trades</h2><button id="swap-refresh">Refresh</button></div>
      <p>Trade with any player on this server, even when they’re offline. Your offered cards are held for 14 days. Cancel anytime before a trade completes to get them back.</p>
      <details class="kt-stock swap-create"><summary>＋ Create trade request</summary>
        <h3>Most wishlisted by other players</h3>
        <div class="kt-controls">${top.map(id=>`<button data-wanted="${id}">${title(id)} · ♥ ${demand[id]}</button>`).join('')||'No wishlists yet.'}</div>
        <form>
          <h3>1 · What do you want?</h3>
          <div class="kt-controls">
            <select aria-label="Request type" name="kind">${Object.entries(payments).map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select>
            <label>Quantity <input type="number" name="count" min="1" max="999999999" value="1" required></label>
          </div>
          <div class="kt-controls">
            <label>♥ My wishlist · ${wished.length}
              <select name="wish" aria-label="Choose from my wishlist" ${wished.length?'':'disabled'}>
                <option value="">${wished.length?'Choose a wishlisted card':'Add cards in Collection → Cards'}</option>
                ${wished.map(id=>`<option value="${id}" ${canReceiveTrade(p,id)?'':'disabled'}>${title(id)}${canReceiveTrade(p,id)?'':' · Complete promo challenge first'}</option>`).join('')}
              </select>
            </label>
          </div>
          <div id="swap-print" hidden><input type="search" placeholder="Search card or set" aria-label="Search requested cards">
            <select name="printing" aria-label="Requested printing"></select><div></div></div>
          <h3>2 · Offer cards or an entire custom deck</h3>
          <select name="whole" aria-label="Deck to trade"><option value="">Individual cards</option>
            ${p.custom.map(d=>`<option value="${d.id}">${esc(d.name)} · 60 cards</option>`).join('')}</select>
          <div id="whole-preview"></div><div id="individual">
          <p>Choose up to four spare copies of each printing. Favorites, saved decks and the reserve set in Collection → Cards are protected. Promo recipients must have completed the challenge.</p>
          <div class="kt-controls"><input type="search" name="search" placeholder="Search your cards" aria-label="Search offered cards">
            <select aria-label="Offer filter" name="filter"><option value="all">All spares</option><option value="wanted">Wishlisted by others</option><option value="tagged">Tagged for trade</option><option value="chosen">Selected</option></select>
          </div>
          </div><div class="kt-controls"><button class="primary" type="submit">Review listing</button><b id="swap-total"></b></div>
          <div class="kt-cards swap-picker"></div>
        </form>
      </details>
      <h3>My listings · ${owned.length}</h3>${list(owned)}
      <h3>Available trades · ${other.length}</h3>${list(other)}`;
    find('#swap-refresh').onclick=()=>refresh();
    for (const button of section.querySelectorAll('[data-listing]')) button.onclick=()=>{
      const {id,mine,cards,want}=offers.find(o=>o.id===button.dataset.listing);
      confirm(mine?'Cancel listing?':'Complete trade?',mine?
        `<p>Return these cards to your collection?</p>${bundle(cards)}`:
        `<h3>You give</h3>${payment(want)}<h3>You receive</h3>${bundle(cards)}`,
        mine?'Return cards':'Complete trade',()=>refresh(mine?'cancelOffer':'acceptOffer',{id}));
    };

    const form=find('.swap-create form'), {kind,count,printing,search,filter,wish}=form.elements;
    const cards={};
    const total=find('#swap-total');
    const options=numbers.filter(id=>canReceiveTrade(p,id)).sort((a,b)=>CARDS[a].name.localeCompare(CARDS[b].name));
    const spares=options.filter(id=>free[id]>0).sort((a,b)=>(demand[b]||0)-(demand[a]||0));
    const matches=(id,query)=>(CARDS[id].name+' '+numberLabel(id)).toLowerCase().includes(query.trim().toLowerCase());
    function showRequest() {
      wish.value=wishlist.has(printing.value)?printing.value:'';
      find('#swap-print div').innerHTML=printing.value?bundle({[printing.value]:Number(count.value)}):'No matching cards.';
    }
    function filterRequest() {
      const query=find('#swap-print input').value;
      printing.innerHTML=options.filter(id=>matches(id,query)).map(id=>`<option value="${id}">${wishlist.has(id)?'♥ ':''}${title(id)}</option>`).join('');
      showRequest();
    }
    kind.onchange=()=>{
      const card=kind.value==='card';
      find('#swap-print').hidden=!card;
      printing.required=card;
      count.max=card?4:999999999;
      if (card) { count.value=Math.min(4,Number(count.value)||1); filterRequest(); }
      else wish.value='';
    };
    wish.onchange=()=>{
      const id=wish.value;
      if (!id) return;
      find('#swap-print input').value='';
      kind.value='card';
      kind.onchange();
      printing.value=id;
      showRequest();
    };
    printing.onchange=showRequest;
    count.oninput=()=>{if(kind.value==='card') showRequest();};
    find('#swap-print input').oninput=filterRequest;
    const whole=form.elements.whole;
    whole.onchange=draw;
    function draw() {
      const deck=p.custom.find(d=>d.id===whole.value);
      find('#individual').hidden=!!deck;
      find('.swap-picker').style.display=deck?'none':'';
      find('#whole-preview').innerHTML=deck?'<p>Transfers the saved deck and all 60 cards, including reserved copies. Favorites and other decks remain protected.</p>'+bundle(deck.list):'';
      if(deck) {
        total.textContent='60 cards';
        find('[type=submit]').disabled=false;
        return;
      }
      const size=Object.keys(cards).length;
      total.textContent=size+' / 10 selected';
      find('[type=submit]').disabled=!size;
      find('.swap-picker').innerHTML=spares.filter(id=>matches(id,search.value) &&
        ({all:true,wanted:demand[id],tagged:p.trading.includes(id),chosen:cards[id]})[filter.value]).map(id=>
        `<div class="${demand[id]?'swap-hot':''}">${art(id,true)}<b>${title(id)}</b>${highlight(id)}
        <small>${free[id]} spare</small><label>Offer <select data-give="${id}" ${size===10&&!cards[id]?'disabled':''}>
        ${Array.from({length:Math.min(4,free[id])+1},(_,n)=>`<option ${n===cards[id]?'selected':''}>${n}</option>`).join('')}</select></label></div>`).join('') ||
        '<p>No matching spares. Check your reserve in Collection → Cards.</p>';
    }
    find('.swap-picker').onchange=e=>{
      const id=e.target.dataset.give;
      if (Number(e.target.value)) cards[id]=Number(e.target.value);
      else delete cards[id];
      draw();
    };
    search.oninput=filter.onchange=draw;
    for (const b of section.querySelectorAll('[data-wanted]')) b.onclick=()=>{
      search.value=numberLabel(b.dataset.wanted);
      filter.value='all';
      draw();
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const want={kind:kind.value,count:Number(count.value)};
      if (want.kind==='card') want.id=printing.value;
      const deck=p.custom.find(d=>d.id===whole.value);
      confirm(deck?'Trade entire deck including reserved copies?':'Post for 14 days?',`<h3>You request</h3>${payment(want)}<h3>Cards held until traded or returned</h3>${bundle(deck?.list||cards)}`,
        'Post listing',()=>refresh('postOffer',{cards,want,deckId:deck?.id}));
    };
    draw();
  }
  return {board,notice};
}
