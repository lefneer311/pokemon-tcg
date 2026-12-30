// Profiles store only indices into these palettes, never URLs or SVG markup.
const fields = {
  look:['Boy','Girl'],
  skin:['Porcelain','Peach','Honey','Bronze','Umber','Espresso'],
  eyes:['Bright','Focused','Dreamy','Smiling'],
  iris:['Ocean','Hazel','Jade','Amber','Violet','Slate'],
  brows:['Soft','Bold','Angled','Arched'],
  glasses:['None','Round','Square','Shades'],
  hair:['Sweep','Spikes','Bob','Waves','Ponytail','Crop','Curls','Shaved'],
  dye:['Midnight','Chestnut','Copper','Honey','Plum','Ocean','Silver','Rose'],
  hat:['None','Cap','Beanie','Bow','Visor','Beret'],
  accent:['Coral','Cobalt','Mint','Gold','Violet','Ink','Pink']
};
const labels=['Trainer','Skin tone','Eye style','Eye color','Eyebrows','Glasses','Hair style','Hair color','Headwear','Accent color'];
const colors={
  skin:['ffe1ce','ffc498','eaa070','c47e54','95543f','613730'],
  iris:['1976cd','894226','009c87','d88713','8552d3','44567b'],
  dye:['202344','67373a','d74724','f6af38','592b83','106398','cccfe1','ef668f'],
  accent:['f34154','3663e8','10b9a5','ffbb27','8953ed','313453','ef539f']
};
const keys=Object.keys(fields);
export function validAvatar(a) {
  return Array.isArray(a) && a.length===keys.length &&
    keys.every((key,i)=>Number.isInteger(a[i]) && fields[key][a[i]]!==undefined);
}
export const starter=[0,1,0,0,0,0,0,0,1,1];

// Silhouettes, fringe, then highlights. Both looks share the full wardrobe.
const cuts=[
  'M18 60Q5 16 48 12Q90 9 83 61L70 35Q55 50 29 45L43 35Q24 40 18 60',
  'M18 60L5 34L18 38L12 16L32 24L40 6L51 19L76 5L72 22L94 18L82 56L64 35L53 44L52 32L30 45L32 35Z',
  'M16 67Q4 12 49 12Q94 10 84 68L74 56L72 42H52L48 34L46 42H28L26 57Z',
  'M18 65Q-2 23 34 17Q70 -1 84 32Q94 53 80 65Q85 43 61 31Q56 44 30 46L40 38Q17 45 18 65',
  'M17 59Q8 14 48 13Q89 10 83 60Q74 44 43 30Q41 41 28 48L32 38Z',
  'M18 56Q8 15 47 12Q88 12 82 56L72 35L57 39L60 34L38 40L39 35L27 39Z',
  'M18 56Q2 52 13 36Q5 23 23 20Q25 6 40 13Q53 0 63 14Q82 8 82 26Q98 30 83 56L74 40Q64 47 56 37Q43 49 35 38Q29 46 23 42Z',
  ''
];
export function headshot(value) {
  const a=validAvatar(value)?value:starter;
  const [girl,,eyes,,brows,specs,hair,,hat]=a;
  const tone=k=>'#'+colors[k][a[keys.indexOf(k)]];
  const skin=tone('skin'), ink='#17152d', dye=tone('dye'), pop=tone('accent');
  const path=(d,c,extra='')=>d?`<path d="${d}" fill="${c}" ${extra}/>`:'';
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const pair=svg=>svg+`<g transform="translate(100) scale(-1 1)">${svg}</g>`;
  const h=[6.6,4,5.2,0][eyes];
  const eye=eyes===3?path('M28 59Q35 50 42 58','none'):
    `<g transform="translate(35 56) scale(1 ${h/7})"><ellipse rx="8" ry="7" fill="white" stroke="none"/>${circle(1,0,5.8,tone('iris'))}${circle(1,-1,3,ink)}${circle(-1,-3,1.9,'white')}${path(girl?'M-8 0L-11 -6L-7 -4Q0 -11 8 -2Q0 -8 -8 0':'M-8 -1Q0 -11 8 -2','none')}</g>`;
  const glasses=specs?pair(specs===1?circle(35,56,11,'#adeaff40'):
    path('M23 49H46L45 59Q44 66 32 65Q23 65 23 55Z',specs===3?'#232940':'#adeaff40'))+path('M46 54Q50 52 54 54','none'):'';
  const hats=['',
    path('M14 38Q15 6 48 6Q82 6 85 38Z',pop)+path('M15 34Q54 25 87 33L95 39L48 41Z',pop)+path('M40 19L49 11L58 19L49 27Z','white'),
    circle(50,8,7,pop)+path('M14 36Q15 7 48 7Q86 7 86 38Z',pop)+path('M12 29Q48 21 88 29V42Q49 34 12 42Z',pop)+path('M68 30H79V39H68Z','white'),
    path('M73 21Q42 -9 54 28L73 24Q98 43 94 9Z',pop)+circle(73,22,6,pop),
    path('M14 28Q54 21 86 28L85 37H16Z',pop)+path('M15 36Q48 24 86 33L96 39L52 42Z','white'),
    path('M15 38Q-3 22 28 13L59 6Q89 2 91 24L82 33Q56 27 15 38Z',pop)+circle(73,19,5,'white')];
  return `<svg class="trainer-face" viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="${pop}"/><path fill="#fff" opacity=".28" d="M0 67L67 0H88L0 88ZM30 100L100 30V39L39 100Z"/>
    <g stroke="${ink}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
    ${path(['','','M15 39Q9 75 15 81H85Q91 72 85 38Z','M16 37Q4 58 12 67Q-3 80 16 93H84Q103 80 88 67Q96 58 84 37Z','M67 26Q91 1 96 37L92 80L83 65L76 80Z'][hair],dye)}
    ${path('M6 106Q9 83 50 82Q91 83 94 106',ink)}
    ${path('M40 74V88L50 96L60 88V74',skin)}
    ${pair(path('M6 105Q6 87 29 85L25 76L39 80L48 105',pop)+path('M30 85L39 100H34L25 85','white'))}
    ${pair(circle(21,59,7,skin))}
    ${path(girl?'M20 49C18 5 82 5 80 49L77 64Q75 75 50 87Q25 75 23 64Z':'M20 49C18 5 82 5 80 49L78 67L62 82Q50 89 38 82L22 67Z',skin)}
    ${girl?pair(circle(20,66,2.7,'#ffd558')):''}
    ${girl?pair(path('M28 68L31 66M32 68L35 66','none','stroke="#d84770" stroke-width="1"')):''}
    ${pair(eye+path(['M28 46Q34 43 41 46','M27 44L41 45V47L27 46Z','M27 43L42 48L38 48Z','M27 47Q32 40 42 45'][brows],brows===0?'none':ink)+path('M28 66L35 65','#f77579','stroke="#ed6969" opacity=".55" stroke-width="3"'))}
    ${path('M50 61L48 65L51 66','none','opacity=".4" stroke-width="1"')}
    ${path(eyes===1?'M44 73L56 72':'M43 72Q50 78 58 71Q50 73 43 72','white')}
    ${glasses}${path(cuts[hair],dye)}
    ${hair!==7?path('M25 31Q37 17 56 21L42 24L44 26Z','#fff','stroke="none" opacity=".23"'):''}
    ${hats[hat]}</g></svg>`;
}

