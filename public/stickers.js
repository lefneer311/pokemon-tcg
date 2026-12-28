// Wire IDs are stable. Each player sees the caption in their own language.
const packs = [
  ['Greetings','Saludos','あいさつ','Selamlar'],
  ['Reactions','Reacciones','リアクション','Tepkiler'],
  ['Team spirit','Ánimo','応援','Destek']
];
const stickers = {
  hello: ['Hi!', '¡Hola!', 'よろしく！', 'Selam!'],
  luck: ['Good luck!', '¡Suerte!', 'がんばって！', 'Bol şans!'],
  thanks: ['Thanks!', '¡Gracias!', 'ありがとう！', 'Teşekkürler!'],
  sorry: ['Sorry!', '¡Perdón!', 'ごめんね！', 'Üzgünüm!'],
  thinking: ['Thinking…', 'Pensando…', '考え中…', 'Düşünüyorum…'],
  gg: ['Good game!', '¡Buena partida!', 'いい勝負！', 'İyi oyundu!'],
  wow: ['Wow!', '¡Guau!', 'すごい！', 'Vay!'],
  oops: ['Oops!', '¡Uy!', 'しまった！', 'Eyvah!'],
  close: ['So close!', '¡Por poco!', '惜しい！', 'Çok yakın!'],
  laugh: ['Haha!', '¡Jaja!', 'あはは！', 'Haha!'],
  surprise: ['No way!', '¡Increíble!', 'まさか！', 'Yok artık!'],
  whew: ['Whew!', '¡Uf!', 'ふう！', 'Oh be!'],
  nice: ['Nice move!', '¡Buena jugada!', 'ナイス！', 'İyi hamle!'],
  cheer: ['Let’s go!', '¡Vamos!', 'いくぞ！', 'Haydi!'],
  brave: ['You got this!', '¡Tú puedes!', '大丈夫！', 'Yapabilirsin!'],
  respect: ['Respect!', '¡Respeto!', 'さすが！', 'Saygılar!'],
  comeback: ['Still in it!', '¡Sigo aquí!', 'まだまだ！', 'Devam!'],
  yay: ['Yay!', '¡Bien!', 'やった！', 'Yaşasın!']
};
export const stickerDelay = 3000;
export const validSticker = id => typeof id === 'string' && Object.hasOwn(stickers,id);
const ids = Object.keys(stickers);

// Three original die-cut faces with six expressions each.
function face(id) {
  const i = ids.indexOf(id), group = Math.floor(i/6);
  const shape = [
    'M9 39Q7 9 40 9T71 39Q71 69 40 69T9 39Z',
    'M5 44Q3 30 23 28Q44 25 47 5Q73 20 72 44Q70 70 39 70T5 44Z',
    'M40 4L52 21L74 24L65 46L69 69L40 61L12 69L15 46L5 24L27 21Z'
  ][group];
  const eyes = ['M28 34v5M52 34v5','M22 38q6-11 12 0M46 38q6-11 12 0',
    'M25 32l7 6-7 3M55 32l-7 6 7 3','M22 38h11M47 38h11','M23 32l10 5M57 32l-10 5','M28 35v4M47 37h10'];
  const mouths = ['M30 47q10 11 20 0','M31 47h18q-9 17-18 0Z','M35 51a5 6 0 1 0 10 0a5 6 0 1 0-10 0',
    'M32 52q8-9 16 0','M35 50h10','M29 46q6 9 11 1q5 8 11-1'];
  const eye = [0,5,1,0,3,1,0,5,2,2,0,3,5,4,1,3,4,2][i];
  const mouth = [1,0,5,3,4,1,2,3,3,1,4,0,5,1,0,5,0,1][i];
  return `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${shape}" stroke="white" stroke-width="9"/>
    <g stroke="#202448" stroke-width="4">
    <path d="${shape}" fill="${['#ffcb48','#60e2e9','#ff96b7'][group]}"/>
    <path d="${eyes[eye]}" stroke-width="5"/><path d="${mouths[mouth]}" fill="${[1,2].includes(mouth)?'#903452':'none'}"/>
    </g><path d="M19 45h4M57 45h4" stroke="#f16d60" stroke-width="5"/>
    <path d="M9 8v12M3 14h12" stroke="#ffdc65" stroke-width="4"/></svg>`;
}

