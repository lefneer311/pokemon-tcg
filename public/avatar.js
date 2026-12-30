import {scenes} from './avatar-scenes.js';
import {drawTrainer} from './trainer-layers.js';

const choices={
  face:['Angular','Oval','Broad','Heart','Oval','Round'],
  pose:['Straight on','Left','Right','Up left','Up right','Up straight on','Backward left','Backward right','Backward left up','Backward right up'],
  eyes:['Bright','Focused','Dreamy','Smiling','Wide','Upturned','Heavy lids','Round'],
  brows:['Soft','Bold','Angled','Arched'],
  nose:['Straight','Button','Aquiline','Broad','Upturned','Long'],
  mouth:['Smile','Neutral','Grin','Determined','Smirk','Laugh','Soft smile'],
  hair:['Sweep','Spikes','Bob','Waves','Ponytail','Crop','Curls','Shaved'],
  glasses:['None','Round','Square','Shades','Reflective'],
  earrings:['None','Gold studs','Hoops','Jade drops'],
  hat:['None','Cap','Beanie','Bow','Visor','Beret'],
  background:['Coastal bluff','Academy','Woodland','Mountain ridge','Harbor','Meadow','Laboratory','Coast','Rocky pass']
};
const defaults={face:0,pose:2,eyes:0,brows:2,nose:0,mouth:2,hair:0,glasses:0,earrings:0,hat:0,background:0,
  skin:'#e8a475',dye:'#342931',iris:'#78502d',frames:'#483237',primary:'#385685',secondary:'#f3dfb7'};
const groups={
  Portrait:{base:'Trainer',face:'Face shape',pose:'Pose',mirrored:'Mirror image',skin:'Skin tone',background:'Background'},
  Features:{eyes:'Eyes',iris:'Eye color',brows:'Eyebrows',nose:'Nose',mouth:'Mouth'},
  Style:{hair:'Hair',dye:'Hair color',hat:'Headwear',earrings:'Earrings',glasses:'Glasses',frames:'Frame color'},
  Clothing:{primary:'Primary color',secondary:'Secondary color'}
};
export function validAvatar(value) {
  if (!value || typeof value!=='object' || Array.isArray(value)) return false;
  // Profiles saved before the mirror toggle omit this field.
  const mirrored=Object.hasOwn(value,'mirrored');
  if (mirrored && typeof value.mirrored!=='boolean') return false;
  if (Object.keys(value).length!==Object.keys(defaults).length+Number(mirrored)) return false;
  return Object.keys(defaults).every(key=>{
    if (!Object.hasOwn(value,key)) return false;
    const v=value[key];
    return choices[key] ? Number.isInteger(v) && v>=0 && v<choices[key].length
      : typeof v==='string' && /^#[a-f0-9]{6}$/i.test(v);
  });
}

export function appearance(value) {
  if (validAvatar(value)) return {...value};
  const background=['bluff','academy','woodland','ridge','harbor','meadow','laboratory','coast','pass'].indexOf(value);
  if (background>=0) return {...defaults,background,face:[0,5,3,2,4,1,1,3,0][background],hair:[0,6,4,5,2,3,0,4,5][background]};
  if (Array.isArray(value)) {
    const [female,skin,eyes,iris,brows,glasses,hair,dye,hat,accent,nose=0,mouth=0]=value;
    const migrated={...defaults,face:female?3:0,eyes,brows,glasses,hair,hat,nose,mouth,
      skin:['#ffe1ce','#ffc498','#eaa070','#c47e54','#95543f','#613730'][skin],
      iris:['#1976cd','#894226','#009c87','#d88713','#8552d3','#44567b'][iris],
      dye:['#202344','#67373a','#d74724','#f6af38','#592b83','#106398','#cccfe1','#ef668f'][dye],
      primary:['#bf614c','#416c99','#438877','#d3a050','#795d96','#373e54','#bd698e'][accent]};
    if(validAvatar(migrated)) return migrated;
  }
  return {...defaults};
}

export function headshot(value) {
  const a=appearance(value);
  return `<svg class="trainer-face" viewBox="0 0 200 200" aria-hidden="true">
    <image width="200" height="200" href="${scenes[a.background]}"/>${drawTrainer(a)}</svg>`;
}

export function editAvatar(parent,current,save) {
  const a=appearance(current);
  const dialog=document.createElement('dialog');
  dialog.className='avatar-editor';
  dialog.setAttribute('aria-label','Trainer studio');
  // The existing six face IDs already encode the two groups of three.
  const faceOptions=()=>choices.face.map((name,index)=>
    Math.floor(index/3)===Math.floor(a.face/3)
      ? `<option value="${index}" ${a.face===index?'selected':''}>${name}</option>` : '').join('');
  const control=([key,label])=>{
    if(key==='base') return `<label>${label}<select name="base"><option value="0">Boy</option><option value="1" ${a.face>=3?'selected':''}>Girl</option></select></label>`;
    if(key==='face') return `<label>${label}<select name="face">${faceOptions()}</select></label>`;
    if(key==='mirrored') return `<label>${label}<input type="checkbox" name="mirrored" ${a.mirrored?'checked':''}></label>`;
    const input=choices[key] ? `<select name="${key}">${choices[key].map((name,index)=>
      `<option value="${index}" ${a[key]===index?'selected':''}>${name}</option>`).join('')}</select>`
      : `<input type="color" name="${key}" value="${a[key]}">`;
    return `<label>${label}${input}</label>`;
  };
  dialog.innerHTML=`<form method="dialog"><div class="studio-face"><h2>Trainer studio</h2><div>${headshot(a)}</div></div>
    <div class="studio-settings">${Object.entries(groups).map(([title,fields],i)=>
      `<details name="settings" ${i===0?'open':''}><summary>${title}</summary>${Object.entries(fields).map(control).join('')}</details>`).join('')}</div>
    <footer><button value="cancel">Cancel</button><button value="save" class="primary">Save avatar</button></footer></form>`;
  dialog.oninput=({target})=>{
    if(target.name==='base'){
      a.face=Number(target.value)*3+a.face%3;
      dialog.querySelector('select[name="face"]').innerHTML=faceOptions();
    }else if(target.name==='mirrored'){
      a.mirrored=target.checked;
    }else a[target.name]=choices[target.name] ? Number(target.value) : target.value;
    dialog.querySelector('.studio-face div').innerHTML=headshot(a);
  };
  dialog.onclose=()=>{
    dialog.remove();
    if(dialog.returnValue==='save') save(a);
  };
  parent.append(dialog);
  dialog.showModal();
}