// Trainer presets use the same layers as the editor.
const rivals={
  'Bug Catcher Sam':'0102100513','Lass Ivy':'1101003136',Brock:'0231105103',
  'Youngster Ben':'0000000111','Fossil Hunter Cal':'0212126222','Gambler Lou':'0323215655',
  Misty:'1100304202','Picnicker June':'1131003432','Sailor Gus':'0310105511',
  'Lt. Surge':'0215231302','Hiker Finn':'0431106123','Channeler Eve':'1024303404',
  'Rocker Ray':'0114231544',Erika:'1122002002','Biker Rex':'0315137205',
  'Ranger May':'1212204112',Koga:'0315201004','Beauty Kim':'1200303306',
  'Fisher Ned':'0233105121','Rocket Grunt':'0115202415',Sabrina:'1014303404',
  'Swimmer Jan':'1330004542','Explorer Sol':'0202116353','Swimmer Kai':'0300205541',
  'Scientist Ada':'1100322401',Blaine:'0213137600','Ace Trainer Lee':'0110200511',
  'Tamer Vic':'0403126103',Giovanni:'0211205005','Black Belt Jin':'0411106002',
  Lorelei:'1110323201',Bruno:'0311104000',Agatha:'1024316604',Lance:'0113201200',
  Gary:'0111201104',Red:'0110000010',Blue:'0210201101',Jeff:'0202126513',
  Lass:'1032302336',Ivy:'1101003136',Sam:'0102100513',Rex:'0315137205',Ada:'1100322401'
};
rivals['Champion Gary']=rivals.Gary;
export function rivalAvatar(name) {
  return Object.hasOwn(rivals,name) ? Array.from(rivals[name],Number) : starter;
}

export function editAvatar(parent, current, save) {
  const a=[...(current || starter)];
  const dialog=document.createElement('dialog');
  dialog.className='avatar-editor';
  dialog.setAttribute('aria-label','Trainer studio');
  dialog.innerHTML=`<form method="dialog">
    <div class="avatar-preview"><h2>Trainer studio</h2><div></div></div>
    <div class="avatar-fields">${keys.map((key,i)=>`<label>${labels[i]}<select name="${key}">
      ${fields[key].map((name,n)=>`<option value="${n}" ${a[i]===n?'selected':''}>${name}</option>`).join('')}
    </select></label>`).join('')}</div>
    <footer><button value="cancel">Cancel</button><button value="save" class="primary">Save avatar</button></footer>
  </form>`;
  const preview=dialog.querySelector('.avatar-preview div');
  preview.innerHTML=headshot(a);
  dialog.onchange=e=>{
    a[keys.indexOf(e.target.name)]=Number(e.target.value);
    preview.innerHTML=headshot(a);
  };
  dialog.onclose=()=>{
    dialog.remove();
    if (dialog.returnValue==='save') save(a);
  };
  parent.append(dialog);
  dialog.showModal();
}
