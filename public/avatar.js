// Profiles store only indices into these palettes, never URLs or SVG markup.
const fields = {
  look:['Boy','Girl'],
  skin:['Porcelain','Peach','Honey','Bronze','Umber','Espresso'],
  eyes:['Bright','Focused','Dreamy','Smiling','Wide-set','Upturned','Heavy-lidded','Round'],
  iris:['Ocean','Hazel','Jade','Amber','Violet','Slate'],
  brows:['Soft','Bold','Angled','Arched'],
  glasses:['None','Round','Square','Shades'],
  hair:['Sweep','Spikes','Bob','Waves','Ponytail','Crop','Curls','Shaved'],
  dye:['Midnight','Chestnut','Copper','Honey','Plum','Ocean','Silver','Rose'],
  hat:['None','Cap','Beanie','Bow','Visor','Beret'],
  accent:['Coral','Cobalt','Mint','Gold','Violet','Ink','Pink'],
  nose:['Straight','Button','Aquiline','Broad','Turned up','Long'],
  mouth:['Easy smile','Neutral','Open grin','Determined','Wry smile','Laughing','Soft smile']
};
const labels=['Trainer','Skin tone','Eye style','Eye color','Eyebrows','Glasses','Hair style','Hair color','Headwear','Accent color','Nose shape','Mouth and expression'];
const colors={
  skin:['ffe1ce','ffc498','eaa070','c47e54','95543f','613730'],
  iris:['1976cd','894226','009c87','d88713','8552d3','44567b'],
  dye:['202344','67373a','d74724','f6af38','592b83','106398','cccfe1','ef668f'],
  accent:['bf614c','416c99','438877','d3a050','795d96','373e54','bd698e']
};
const keys=Object.keys(fields);
export function validAvatar(a) {
  return Array.isArray(a) && (a.length===10 || a.length===keys.length) &&
    a.every((index,i)=>Number.isInteger(index) && index>=0 && index<fields[keys[i]].length) &&
    keys.slice(0,a.length).every((_,i)=>Object.hasOwn(a,i));
}
export const starter=[0,1,0,0,0,0,0,0,1,1,0,0];

function appearance(value) {
  if (!validAvatar(value)) return [...starter];
  if (value.length===10) return [...value,0,value[2]===1 ? 1 : value[2]===3 ? 2 : 0];
  return [...value];
}

const eyeShapes = [
  ['M-8 0Q-3 -6 3 -5Q6 -4 8 -1Q3 5 -3 4Q-6 3 -8 0','M-8 0Q-3 -6 3 -5Q6 -4 8 -1',4],
  ['M-8 0L-5 -3Q1 -4 8 -1Q3 3 -3 3Z','M-8 0L-5 -3Q1 -4 8 -1',2.8],
  ['M-8 -1Q-4 -4 2 -4Q6 -3 8 0Q2 4 -4 3Z','M-8 -1Q-4 -4 2 -4Q6 -3 8 0',3.1],
  null,
  ['M-8 0Q-5 -5 1 -5Q6 -4 8 0Q3 5 -4 4Z','M-8 0Q-5 -5 1 -5Q6 -4 8 0',3.8],
  ['M-8 -2Q-2 -7 8 0Q2 4 -4 3Z','M-8 -2Q-2 -7 8 0',3.1],
  ['M-8 0Q0 -3 8 -1Q5 3 -2 3Z','M-8 0Q0 -3 8 -1',2.7],
  ['M-7 0Q-6 -6 1 -6Q7 -5 8 0Q5 6 -2 5Q-6 4 -7 0','M-7 0Q-6 -6 1 -6Q7 -5 8 0',4.4]
];
const noseLines = [
  'M50 56Q50 61 47 65L51 67', 'M48 62Q45 65 48 67Q51 68 53 65',
  'M49 55Q50 60 53 64L50 67L47 66','M47 59Q46 63 44 65Q48 68 51 66L54 66',
  'M50 59Q50 62 53 64Q51 67 47 65','M50 54Q50 60 46 67L51 69'
];
const mouths = [
  ['M42 73Q48 77 57 72Q53 79 47 78Z','#fff3df'],
  ['M43 74Q50 73 57 74','none'],
  ['M40 71Q50 75 60 70Q56 82 49 81Q44 80 40 71Z','#713b3d','M42 72Q50 75 58 71L55 76Q48 77 45 75Z'],
  ['M43 75L48 73L57 73','none'],
  ['M43 74Q53 76 59 70Q56 77 51 78Z','#fff3df'],
  ['M42 70Q50 74 58 69Q59 80 52 82Q45 81 42 70Z','#713b3d','M43 71Q51 74 57 70L56 74Q49 76 45 74Z'],
  ['M43 73Q50 77 57 72','none']
];

