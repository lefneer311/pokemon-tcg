import {portraitArt} from './player-portrait-art.js';

const portraits = {
  bluff: 'Coastal bluff',
  academy: 'Academy windows',
  woodland: 'Woodland trail',
  ridge: 'Mountain ridge',
  harbor: 'Stone harbor',
  meadow: 'Grassy hills',
  laboratory: 'Field laboratory',
  coast: 'Windblown coast',
  pass: 'Rocky pass'
};

export function validAvatar(value) {
  return typeof value==='string' && Object.hasOwn(portraits,value);
}

export function portraitId(value) {
  if (validAvatar(value)) return value;
  // Existing profiles stored independent feature indices. Give them a
  // complete illustration until the player chooses a new portrait.
  if (Array.isArray(value) && (value.length===10 || value.length===12)) {
    if (value[0]===1) return value[1]>=3 ? 'coast' : 'woodland';
    if (value[1]>=4) return 'ridge';
  }
  return 'bluff';
}

export function headshot(value) {
  const id=portraitId(value);
  // Embedded raster images also work inside SVG tournament posters and
  // remain available in archives without a separate file request.
  return `<svg class="trainer-face" viewBox="0 0 100 100" aria-hidden="true">
    <image width="100" height="100" href="${portraitArt[id]}"/>
  </svg>`;
}

export function editAvatar(parent, current, save) {
  const dialog=document.createElement('dialog');
  dialog.className='avatar-editor';
  dialog.setAttribute('aria-labelledby','portrait-gallery-title');
  const selected=portraitId(current);
  dialog.innerHTML=`<form method="dialog">
    <h2 id="portrait-gallery-title">Choose your trainer portrait</h2>
    <div class="portrait-gallery" role="group" aria-label="Trainer portraits">
      ${Object.entries(portraits).map(([id,label])=>`<label class="portrait-option">
        <input type="radio" name="portrait" value="${id}" ${id===selected?'checked':''}>
        <span>${headshot(id)}<span class="portrait-label">${label}</span></span>
      </label>`).join('')}
    </div>
    <footer><button value="cancel">Cancel</button><button value="save" class="primary">Save avatar</button></footer>
  </form>`;
  dialog.onclose=()=>{
    const choice=dialog.querySelector('input:checked')?.value;
    dialog.remove();
    if (dialog.returnValue==='save' && validAvatar(choice)) save(choice);
  };
  parent.append(dialog);
  dialog.showModal();
}
