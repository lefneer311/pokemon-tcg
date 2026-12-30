import {eyeShapes,noseLines,mouths} from './expressions.js';

const ink='#30222b';
const path=(d,fill='none',stroke=ink,w=.65)=>d?`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`:'';
const paint=(d,c)=>path(d,c,'none');
const shade=d=>paint(d,'#451f4352');
const light=d=>paint(d,'#fff6d94d');
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group=(transform,svg)=>`<g transform="${transform}">${svg}</g>`;
const mirror=svg=>group('translate(100 0) scale(-1 1)',svg);

// Local coordinates follow the skull. Each turn has its own jaw, ear and feature anchors.
const turns=[
  {ear:24,eye:38,far:62,nose:50,lip:50,chin:50},
  {ear:27,eye:50,far:70,nose:62,lip:60,chin:60},
  {ear:38,eye:64,far:null,nose:75,lip:71,chin:69}
];
function faceLayer(a,t,up) {
  const [width,depth,corner]=[[0,0,3],[-1,1,7],[2,-1,2],[-1,-1,4],[-1,0,8],[1,-2,10]][a.face];
  const x=t.chin,y=80+depth-(up?3:0),left=t.ear-width;
  const profile=!t.far;
  const outline=profile
    ? `L76 46 L${[81,79,82,81,80,82][a.nose]} 56 L76 58 L76 62 L75 64 L76 66 Q75 ${y} ${x} ${y}`
    : `Q${77+width} 58 ${75+width} 62 Q${74+width} ${65+corner} ${x+3} ${y-1} Q${x} ${y+1} ${x-3} ${y-1}`;
  const jaw=`M${left} 52 C${profile?23:19} 51 16 35 24 26 C36 4 76 8 76 43 ${outline} Q${left+3} ${66+corner} ${left+2} 60Z`;
  return path(jaw,a.skin)+(a.hair===7?light('M30 25Q40 14 56 18L43 19Z'):shade(`M${left} 52L30 32L68 27L73 35L62 32L64 40L47 34L39 42L40 37L${left+7} 49L${left+8} 60L${x-5} ${y-2}Q${left+3} ${66+corner} ${left+2} 60Z`))
    +light(`M${t.eye+3} 56l5 -2 -2 2Z`);
}

function ear(a,x,flip) {
  const jewelry=['',dot(0,60,1.55,'#a56028')+dot(-.3,59.6,1,'#ffed96'),
    path('M0 59c-5 0 -4 9 0 8s3 -6 2 -6','none','#f6b937',1.25),
    dot(0,60,1.3,'#facc6c')+path('M0 61L2 66L0 69L-2 66Z','#2eb7a2')+light('M0 62L0 68L-1 66Z')];
  return group(`translate(${x} 0) scale(${flip?-1:1} 1)`,
    path('M2 50C-6 39 -10 49 -5 56Q1 66 4 59',a.skin)+shade('M1 54Q-6 45 -4 53L-1 58L2 57Z')+
    path('M-5 51Q-5 46 1 53L-1 54L1 57','none',ink,.45)+jewelry[a.earrings]);
}

function eye(a,far,profile) {
  const shape=eyeShapes[a.eyes];
  const brow=['M-9 -8Q-5 -12 7 -8Q-4 -11 -9 -8','M-9 -8L-5 -11L8 -9L7 -7L-5 -9Z',
    'M-9 -9L-5 -11L7 -7L6 -6L-5 -10Z','M-9 -8Q-6 -14 7 -8Q-6 -12 -9 -8'];
  let svg=path(brow[a.brows],a.dye,ink,.42);
  if(!shape) return svg+path('M-7 1Q-3 -6 7 0','none',ink,1.2);
  const [white,lid,r]=shape;
  const dx=profile?2:far?-.6:.6;
  return svg+paint(white,'#fff7e5')+
    group(`translate(${dx} -.48) scale(1 1.06)`,dot(0,0,r,ink)+dot(0,.2,r*.87,a.iris)+
      dot(0,-.55,r*.59,ink)+dot(-r*.44,-r*.45,.91,'#fff')+dot(r*.38,r*.53,.48,'#ffedbe'))+
    path(lid,'none',ink,1.15)+paint('M-6 -1L-10 -3L-7 0Z',ink)+
    path('M-5 3Q-3 4 0 4M-6 -5L-3 -6','none',ink,.37);
}