// Silhouettes, fringe, then highlights. Both looks share the full wardrobe.
const cuts = [
  'M21 53Q15 43 17 32Q13 29 19 22Q23 12 36 12Q44 5 52 11Q63 7 70 15Q85 17 85 34Q84 45 77 54L75 37Q68 34 64 27Q58 39 45 41Q51 34 51 30Q41 40 26 40Z',
  'M20 54Q15 46 16 35L13 26L21 27L19 17L29 20Q32 12 39 9L42 15L54 8L55 14L69 11L68 18L80 16L78 23L87 26L83 32Q87 42 78 55L75 40L67 32L63 38L61 30Q52 36 45 39L48 31L32 41L29 35L24 47Z',
  'M17 65Q9 41 17 24Q23 11 42 11Q50 8 61 12Q82 14 85 37L84 67L76 63L74 42Q58 44 49 33L46 42Q37 44 28 41L25 62Z',
  'M19 60Q11 51 13 43Q6 32 17 24Q18 13 34 13Q40 6 53 11Q68 7 74 18Q88 20 85 34Q92 43 83 52L78 62Q80 45 71 38Q65 34 64 29Q56 38 43 38Q37 46 27 45Z',
  'M20 54Q14 40 17 26Q25 10 44 11Q66 7 77 22Q86 35 77 54L74 43Q68 32 47 26Q41 40 27 45L29 35Q22 41 20 54Z',
  'M21 52Q15 41 17 31Q19 18 31 16L38 12L42 14Q54 9 66 15Q82 17 83 34Q86 41 77 52L75 36L64 31Q55 39 45 37L49 33Q35 42 27 39Z',
  'M21 55Q11 54 13 45Q8 38 13 31Q8 22 20 19Q20 8 33 12Q42 3 51 12Q63 5 71 13Q83 11 85 24Q94 30 87 38Q92 48 78 53L74 39Q65 47 58 38Q48 45 40 38Q29 49 24 41Z',
  ''
];
const hairLines = [
  'M20 33Q28 19 48 17M26 31Q41 23 54 20M65 20Q74 23 78 31',
  'M23 29L39 19M35 29L55 19M64 22L75 26',
  'M23 52Q18 32 28 21Q38 13 49 15M56 18Q73 23 78 37M26 34Q33 29 43 25',
  'M19 36Q24 19 43 20Q54 20 60 14M27 37Q36 35 44 27M67 21Q75 24 79 34',
  'M20 39Q24 20 45 17M27 35Q36 30 43 23M51 21Q65 26 73 33',
  'M23 32Q30 22 44 19M31 33Q47 24 61 22M64 22L74 27',
  'M17 33Q20 22 30 25Q30 15 40 17M43 28Q49 19 58 23Q61 13 71 19M71 33Q79 26 84 33',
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
  const a=appearance(value);
  const [girl,,eyes,,brows,specs,hair,,hat,,nose,mouth]=a;
  const tone=k=>'#'+colors[k][a[keys.indexOf(k)]];
  const skin=tone('skin'), ink='#29353f', dye=tone('dye'), pop=tone('accent');
  const turn = facing === 'right' ? 1 : facing === 'left' ? -1 : 0;
  const features = turn ? `translate(${turn * 5} 0)` : '';
  const skinShade = '#653745';
  const path=(d,c,extra='')=>d?`<path d="${d}" fill="${c}" ${extra}/>`:'';
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const pair=svg=>svg+`<g transform="translate(100) scale(-1 1)">${svg}</g>`;
  const eyeShape = eyeShapes[eyes];
  const eyeX = eyes===4 ? 33 : 35;
  const eye = eyeShape
    ? `<svg x="${eyeX-9}" y="48" width="18" height="14" viewBox="-9 -7 18 14">
        ${path(eyeShape[0],'#f9ecdb','stroke="none"')}
        ${circle(.65,-.7,eyeShape[2],tone('iris'))}
        ${circle(.65,-1,eyeShape[2]*.54,ink)}
        ${circle(-.6,-2.3,.85,'#fff5df')}
        ${path(eyeShape[1],'none','stroke-width="1.32"')}
        ${path('M-6 3Q0 6 5 3','none','stroke-width=".43" opacity=".55"')}
      </svg>`
    : path('M27 56Q34 48 43 55','none','stroke-width="1.45"');
  const [lip, lipColor, teeth] = mouths[mouth];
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
    <g transform="translate(5 2) scale(.90 .94)" stroke="${ink}" stroke-width=".96" stroke-linecap="round" stroke-linejoin="round">
    ${path(['','','M15 39Q9 75 15 81H85Q91 72 85 38Z','M16 37Q4 58 12 67Q-3 80 16 93H84Q103 80 88 67Q96 58 84 37Z','M67 26Q91 1 96 37L92 80L83 65L76 80Z'][hair],dye)}
    <g transform="translate(-9 4) scale(1.18 1)">
    ${jacket}
    ${path('M16 102L24 91M20 103L29 90M76 91L84 102M71 90L80 103','none','stroke="#fff3df" opacity=".42" stroke-width=".53"')}
    </g>
    ${path('M40 74V86Q50 96 60 86V74Z',skin)}
    ${path('M40 75H60V85Q49 88 40 81Z',skinShade,'stroke="none" opacity=".30"')}
    ${pair(path('M23 53Q15 49 14 56Q14 63 22 66L25 61Z',skin)+path('M17 55Q22 54 21 60','none','opacity=".55" stroke-width=".65"'))}
    ${path(girl?'M22 42Q20 19 49 17Q78 15 79 43L76 61Q71 75 55 85Q50 88 44 85Q28 76 24 61Z':'M22 42Q23 17 49 16Q79 15 79 43L77 62L67 76L55 85Q49 88 43 85L30 75L23 62Z',skin)}
    ${path(turn===-1?'M23 41Q25 62 34 72Q42 82 51 86Q27 79 24 61Z':'M77 36Q77 58 70 67Q61 77 49 86Q64 84 74 69L78 58Z',skinShade,'stroke="none" opacity=".30"')}
    ${path('M24 47Q32 35 47 35L40 42L30 49ZM59 31Q72 30 77 45L70 41Z',skinShade,'stroke="none" opacity=".24"')}
    ${path('M28 63Q34 61 39 63L35 66L29 66Z','#a44342','stroke="none" opacity=".26"')}
    <g transform="${features}">
    ${pair(eye+path(['M27 46Q34 43 42 46','M27 44Q33 42 42 46L42 48Q34 45 27 46Z','M27 43L42 48L38 48Z','M27 47Q32 40 42 45'][brows],brows===0?'none':ink))}
    ${path('M50 55L47 63L51 64Z','#fff3df','stroke="none" opacity=".25"')}
    ${path(noseLines[nose],'none','opacity=".78" stroke-width=".71"')}
    ${path(lip,lipColor,'stroke-width=".78"')}
    ${path(teeth,'#fff3df','stroke="none"')}
    ${path('M47 82Q50 83 53 81','none','opacity=".45" stroke-width=".55"')}
    ${glasses}
    </g>
    ${girl?pair(circle(20,66,1.8,'#dfb861')):''}
    ${path(cuts[hair],dye)}
    ${path(hairLines[hair],'none','stroke="#ffe4b2" stroke-width="1.25" opacity=".37"')}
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
  const a=appearance(current);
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
