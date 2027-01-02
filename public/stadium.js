// The desk and the notice poll share a device preference. Keep tournament
// messages independent from administrator acknowledgements.
function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key,value) {
  try { localStorage.setItem(key,value); } catch { /* private browsing */ }
}
let enabled=read('cup-alerts')!=='off';
let current, timer, last;
export function dismissCall() {
  clearTimeout(timer);
  current?.remove();
  current=null;
}
export function stadiumAlert(call, mode) {
  if (!enabled || !call || document.hidden || call.id===last || read('cup-seen')===String(call.id)) return;
  last=call.id;
  write('cup-seen',last);
  dismissCall();
  const box=current=document.createElement('div');
  box.className='stadium-alert';
  box.setAttribute('aria-label','Tournament announcement');
  if (box.showPopover) box.popover='manual';
  box.innerHTML='<img alt="" src="art/announcer.webp"><div role="status"><small>LIVE · MIRA AT THE LEAGUE DESK</small><strong></strong><p></p></div><button type="button" aria-label="Dismiss announcement">×</button>';
  box.querySelector('strong').textContent=call.title;
  box.querySelector('p').textContent=call.body;
  box.querySelector('button').onclick=dismissCall;
  const modal=[...document.querySelectorAll('dialog:modal')].at(-1);
  const compact=mode!=='menu' || !!document.querySelector('dialog.versus[open]');
  box.classList.toggle('compact',compact);
  if (compact && call.kind==='open') box.querySelector('strong').textContent=call.title+' · Registration open';
  if (!compact && (!modal || modal.matches('.kanto'))) {
    const open=document.createElement('button');
    open.type='button';
    open.textContent='Tournaments ›';
    open.onclick=()=>{
      dismissCall();
      if (modal) modal.querySelector('[data-page="10"]')?.click();
      else {
        const start=document.querySelector('#story-start');
        start.dataset.cup='yes';
        start.click();
      }
    };
    if (!modal || modal.querySelector('[data-page="10"]')) box.querySelector('div').append(open);
  }
  (modal||document.body).append(box);
  box.showPopover?.();
  timer=setTimeout(dismissCall,compact?5500:15000);
  if (!compact && document.querySelector('#opt-effects')?.checked) {
    const sound=new Audio('audio/coin.mp3');
    sound.volume=.16;
    sound.play().catch(()=>{});
  }
}

export function callLog(rows, live=false) {
  const desk=document.createElement('details');
  desk.className='kt-stock stadium-log';
  desk.innerHTML='<summary></summary><ol></ol>';
  const summary=desk.querySelector('summary');
  const list=desk.querySelector('ol');
  if (live) {
    const label=document.createElement('label');
    label.innerHTML='<input type="checkbox"> Tournament alerts on this device';
    const toggle=label.firstElementChild;
    toggle.checked=enabled;
    toggle.onchange=()=>{
      enabled=toggle.checked;
      write('cup-alerts',enabled?'on':'off');
      if (!enabled) dismissCall();
    };
    list.before(label);
  }
  let seen;
  function update(lines=[]) {
    if (seen===lines[0]?.id && summary.textContent) return;
    seen=lines[0]?.id;
    summary.textContent=live?'League desk · '+(lines[0]?.title||'Tournament alerts'):'Announcement archive';
    list.replaceChildren(...lines.map(row=>{
      const li=document.createElement('li');
      const title=document.createElement('strong');
      title.textContent=new Date(row.posted).toLocaleTimeString()+' · '+row.title;
      li.append(title,document.createElement('br'),row.body);
      return li;
    }));
  }
  update(rows);
  return {desk,update};
}