function features(a,t,up) {
  const y=up?45:49, profile=!t.far;
  const near=`translate(${t.eye} ${y}) scale(${profile ? .85 : 1} 1)`;
  const far=`translate(${t.far} ${y}) scale(${t.chin===50?-1:-.68} 1)`;
  const [lip,color,teeth]=mouths[a.mouth];
  let svg=group(near,eye(a,false,profile))+(profile?'':group(far,eye(a,true,false)))+
    group(`translate(${t.nose} ${y+10}) scale(${profile ? .47 : t.chin===50 ? .72 : -.77} .8) translate(-50 -65)`,
      shade('M50 56L46 65L52 68L49 64Z')+path(noseLines[a.nose],'none',ink,.69))+
    group(`translate(${t.lip} ${y+17}) scale(${profile ? .36 : t.chin===50 ? .86 : .75} .75) translate(-50 -74)`,
      path(lip,color)+paint(teeth,'#fff9e6')+shade('M47 83L53 82L49 84Z'));
  if(a.glasses) {
    const lens=path(a.glasses===1?'M-10 0a10 9 0 1 0 20 0a10 9 0 1 0 -20 0':'M-10 -5Q-10 -7 9 -6Q12 7 5 8H-6Q-10 8 -10 -5Z',
      ['','#afdfff25','#afdfff25','#222038ed','#c9e6f8ed'][a.glasses],a.frames,1.2)+
      paint('M-7 -4L-3 -5L-7 3Z M-2 -5L0 -5L-4 1Z','#ffffffac');
    svg+=path(`M${t.ear} 48L${t.eye-(profile?8:10)} ${y-2}`,'none',a.frames,1.4)+group(near,lens);
    if(!profile) svg+=group(far,lens)+path(`M${t.eye+10} ${y}Q${t.nose} ${y-3} ${t.far-(t.chin===50?10:7)} ${y}`,'none',a.frames,1.3);
  }
  return svg;
}

const tails=[
  'M23 28Q13 42 18 58L14 56L23 68L23 63L32 72L35 47Z',
  'M23 27L8 41L17 40L9 54L18 51L13 64L23 59L21 70L38 58Z',
  'M21 24Q14 33 13 72L22 75L21 69L26 75Q40 79 83 69L78 33Z',
  'M22 29C8 43 21 53 9 68Q5 76 14 82L13 76Q28 91 58 77Q81 91 88 70C75 67 86 49 75 26Z',
  'M29 28C4 9 6 48 9 53Q15 73 2 78Q19 80 21 65L20 74Q33 60 25 40L38 48Z',
  'M21 27Q11 47 26 63L34 51Z',
  'M22 24Q4 36 14 48Q7 59 20 64Q20 73 35 68L39 44Z',''
];
const fringe=[
  'M79 38L73 31L75 39L64 30Q58 40 43 44L53 32L31 44L34 37L25 55L22 45L17 49Q10 26 28 17Q35 7 51 11L45 5Q60 6 64 13Q81 16 79 38Z',
  'M80 36L69 28L71 38L60 30L50 43L51 33L32 45L35 36L23 54L20 42L11 46L17 31L6 33L24 20L16 16L38 14L35 4L53 12L64 4L62 13L82 11L73 21L87 25L78 27Z',
  'M80 45L72 31L71 37L56 36L54 29L52 37L33 38L30 58L25 46L20 65C5 -1 80 -9 80 45Z',
  'M81 46Q74 42 64 26Q56 39 39 40L45 35Q26 40 31 56Q17 50 23 38L16 47Q10 26 27 18Q44 5 59 13Q78 9 81 46Z',
  'M78 37Q67 34 58 23Q49 34 32 35L37 31L27 53L23 43L18 48Q10 24 35 13Q73 1 78 37Z',
  'M77 35L67 29L56 31L58 28L37 32L40 29L29 36L25 49L20 44Q13 25 26 19L23 15L37 15L35 10L45 12Q70 5 77 35Z',
  'M78 39Q73 40 69 32Q60 40 54 32Q48 42 39 36Q30 45 27 40L24 51Q9 43 16 30Q9 21 24 18Q23 8 37 12Q48 1 56 11Q70 6 73 17Q87 18 78 29Q83 34 78 39Z',''
];
function hair(a,t) {
  if(!fringe[a.hair]) return '';
  return path(fringe[a.hair],a.dye)+
    shade('M21 41Q17 21 39 17L30 24L43 20Q32 24 21 41Z M57 16Q72 21 73 31Z')+
    light('M27 25Q36 14 57 16L45 18L49 19L34 23L38 20Z M24 28L31 24L25 30Z')+
    path('M33 28Q44 21 49 17M64 21L69 26','none','#291b324f',.5)+
    (t.chin>50?path(`M20 37Q24 54 ${t.ear-2} 59L${t.ear+3} 38L${t.ear+7} 31`,a.dye):'');
}