export function stickerChat(send, lang, mine, other) {
  const tr = labels => labels[['en','es','ja','tr'].indexOf(lang())] || labels[0];
  const trigger = document.createElement('button');
  trigger.className = 'sticker-trigger';
  trigger.innerHTML = face('hello')+'<span>'+tr(['Stickers','Pegatinas','スタンプ','Çıkartmalar'])+'</span>';
  trigger.setAttribute('aria-expanded','false');
  document.querySelector('body > header nav').prepend(trigger);
  const tray = document.createElement('div');
  tray.className = 'sticker-tray';
  tray.hidden = true;
  document.body.append(tray);
  const bubbles = [mine,other].map((name,i)=>{
    const box = document.createElement('div');
    box.className = 'sticker-pop '+(i?'received':'sent');
    box.setAttribute('role','status');
    box.hidden = true;
    document.body.append(box);
    return box;
  });
  let muted = false, pack = 0, cooling = false, cooldown;
  function show(id, side) {
    if (!validSticker(id) || (side && muted)) return;
    const box = bubbles[side];
    clearTimeout(box.timer);
    box.innerHTML = face(id)+'<div><small></small><b>'+tr(stickers[id])+'</b></div>';
    box.querySelector('small').textContent = side ? other : mine;
    box.hidden = false;
    box.timer = setTimeout(()=>box.hidden=true,2800);
  }
  function hide() {
    tray.hidden = true;
    trigger.setAttribute('aria-expanded','false');
  }
  function draw() {
    tray.innerHTML = `<div class="sticker-tabs">${packs.map((labels,i)=>`<button aria-pressed="${pack===i}">${tr(labels)}</button>`).join('')}</div>
      <div class="sticker-grid">${ids.slice(pack*6,pack*6+6).map(id=>`<button ${cooling?"disabled":""} data-sticker="${id}">${face(id)}${tr(stickers[id])}</button>`).join('')}</div>
      <label><input type="checkbox" ${muted?'checked':''}> ${tr(['Mute opponent stickers','Silenciar pegatinas rivales','相手のスタンプを非表示','Rakibin çıkartmalarını sessize al'])}</label>`;
    tray.querySelectorAll('.sticker-tabs button').forEach((b,i)=>b.onclick=()=>{
      pack=i; draw(); tray.querySelectorAll('.sticker-tabs button')[i].focus();
    });
    tray.querySelector('input').onchange=e=>{
      muted=e.target.checked;
      if (muted) bubbles[1].hidden=true;
    };
    tray.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=async()=>{
      const id=b.dataset.sticker;
      hide();
      cooling = true;
      try {
        await send(id);
        if (!trigger.isConnected) return;
        show(id,0);
      } catch {
        if (trigger.isConnected) {
          bubbles[0].textContent=tr(['Sticker not sent','No se pudo enviar','送信できませんでした','Gönderilemedi']);
          bubbles[0].hidden=false;
          bubbles[0].timer=setTimeout(()=>bubbles[0].hidden=true,2500);
        }
      }
      cooldown=setTimeout(()=>{
        cooling = false;
        tray.querySelectorAll("[data-sticker]").forEach(button=>button.disabled=false);
      },stickerDelay);
    });
  }
  trigger.onclick=()=>{
    if (!tray.hidden) return hide();
    draw();
    tray.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    tray.querySelector('[aria-pressed=true]').focus();
  };
  const outside=e=>{ if (!trigger.contains(e.target) && !tray.contains(e.target)) hide(); };
  const escape=e=>{ if (e.key==='Escape' && !tray.hidden) { hide(); trigger.focus(); } };
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return {
    receive:id=>show(id,1),
    close() {
      clearTimeout(cooldown);
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('keydown',escape);
      for (const box of bubbles) { clearTimeout(box.timer); box.remove(); }
      trigger.remove(); tray.remove();
    }
  };
}
