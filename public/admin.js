import {loadPortraits,poster,roundButtons,stageNames,svgUrl,zoomPoster} from './cup-art.js';
import {capacities} from './cup-format.js';
const $ = id => document.getElementById(id);
import {fields,defaults} from './rematches.js';
function showRules(rules) {
  $('rule-fields').replaceChildren(...Object.entries(fields).map(([key,[title,,min,max]])=>{
    const label=document.createElement('label'), input=document.createElement('input');
    Object.assign(input,{type:'number',name:key,min,max,required:true,value:rules[key]});
    label.append(title,input);
    return label;
  }));
}
$('rule-defaults').onclick=()=>showRules(defaults);
$('rematch-rules').onsubmit=e=>{
  e.preventDefault();
  const rules=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,Number(v)]));
  request('rematchRules',{rules});
};
const spectatorForm=$('spectator-settings');
spectatorForm.onsubmit=e=>{
  e.preventDefault();
  const {enabled,delay,limit}=spectatorForm.elements;
  request('spectators',{settings:{enabled:enabled.checked,delay:delay.valueAsNumber,limit:limit.valueAsNumber}});
};
const balances = [...document.querySelectorAll('#tickets input')];
const setup = $('setup');
const editor = $('editor'), login = $('login');
let players = [], selected, timer;
function message(text, error=false) {
  $('status').textContent = text;
  $('status').classList.toggle('error',error);
}
let activityVersion=0, activityTimer;
function stopActivity() {
  ++activityVersion;
  clearTimeout(activityTimer);
  $('activity').hidden=true;
  $('activity-list').replaceChildren();
  $('activity-updated').textContent='';
  $('activity-summary').textContent='Checking activity…';
}
async function refreshActivity(version) {
  try {
    const res=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-TCG-Admin':'1'},
      body:JSON.stringify({op:'activity'}),signal:AbortSignal.timeout(8000)});
    const data=await res.json();
    if(version!==activityVersion) return;
    if(res.status===401) { signOut(); message('Session expired. Sign in again.',true); return; }
    if(!res.ok || !Array.isArray(data.players)) throw Error();
    const labels={menu:'In menu',match:'In match',multiplayer:'In multiplayer match'};
    const busy=data.players.filter(player=>player.mode!=='menu').length;
    $('activity-list').replaceChildren(...data.players.map(player=>{
      const row=document.createElement('div');
      row.className=player.mode;
      for(const value of [player.name,labels[player.mode],player.seconds>=15?'Last seen':player.attention,player.seconds+'s ago']) {
        const cell=document.createElement('span');
        cell.textContent=value;
        row.append(cell);
      }
      return row;
    }));
    $('activity-updated').textContent='Checked '+new Date().toLocaleTimeString();
    $('activity-summary').classList.toggle('error',busy>0);
    $('activity-summary').textContent=busy
      ? 'Hold updates · '+busy+' of '+data.players.length+' in matches'
      : data.players.length ? data.players.length+' in menu · No matches reported' : 'No recent players reported';
  } catch {
    if(version!==activityVersion) return;
    $('activity-summary').classList.add('error');
    $('activity-summary').textContent='Activity unavailable · Match status unknown. Retrying…';
    $('activity-list').replaceChildren();
  }
  if(version===activityVersion) activityTimer=setTimeout(()=>refreshActivity(version),5000);
}
function signOut() {
  stopActivity();
  viewAdmin(false);
  $('admin-views').hidden=true;
  setup.reset();
  setup.hidden = true;
  clearTimeout(timer); timer = null;
  players = [];
  selected = null;
  $('players').replaceChildren();
  $('title').textContent = $('progress').textContent = $('search').value = '';
  $('count').textContent = 'Players';
  $('entries').replaceChildren();
  $('older').hidden = true;
  $('announcement').reset();
  $('recipient').replaceChildren();
  editor.reset();
  login.reset();
  editor.hidden = $('panel').hidden = $('logout').hidden = true;
  login.hidden = false;
}
function choose(player) {
  selected = player;
  $('entries').replaceChildren();
  $('older').hidden = true;
  editor.reset();
  editor.hidden = !player;
  if (player) {
    $('title').textContent = player.name;
    $('progress').textContent = player.progress + ' Kanto battles cleared';
    editor.elements.username.value = player.name;
    editor.elements.coins.value = player.coins;
    for (const input of balances) input.value = player.tickets[input.name] ?? 0;
    editor.elements.suspended.checked = player.suspended;
  }
  drawList();
}
function drawList() {
  const list = $('players');
  list.replaceChildren();
  for (const player of players.filter(p=>p.name.includes($('search').value.toLowerCase()))) {
    const button = document.createElement('button');
    button.textContent = player.name + (player.suspended ? ' · Suspended' : '');
    button.setAttribute('aria-pressed',String(player === selected));
    button.onclick = () => { message(''); choose(player); };
    list.append(button);
  }
  if (!list.childElementCount) list.textContent = 'No matching accounts.';
}
async function request(op, fields={}) {
  if (document.body.inert) return;
  document.body.inert = true;
  message('');
  try {
    const res = await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-TCG-Admin':'1'},
      body:JSON.stringify({op,...fields})});
    const data = await res.json();
    if (data.setup) {
      signOut();
      login.hidden = true;
      setup.hidden = false;
      return;
    }
    if (data.created || res.status === 409) {
      signOut();
      login.elements.username.value = 'admin';
      message(data.created ? 'Password saved. Sign in as admin.' : data.error, !data.created);
      return;
    }
    if (res.status === 401 || res.status === 503 || op === 'logout') {
      signOut();
      if (op !== 'logout' && !(res.status === 401 && op === 'list' && !timer)) message(data.error,true);
      return;
    }
    if (!res.ok) return message(data.error,true);
    if (op === 'announce') {
      $('announcement').reset();
      message(fields.recipient==='*' ? 'Notice sent to '+data.sent+' accounts and active arcade guests.' : 'Notice sent to '+fields.recipient+'.');
      return;
    }
    if(typeof data.deskEnabled==='boolean') $('cup-alerts').checked=data.deskEnabled;
    if(op==='cupDesk') return message('Tournament alerts '+(data.deskEnabled?'enabled.':'disabled.'));
    if(op==='cupCapacity') {
      message('Friday tournaments saved for '+data.capacity+' players.');
      return;
    }
    if(data.cupCapacity && ['login','list'].includes(op)) {
      $('friday-size').value=$('cup-size').value=data.cupCapacity;
    }
    if(op==='spectators') return message('Spectator settings saved.');
    if(data.spectators && ['login','list'].includes(op)) {
      const {enabled,delay,limit}=spectatorForm.elements;
      enabled.checked=data.spectators.enabled;
      delay.value=data.spectators.delay;
      limit.value=data.spectators.limit;
    }
    if (op==='bugReports') {
      const list=$('report-list');
      if (!fields.before) list.replaceChildren();
      for (const report of data.reports) {
        const heading=document.createElement('strong'), body=document.createElement('p');
        heading.textContent=(report.name || 'Arcade guest')+' · '+new Date(report.stamp).toLocaleString();
        body.textContent=report.body;
        list.append(heading,body);
      }
      if (!list.childElementCount) list.textContent='No reports yet.';
      $('older-reports').hidden=!data.more;
      $('older-reports').onclick=()=>request('bugReports',{before:data.reports.at(-1).id});
      return;
    }
    if (op === 'history') {
      const entries = $('entries');
      if (!fields.offset) entries.replaceChildren();
      for (const row of data.history) {
        const entry = document.createElement('details');
        const title = document.createElement('summary');
        title.textContent = new Date(row.stamp).toLocaleString()+' · '+row.event+' · '+(row.delta>0?'+':'')+row.delta+' coins';
        const body = document.createElement('p');
        body.textContent = 'Balance '+row.balance+' · '+(row.cards || 'No cards changed');
        entry.append(title,body);
        entries.append(entry);
      }
      if (!entries.childElementCount) entries.textContent = 'No transactions recorded.';
      $('older').hidden = !data.more;
      return;
    }
    login.reset();
    login.hidden = true;
    $('admin-views').hidden = $('logout').hidden = false;
    $('panel').hidden = !$('tournament-admin').hidden;
    if (op==='rematchRules' || op==='login' || op==='list') showRules(data.rematchRules);
    if (op==='rematchRules') {
      message('Saved gym cooldowns and daily bonuses.');
      return;
    }
    if ($('activity').hidden) {
      $('activity').hidden=false;
      refreshActivity(activityVersion);
    }
    players = data.users;
    const target=$('recipient').value;
    $('recipient').replaceChildren(new Option('Choose recipient',''),new Option('All players','*'),
      ...players.map(p=>new Option(p.name,p.name)));
    $('recipient').value=target;
    if(op==='startCup') viewAdmin(true);
    $('count').textContent = 'Players · ' + players.length;
    if (op === 'update') {
      $('search').value = '';
      message('Saved changes for ' + fields.username + '.');
    }
    choose(players.find(p=>p.name===(fields.username || selected?.name)) || players[0]);
    clearTimeout(timer);
    timer = setTimeout(() => { signOut(); message('Session expired. Sign in again.'); },data.remaining);
  } catch {
    signOut();
    message('Unable to reach the account service. Refresh and try again.',true);
  } finally { document.body.inert = false; }
}
setup.onsubmit = e => {
  e.preventDefault();
  const fields = Object.fromEntries(new FormData(setup));
  if (fields.password !== fields.confirmation) return message('Passwords do not match.',true);
  request('setup',fields);
};
login.onsubmit = e => {
  e.preventDefault();
  request('login',Object.fromEntries(new FormData(login)));
};
editor.onsubmit = e => {
  e.preventDefault();
  const fields = editor.elements;
  if (!confirm('Save changes to ' + selected.name + '?')) return;
  const tickets=Object.fromEntries(balances.map(input=>[input.name,input.valueAsNumber]));
  request('update',{tickets, name:selected.name, original:selected, username:fields.username.value,
    password:fields.password.value, coins:fields.coins.valueAsNumber, suspended:fields.suspended.checked});
};
$('history').onclick = () => request('history',{name:selected.name,offset:0});
$('older').onclick = () => request('history',{name:selected.name,offset:$('entries').childElementCount});
$('logout').onclick = () => request('logout');
$('reload').onclick = () => request('list');
$('search').oninput = drawList;
window.addEventListener('pageshow',e=>{if (e.persisted) { signOut(); request('list'); }});
for(const id of ['friday-size','cup-size']) {
  for(const n of capacities) $(id).add(new Option(String(n),String(n)));
}
$('save-alerts').onclick=()=>request('cupDesk',{enabled:$('cup-alerts').checked});
$('save-size').onclick=()=>request('cupCapacity',{capacity:Number($('friday-size').value)});
$('start-cup').onclick=()=>{
  const mode=$('format').value;
  const capacity=Number($('cup-size').value);
  const minutes=Number($('cup-minutes').value);
  if(confirm('Open '+mode+' registration for '+capacity+' players for '+minutes+' minutes?')) request('startCup',{mode,capacity,minutes});
};