function headwear(a,t) {
  const {primary:c,secondary:s}=a;
  const brim=path(`M20 31Q51 21 76 28L${t.chin===50?83:96} 35Q74 36 62 32Q44 29 20 34Z`,s)+shade('M35 32Q61 27 81 35L63 33Z');
  return ['',path('M17 35Q12 6 43 5Q72 1 76 28Q41 24 17 35Z',c)+
    shade('M18 34Q14 10 44 5Q29 14 32 30Z')+path('M34 29Q33 10 49 5')+
    path('M52 10L60 16L53 23L46 17Z',s)+brim,
    path('M15 32Q11 12 34 6Q77 -5 79 31Z',c)+path('M14 28Q50 16 80 25L81 34Q51 27 15 38Z',s)+
      shade('M15 28L33 23L32 34L15 38Z')+path('M23 28L24 34M28 27L29 33M33 26L34 32'),
    path('M27 19Q5 2 11 28L27 23Q48 24 39 4Z',s)+path('M23 18L29 16L32 23L25 26Z',c),
    path('M17 28Q46 16 76 22L77 29L18 35Z',c)+brim,
    path('M15 32Q-1 17 27 9Q66 -5 79 23L73 28L18 35Z',c)+
    path('M17 30Q45 20 75 23L76 29Q44 25 18 36Z',s)+light('M13 23Q16 11 41 9Z')][a.hat];
}

function jacket(a,back) {
  const {primary:c,secondary:s}=a;
  const body=path('M-4 104Q1 87 12 85L36 75H65L91 86L105 104Z',c)+
    shade('M2 100L14 87L9 98L24 91L19 100Z M68 83L95 90L102 101H82Z');
  if(back) return body+path('M18 84L14 65Q46 75 67 69L77 83Q46 91 18 84Z',s)+
    shade('M18 83L16 69Q42 80 68 73L48 81Z')+path('M10 91Q54 99 91 86','none',s,2);
  return body+path('M27 75L51 92L71 75L62 104H39Z','#262637')+
    path('M33 82L28 64L17 69L22 84L43 105H51Z M65 82L71 66L81 70L77 83L57 104H52Z',s)+
    shade('M19 70L33 82L44 96L23 81Z M73 82L56 101L65 84L79 72Z')+
    path('M21 86L35 102M77 86L64 102','none',s,1.3)+light('M4 96L12 86L21 84L11 90Z');
}

export function drawTrainer(a) {
  const up=[3,4,5,8,9].includes(a.pose), back=a.pose>=6;
  const t=turns[back?2:[0,5].includes(a.pose)?0:1];
  const nape='M31 42L30 74L62 77L67 53Z';
  const neck=back ? path(nape,a.skin)+shade(nape) : path('M37 54L34 81L51 91L67 80L60 52Z',a.skin)+shade('M36 60L35 78L49 86L64 74L60 58Z');
  const angle=up&&t.chin!==50?-12:0;
  const rotate=svg=>group(`rotate(${angle} 50 50)`,svg);
  const tail=rotate(path(tails[a.hair],a.dye)+([
    '', '',shade('M22 36L16 70L21 63L23 73L75 70L76 43Z'),
    shade('M21 39Q12 64 13 71L23 65L20 76L70 76L84 71L77 65L79 44Z'),
    shade('M19 31Q10 38 16 60L16 71Q24 60 20 49L25 54Z'),'','',''
  ][a.hair]));
  const head=faceLayer(a,t,up)+
    (t.chin===50?ear(a,76,true):'')+features(a,t,up)+hair(a,t)+ear(a,t.ear,false)+headwear(a,t);
  const torso=jacket(a,back);
  const portrait=(back?neck+torso+tail:torso+tail+neck)+rotate(head);
  return `<g stroke-linejoin="round" stroke-linecap="round" transform="scale(2)">${[1,3,6,8].includes(a.pose)!==Boolean(a.mirrored)?mirror(portrait):portrait}</g>`;
}
