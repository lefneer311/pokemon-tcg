import {gameArt} from './artwork.js';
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

export {ids as stickerIds};
function face(id) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><image href="${gameArt('stickers',id)}" width="100" height="100"/></svg>`;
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
