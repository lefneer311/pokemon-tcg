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
// Quiet landscape shapes keep the face legible in small circular crops.
function backdrop(accent) {
  const palette = [
    ['#f4d3aa','#c99778','#ae7961'], ['#b9ddf0','#8aaab9','#526d82'],
    ['#d5ddba','#9bac87','#698772'], ['#f2dfb7','#c8ad85','#a98e69'],
    ['#ddd6df','#b3a2b9','#847e9b'], ['#d5ded8','#97aba8','#627f80'],
    ['#f1d9cd','#d6aa9e','#b88b89']
  ][accent];
  const [sky, distant, near] = palette;
  return `<rect width="100" height="100" fill="${sky}"/>
    <path fill="#fff3df" opacity=".72" d="M0 23Q10 15 18 20Q24 12 33 18L39 23ZM67 31Q80 22 89 26L100 24V31Z"/>
    <path fill="${distant}" d="M0 60Q14 52 27 54Q42 36 63 49Q83 40 100 52V100H0Z"/>
    <path fill="${near}" d="M0 74Q16 63 32 70Q63 82 79 65L100 61V100H0Z"/>`;
}

export function headshot(value, facing = 'forward') {
  const a=validAvatar(value)?value:starter;
  const [girl,,eyes,,brows,specs,hair,,hat]=a;
  const tone=k=>'#'+colors[k][a[keys.indexOf(k)]];
  const skin=tone('skin'), ink='#29353f', dye=tone('dye'), pop=tone('accent');
  const turn = facing === 'right' ? 1 : facing === 'left' ? -1 : 0;
  const features = turn ? `translate(${turn * 5} 0)` : '';
  const skinShade = '#653745';
  const path=(d,c,extra='')=>d?`<path d="${d}" fill="${c}" ${extra}/>`:'';
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const pair=svg=>svg+`<g transform="translate(100) scale(-1 1)">${svg}</g>`;
  const h=[5,3.4,4.1,0][eyes];
  const eye=eyes===3?path('M28 58Q35 50 42 57','none'):
    `<g transform="translate(35 55) scale(1 ${h/6})">
      ${path('M-8 0Q-4 -7 3 -6Q7 -5 8 -1Q4 6 -2 5Q-6 4 -8 0','#fff3df','stroke="none"')}
      ${circle(.4,-.5,4.5,tone('iris'))}${circle(.4,-1,2.2,ink)}${circle(-1.4,-2.8,1.1,'#fff3df')}
      ${path('M-8 0Q-4 -7 3 -6Q7 -5 8 -1','none','stroke-width="1.5"')}
    </g>`;
  const glasses=specs?pair(specs===1?circle(35,56,11,'#adeaff40'):
    path('M23 49H46L45 59Q44 66 32 65Q23 65 23 55Z',specs===3?'#232940':'#adeaff40'))+path('M46 54Q50 52 54 54','none'):'';
  const jacket = path('M2 106Q9 87 35 81L50 89L65 81Q91 87 98 106Z',pop)
    + path('M54 92L65 81Q91 87 98 106H68Z',ink,'stroke="none" opacity=".30"')
    + path('M34 84L50 92L66 84L61 106H39Z','#e8ddc5')
    + path('M31 82L42 92L36 100L24 89ZM69 82L58 92L64 100L76 89Z',pop)
    + path('M12 99L25 94M77 94L88 99','none','stroke-width=".65"');
  const hats=['',
    path('M14 38Q15 6 48 6Q82 6 85 38Z',pop)+path('M15 34Q54 25 87 33L95 39L48 41Z',pop)+path('M40 19L49 11L58 19L49 27Z','white'),
    circle(50,8,7,pop)+path('M14 36Q15 7 48 7Q86 7 86 38Z',pop)+path('M12 29Q48 21 88 29V42Q49 34 12 42Z',pop)+path('M68 30H79V39H68Z','white'),
    path('M73 21Q42 -9 54 28L73 24Q98 43 94 9Z',pop)+circle(73,22,6,pop),
    path('M14 28Q54 21 86 28L85 37H16Z',pop)+path('M15 36Q48 24 86 33L96 39L52 42Z','white'),
    path('M15 38Q-3 22 28 13L59 6Q89 2 91 24L82 33Q56 27 15 38Z',pop)+circle(73,19,5,'white')];
  return `<svg class="trainer-face" viewBox="0 0 100 100" aria-hidden="true">
    ${backdrop(a[9])}
    <g stroke="${ink}" stroke-width="1.16" stroke-linecap="round" stroke-linejoin="round">
    ${path(['','','M15 39Q9 75 15 81H85Q91 72 85 38Z','M16 37Q4 58 12 67Q-3 80 16 93H84Q103 80 88 67Q96 58 84 37Z','M67 26Q91 1 96 37L92 80L83 65L76 80Z'][hair],dye)}
    ${jacket}
    ${path('M40 74V86Q50 96 60 86V74Z',skin)}
    ${path('M40 75H60V85Q49 88 40 81Z',skinShade,'stroke="none" opacity=".30"')}
    ${pair(circle(21,59,7,skin))}
    ${path(girl?'M20 49C18 5 82 5 80 49L77 64Q75 75 50 87Q25 75 23 64Z':'M20 49C18 5 82 5 80 49L78 67L62 82Q50 89 38 82L22 67Z',skin)}
    ${path(turn===-1?'M23 42Q25 63 33 71Q42 82 51 86Q26 80 22 64Z':'M77 39Q77 63 66 73Q58 82 49 86Q72 81 78 65Z',skinShade,'stroke="none" opacity=".25"')}
    <g transform="${features}">
    ${pair(eye+path(['M27 46Q34 43 42 46','M27 44Q33 42 42 46L42 48Q34 45 27 46Z','M27 43L42 48L38 48Z','M27 47Q32 40 42 45'][brows],brows===0?'none':ink))}
    ${path('M50 57Q49 62 47 65L51 66','none','opacity=".7" stroke-width=".85"')}
    ${path(eyes===1?'M43 73Q50 72 57 72':eyes===3?'M41 71Q49 75 59 70Q55 83 47 79Z':'M42 72Q50 77 59 71Q54 79 48 77Z',eyes===1?'none':'#fff3df')}
    ${glasses}
    </g>
    ${girl?pair(circle(20,66,1.8,'#dfb861')):''}
    ${path(cuts[hair],dye)}
    ${hair!==7?path('M24 31Q31 19 51 17Q44 21 39 22L44 23Q32 25 24 31Z','#fff3df','stroke="none" opacity=".29"'):''}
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
