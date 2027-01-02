import {qualifiers} from './cup-format.js';
import {headshot} from './avatar.js';
import {rivalHeadshot} from './rival-avatar.js';

// Both the browser and the archive renderer embed raster data. An SVG displayed
// through <img> cannot load external images, and the archive must survive renames.
export let portraits={};
export function setPortraits(images) { portraits=images; }
let loading;
export function loadPortraits() {
  return loading ??= fetch('/api/cup-portraits').then(r=>r.json()).then(setPortraits)
    .catch(()=>{ loading=undefined; });
}

const themes={
  Limited:['#173e82','#62e3ff','◆'],
  Unlimited:['#622463','#ffa3bc','✦'],
  Draft:['#075954','#75f4bd','⬢'],
};
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const gold='#ffda68';
const white='#f5f8ff';
export const stages=['Round 1','Round 2','Semifinals','Finals'];

export function stageNames(t) {
  if(!t.doubleElimination) return stages;
  if(t.capacity>16) {
    const names=qualifiers(t.capacity).map(q=>q.name);
    names.push('Semifinals','Upper final + Lower SF','Lower final','Grand final');
    if(t.rounds.length>names.length) names.push('Reset final');
    return names;
  }
  const names=['Upper 1','Upper 2 + Lower 1','Lower 2','Upper SF + Lower 3','Lower 4','Upper final + Lower 5','Lower final','Grand final'];
  if(t.rounds.length===9) names.push('Reset final');
  return names;
}

export function matchStatus(game) {
  if(game.winner!=null) return game.reason || 'Complete';
  if(game.joined.length===2) return 'Playing';
  return game.joined.length ? 'Waiting for opponent' : 'Waiting for players';
}

export function roundProgress(games) {
  if(!games?.length) return 'Upcoming';
  const done=games.filter(g=>g.winner!=null).length;
  if(done===games.length) return 'Complete';
  return done+' of '+games.length+' complete';
}

export function standings(t) {
  const cutoff=t.capacity>16?qualifiers(t.capacity).length:0;
  const rows=t.roster.map(({label,bot},seat)=>({seat,label,bot,wins:0,losses:0,prizes:0,place:null}));
  t.rounds.forEach((games,n)=>games.forEach(g=>{
    g.seats.forEach((seat,i)=>rows[seat].prizes+=g.score[i]);
    if(g.winner==null) return;
    rows[g.winner].wins++;
    const loser=rows[g.loser];
    loser.losses++;
    if(t.doubleElimination) {
      if(g.knockoutPlace) loser.place=g.knockoutPlace;
      else if(cutoff && loser.losses===2) loser.place=[null,4,3,2,2][n-cutoff];
      else if(loser.losses===2) loser.place=[null,13,9,7,5,4,3,2,2][n];
      if(t.podium?.[0]===g.winner) rows[g.winner].place=1;
      return;
    }
    if(n<2) rows[g.loser].place=n===0?9:5;
    if(n===3) {
      const place=games[0]===g?1:3;
      rows[g.winner].place=place;
      rows[g.loser].place=place+1;
    }
  }));
  return rows.sort((a,b)=>(a.place??0)-(b.place??0)||b.wins-a.wins||b.prizes-a.prizes||a.seat-b.seat);
}

function text(x,y,value,size=18,color=white,width=1000) {
  const fit=String(value).length*size*.63>width?`textLength="${width}" lengthAdjust="spacingAndGlyphs"`:'';
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${fit}>${safe(value)}</text>`;
}
function rect(x,y,w,h,fill,r=12) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
}
function portrait(p,i,x,y,size) {
  if (p.bot && portraits[p.label]) {
    return `<use href="#trainer-${i}" transform="translate(${x} ${y}) scale(${size/100})"/>`;
  }
  if (!p.bot) {
    return `<use href="#player-${i}" transform="translate(${x} ${y}) scale(${size/100})"/>`;
  }
  const face=rivalHeadshot(p.label);
  return face.replace('<svg ',`<svg x="${x}" y="${y}" width="${size}" height="${size}" `);
}
function sheet(t,w,h,content,scale) {
  const [color]=themes[t.mode];
  const images=t.roster.map((p,i)=>p.bot && portraits[p.label] && content.includes(`href="#trainer-${i}"`)
    ? `<image id="trainer-${i}" width="100" height="100" preserveAspectRatio="xMidYMid meet" href="${portraits[p.label]}"/>` : '').join('');
  const players=t.roster.map((p,i)=>!p.bot && content.includes(`href="#player-${i}"`)
    ? headshot(p.avatar).replace('<svg ',`<svg id="player-${i}" width="100" height="100" `) : '').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w*scale}" height="${h*scale}" viewBox="0 0 ${w} ${h}" font-family="Arial,sans-serif" font-weight="bold">
    <defs>${images}${players}<linearGradient id="sky" x2="1" y2="1"><stop stop-color="${color}"/><stop offset=".75" stop-color="#08152d"/></linearGradient></defs>
    ${rect(0,0,w,h,'url(#sky)',18)}
    <g opacity=".08" fill="none" stroke="white" stroke-width="24" transform="translate(${w-55} 10) rotate(-28)">
      <circle r="185"/><circle r="48"/><path d="M-185 0H-48M48 0H185"/></g>
    ${content}</svg>`;
}
function podium(t,x,y) {
  return t.podium.map((seat,i)=>{
    const p=t.roster[seat], top=y+66*i, color=[gold,'#d5e2fc','#ffa879'][i];
    return rect(x,top,330,59,'#122341')+text(x+12,top+38,i+1,24,color)+portrait(p,seat,x+38,top+5,48)+
      text(x+95,top+25,p.label,17,color,222)+text(x+95,top+45,p.bot?'CPU':'TRAINER',12,'#abbedf');
  }).join('');
}
export function preview(t) {
  return sheet(t,360,255,text(16,33,t.mode+'  /  Podium',21,gold)+podium(t,15,48),1);
}