$('announcement').onsubmit=e=>{
  e.preventDefault();
  const recipient=$('recipient').value;
  const body=$('notice-body').value.trim();
  if(!body) return message('Enter a message.',true);
  if(recipient==='*' && !confirm('Send this notice to all players, including arcade guests?')) return;
  request('announce',{recipient,message:body});
};

let monitorTimer,clockTimer,monitorVersion=0;
function stopMonitor() {
  monitorVersion++;
  clearTimeout(monitorTimer);
  clearInterval(clockTimer);
  $('cup-live').replaceChildren();
  document.querySelector('.cup-zoom')?.close();
}
function viewAdmin(cups, reports=false) {
  $('panel').hidden=cups || reports;
  $('report-admin').hidden=!reports;
  $('reports').setAttribute('aria-pressed',reports);
  if (!reports) $('report-list').replaceChildren();
  $('tournament-admin').hidden=!cups;
  $('accounts').setAttribute('aria-pressed',!cups && !reports);
  $('tournaments').setAttribute('aria-pressed',cups);
  document.querySelector('h1').textContent=reports?'Bug reports':cups?'Tournament administration':'Account administration';
  stopMonitor();
  if(cups) watchTournament(monitorVersion);
}
$('reports').onclick=()=>{
  viewAdmin(false,true);
  $('older-reports').hidden=true;
  request('bugReports');
};
$('reload-reports').onclick=()=>request('bugReports');
$('accounts').onclick=()=>viewAdmin(false);
$('tournaments').onclick=()=>viewAdmin(true);

