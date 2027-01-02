import {stadiumAlert,dismissCall} from './stadium.js';
// A manual popover stays above the playmat without stopping timed turns.
// Attach it inside the active modal so its button remains interactive.
export function watchNotices(activity) {
  // One opaque ID per page, including on LAN origins without randomUUID.
  const tab=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  let lastInput=Date.now();
  const touch=()=>{ lastInput=Date.now(); };
  for (const event of ['pointerdown','keydown','wheel']) window.addEventListener(event,touch,{passive:true});
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) touch(); });
  const box=document.createElement('aside');
  box.id='academy-notice';
  box.setAttribute('aria-label','Administrator notice');
  if(box.showPopover) box.popover='manual';
  box.innerHTML='<strong>Administrator notice</strong><p role="status"></p><button type="button">Acknowledge</button>';
  const button=box.querySelector('button');
  let shown, cursor, timer, pending=false, dirty=false;
  function position() {
    const modals=[...document.querySelectorAll('dialog:modal')];
    const parent=modals.findLast(d=>d.contains(document.activeElement)) || modals.at(-1) || document.body;
    if(box.parentNode!==parent) parent.append(box);
    if(box.showPopover && !box.matches(':popover-open')) box.showPopover();
  }
  const observer=new MutationObserver(position);
  function clear() {
    observer.disconnect();
    box.remove();
    shown=undefined;
  }
  async function poll(ack) {
    clearTimeout(timer);
    if(pending) { dirty=true; return; }
    pending=true;
    button.disabled=true;
    try {
      const response=await fetch('/api/story',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({op:'notices',stadium:true,after:cursor,ack,
          presence:{tab,mode:activity(),hidden:document.hidden,idle:Date.now()-lastInput>=120000}}),signal:AbortSignal.timeout(8000)});
      if(!response.ok) throw Error('Notice service unavailable');
      const {account,notice,stadium,cursor:latest}=await response.json();
      if(dirty) return;
      if (notice) dismissCall();
      else stadiumAlert(stadium,activity());
      if(account) cursor=undefined;
      else if(!notice) cursor=latest;
      if(!notice) clear();
      else if(shown?.id!==notice.id || shown.account!==account) {
        shown={...notice,account};
        box.querySelector('p').textContent=notice.body;
        position();
        observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
      }
      button.textContent='Acknowledge';
    } catch {
      if(ack) button.textContent='Retry acknowledgment';
    } finally {
      pending=false;
      button.disabled=false;
      timer=setTimeout(()=>poll(),dirty?0:5000);
      dirty=false;
    }
  }
  button.onclick=()=>{
    if(!shown) return;
    if(shown.account) return poll(shown.id);
    cursor=shown.id;
    clear();
    poll();
  };
  window.addEventListener('trainer-session',()=>{ dismissCall(); clear(); cursor=undefined; poll(); });
  window.addEventListener('pageshow',e=>{if(e.persisted) poll();});
  poll();
}