// Link actual advancing seats rather than assuming fixed pairings after reseeding.
export function poster(t,scale=1) {
  const [,accent,mark]=themes[t.mode];
  const day=t.finished?new Date(t.finished).toISOString().slice(0,10):t.phase;
  let body=text(30,44,mark+'   TCG ACADEMY     /     '+t.mode.toUpperCase(),28,accent)+
    text(30,75,day+'     •     Scores show prizes taken     •     Highlighted trainers advanced or won',17);
  let paths='', previous=new Map();
  const names=stageNames(t);
  names.forEach((stage,n)=>{
    const x=30+375*n, games=t.rounds[n]||[], outputs=new Map();
    body+=text(x,119,stage.toUpperCase(),20,accent,330);
    if(!games.length) body+=text(x,166,'Awaiting results',17,'#96a9cf');
    games.forEach((g,j)=>{
      const y=140+(t.doubleElimination?j*120:n===3?j*220:((j+.5)*2**n-.5)*120);
      const status=matchStatus(g);
      const title=t.doubleElimination?g.stage.toUpperCase()+' · '+(j+1):n===3?(j?'BRONZE':'CHAMPIONSHIP'):'MATCH '+(j+1);
      body+=rect(x,y,330,110,'#0a1831')+text(x+12,y+19,title+'   /   '+status,13,accent);
      g.seats.forEach((seat,k)=>{
        const p=t.roster[seat], top=y+26+41*k, won=g.winner===seat;
        const old=previous.get(seat);
        if(old) paths+=`<path d="M${x-45} ${old} C${x-18} ${old} ${x-26} ${top+19} ${x} ${top+19}" stroke="${accent}" opacity=".55" stroke-width="2.5" fill="none"/>`;
        outputs.set(seat,top+19);
        body+=rect(x+5,top,320,38,won?gold:'#203556',7)+portrait(p,seat,x+9,top+1,36)+
          text(x+49,top+25,p.label,16,won?'#132343':white,199)+
          text(x+254,top+23,p.bot?'CPU':'P'+(seat+1),11,won?'#674611':'#afc8e9')+
          text(x+295,top+26,g.score[k],20,won?'#132343':white);
      });
    });
    if(n===0 && t.byes?.length) {
      const y=140+120*games.length;
      body+=text(x,y+20,'OPENING BYES',16,accent);
      t.byes.forEach((seat,i)=>{
        const top=y+32+i*32;
        body+=text(x+10,top+20,t.roster[seat].label,15,white,310);
        outputs.set(seat,top+15);
      });
    }
    previous=outputs;
  });
  const last=30+375*(names.length-1);
  if(t.podium) body+=text(last,581,'★  PODIUM',21,gold)+podium(t,last,603);
  return sheet(t,375*names.length+20,160+Math.max(960,...t.rounds.map(r=>120*r.length),120*(t.rounds[0]?.length||0)+32*(1+(t.byes?.length||0))),paths+body,scale);
}

// Round scorecards use larger trainer portraits than the full bracket.
export function roundPoster(t,n) {
  const games=t.rounds[n];
  const [,accent,mark]=themes[t.mode];
  let content=text(28,48,mark+'   '+t.mode.toUpperCase()+'     /     '+stageNames(t)[n].toUpperCase(),29,accent);
  games.forEach((game,i)=>{
    const y=80+i*132;
    const title=game.stage?game.stage.toUpperCase():n===3?(i?'BRONZE PLAYOFF':'CHAMPIONSHIP'):'MATCH '+(i+1);
    content+=rect(20,y,920,120,'#0c1c38')+text(42,y+26,title+'     •     '+matchStatus(game),15,accent);
    game.seats.forEach((seat,k)=>{
      const x=34+459*k,p=t.roster[seat],won=game.winner===seat;
      content+=rect(x,y+36,432,74,won?gold:'#243c62')+portrait(p,seat,x+4,y+39,68)+
        text(x+82,y+68,p.label,23,won?'#172748':white,275)+
        text(x+82,y+94,(p.bot?'CPU':'TRAINER')+(won?'   /   WINNER':''),14,won?'#624616':'#bed2ed')+
        text(x+382,y+86,game.score[k],36,won?'#172748':white);
    });
  });
  return sheet(t,960,90+games.length*132,content,2);
}

export function roundButtons(t) {
  const bar=document.createElement('div');
  bar.className='cup-rounds';
  t.rounds.forEach((_,n)=>{
    const b=document.createElement('button');
    b.textContent=stageNames(t)[n];
    b.onclick=()=>zoomPoster(roundPoster(t,n));
    bar.append(b);
  });
  return bar;
}

export const svgUrl=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);

export function zoomPoster(svg) {
  const dialog=document.createElement('dialog');
  dialog.className='cup-zoom';
  dialog.innerHTML='<button type="button">Close</button><button type="button">Zoom in</button><div><img alt="Tournament bracket and results"></div>';
  const [close,zoom]=dialog.querySelectorAll('button');
  const image=dialog.querySelector('img');
  image.src=svgUrl(svg);
  close.onclick=()=>dialog.close();
  zoom.onclick=image.onclick=()=>zoom.textContent=image.classList.toggle('full')?'Fit to screen':'Zoom in';
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  return image;
}