async function watchTournament(version) {
  try {
    const res=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json','X-TCG-Admin':'1'},
      body:JSON.stringify({op:'cupMonitor'}),signal:AbortSignal.timeout(8000)});
    const t=await res.json();
    if(version!==monitorVersion) return;
    if(res.status===401) { signOut(); message('Session expired.',true); return; }
    if(!res.ok) throw Error();
    const live=$('cup-live');
    const active=t.id && !['Finished','Cancelled'].includes(t.phase);
    $('start-cup').disabled=!!active;
    $('cup-status').textContent='Next scheduled · '+t.next.mode+' · '+t.next.capacity+' players · '+new Date(t.next.start).toLocaleString();
    clearInterval(clockTimer);
    if(!t.id) live.textContent='No tournament in progress.';
    else {
      const games=t.rounds.at(-1)||[];
      const phase=t.phase==='Battle'?stageNames(t)[t.rounds.length-1]:t.phase;
      const progress=t.phase==='Draft'?`Pack ${1+Math.floor(t.step/11)} of 4 · Pick ${1+t.step%11} of 11 · ${t.confirmed}/${t.humans} confirmed`:
        t.phase==='Build'?`${t.confirmed}/${t.humans} decks locked`:
        games.length?`${games.filter(g=>g.winner!=null).length}/${games.length} matches decided`:
        t.phase==='Study'?'Reviewing starter decks':`${t.roster.length}/${t.capacity} entrants`;
      live.innerHTML=`<div class="cup-summary"><div><h2>${t.mode} · ${phase}</h2>${progress}</div>
        <div>${t.humans} human · ${t.roster.length-t.humans} CPU<br>Prizes · ${t.prizes.join(' / ')}</div><strong id="remaining"></strong></div>
        ${games.length?'<button id="view-bracket" aria-label="Enlarge tournament bracket"></button>':''}
        <h2>${t.podium?'Final placements':'Live standings'}</h2>
        <p>Active players are ordered by wins, then prizes taken. Places are awarded by elimination round.</p>
        <table><thead><tr><th>Place</th><th>Trainer</th><th>Wins</th><th>Losses</th><th>Prizes</th><th>Status</th></tr></thead><tbody></tbody></table>`;
      if(games.length) {
        const img=new Image();
        loadPortraits().then(()=>{ if(img.isConnected) img.src=svgUrl(poster(t)); });
        img.alt='Live bracket · Click to zoom';
        $('view-bracket').append(img);
        $('view-bracket').after(roundButtons(t));
        $('view-bracket').onclick=()=>zoomPoster(poster(t,2));
      }
      for(const row of t.standings) {
        const game=games.find(g=>g.seats.includes(row.seat));
        const state=row.place?row.place===1?'Champion':'Placed':!game?(t.rounds.length===1 && t.byes?.includes(row.seat)?'Bye':t.doubleElimination && games.length?'Waiting':phase):
          game.winner!=null?game.winner===row.seat?'Advanced':t.doubleElimination?'One loss':'Bronze playoff':
          game.joined.length===2?'Playing':game.joined.includes(row.seat)?'Ready':'Awaiting player';
        const tr=live.querySelector('tbody').insertRow();
        for(const value of [row.place||'—',row.label+(row.bot?' · CPU':''),row.wins,row.losses,row.prizes,state]) tr.insertCell().textContent=value;
      }
      if(active) {
        const deadline=Date.now()+t.end-t.now;
        const update=()=>{
          const secs=Math.max(0,Math.ceil((deadline-Date.now())/1000));
          $('remaining').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
        };
        update();
        clockTimer=setInterval(update,500);
      }
    }
  } catch {
    if(version!==monitorVersion) return;
    $('cup-status').textContent='Unable to refresh · Retrying…';
  }
  monitorTimer=setTimeout(()=>watchTournament(version),3000);
}
request('list');
