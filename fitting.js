// Revision 15. All layers register to the face's unmirrored 1024-space landmarks.
const sprites=/*kit*/;
let blankHead=false;
const blankButton=document.querySelector('#blank');
blankButton.onclick=()=>{blankHead=!blankHead;render()};
function useKit(){
 if(blankHead||guide.scene)return true;
 const q=picks;
 return !['Undercut','Breeze','Part','Curls','None'].includes(q.hair.value)
   ||!['Short','Bob'].includes(q.length.value)
   ||q.length.value==='Short'&&!['None','Undercut'].includes(q.hair.value)
   ||!['Plum coat','Varsity'].includes(q.jacket.value)
   ||!['None','Bow'].includes(q.headwear.value)
   ||['eyes','brows','mouth','nose'].some(k=>q[k].value==='None');
}
const wardrobeColors={
 Bluff:['#435783','#e8bb87'],Academy:['#e5a33f','#743929'],Woodland:['#6f653a','#d7ac83'],
 Ranger:['#dfb992','#6f5730'],Harbor:['#686980','#b44829'],Meadow:['#ae402f','#d59b63'],
 Coast:['#4c5c85','#d2a265'],Pass:['#676143','#d5b089'],'Plum coat':['#733d4c','#eac591'],Varsity:['#333d62','#aa3625']
};
// Neckline paths use local source coordinates. Keep the collar behind the jaw,
// then restore the exact opening over the bottom of the neck.
const outfits={
 Bluff:[263,163,111, 'M0 24 H86 L96 60 Q108 64 127 59 L161 24 H263'],
 Academy:[262,152,119,'M0 20 H96 L102 39 L114 51 L120 64 L128 50 L139 39 L147 20 H262'],
 Woodland:[256,161,115,'M0 18 H88 L98 50 L107 65 L127 62 L145 24 L153 18 H256'],
 Ranger:[274,163,122,'M0 17 H94 L105 40 Q120 42 135 41 L155 17 H274'],
 Harbor:[251,129,119,'M0 9 H80 L90 31 L115 26 L145 18 L157 9 H251'],
 Meadow:[256,129,137,'M0 7 H91 L121 50 Q135 55 151 50 L165 7 H256'],
 Coast:[254,127,123,'M0 12 H92 L103 32 L122 64 L154 17 L158 12 H254'],
 Pass:[255,128,127,'M0 3 H93 L110 24 L135 16 L164 3 H255'],
 'Plum coat':[1024,482,512,'M0 84 H349 L387 122 L463 184 L515 273 L575 188 L648 120 L672 84 H1024'],
 Varsity:[1024,441,512,'M0 94 H347 L441 172 L456 222 L514 253 L566 222 L583 170 L670 94 H1024']
};
for(const base of Object.values(roster)){
 [base.colors.Primary,base.colors.Secondary]=wardrobeColors[base.defaults.jacket];
}
const inkCache=new Map();
function dye(image,name,channel,base,extra){
 const paint=controls[channel]?.value;
 if(!channel||name!=='Brass'&&paint===base&&(!extra||extra==='Secondary'&&controls.Secondary.value===wardrobeColors[name][1]))return image;
 const id=[image.width,image.height,name,channel,paint,base,extra,extra&&controls[extra].value].join('/');
 if(inkCache.has(id))return inkCache.get(id);
 const out=document.createElement('canvas');
 out.width=image.width;out.height=image.height;
 const g=out.getContext('2d');g.drawImage(image,0,0);
 const bitmap=g.getImageData(0,0,out.width,out.height),d=bitmap.data;
 const target=rgb(paint),source=rgb(base);
 if(channel==='Hair'&&['Lifted','Bold','Arched','Soft'].some(k=>name.startsWith(k)))
   for(let c=0;c<3;c++)target[c]*=.66;
 const second=extra&&rgb(controls[extra].value),secondBase=extra==='Tie'?[46,65,112]:extra?rgb(wardrobeColors[name][1]):null;
 const luma=c=>.28*c[0]+.58*c[1]+.14*c[2];
 const mid=luma(source),mid2=extra&&luma(secondBase);
 const clamp=n=>Math.min(1,Math.max(0,n));
 function pigment(v,m,to){return v<m?to*v/m:to+(255-to)*(v-m)/(255-m)}
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   if(name==='Brass'&&image.width<900){
     const x=(i/4%image.width)/image.width,y=(i/4/image.width|0)/image.height;
     if(x>.055&&x<.24&&y>.40+x*.9&&y<.56+x*.93){d[i+3]=0;continue}
   }
   const r=d[i],a=d[i+1],b=d[i+2],value=.28*r+.58*a+.14*b;
   let w=0,strength=clamp((value-18)/26);
   if(channel==='Iris'){
     if(value>135||value<34||r>b*1.65)continue;
     strength*=clamp((135-value)/36);
   }
   if(extra==='Tie')w=b>r&&b>a?1:0;
   if(extra==='Secondary'){
     const diff=v=>Math.hypot(r-v[0],a-v[1],b-v[2]);
     w=clamp(.5+(diff(source)-diff(secondBase))/178);
   }
   for(let c=0;c<3;c++){
     const orig=d[i+c];
     const first=paint===base?orig:pigment(value,mid,target[c]);
     const alt=w?pigment(value,mid2,second[c]):0;
     d[i+c]=orig+strength*((1-w)*first+w*alt-orig);
   }
 }
 g.putImageData(bitmap,0,0);
 if(inkCache.size>=32)inkCache.delete(inkCache.keys().next().value);
 inkCache.set(id,out);
 return out;
}
async function renderBase(id){
 const base=guide,p=base.points,lab=!base.scene;
 panel.hidden=reset.hidden=false;wardrobe.hidden=lab;paper.hidden=!lab;
 reset.textContent='Restore painting';
 document.querySelector('#note').hidden=true;
 for(const el of document.querySelectorAll('h2,#colors'))el.hidden=false;
 const q=Object.fromEntries(Object.entries(lab?picks:variants).map(([k,v])=>[k,v.value]));
 for(const [k,el] of Object.entries(controls))el.parentElement.hidden=k==='Tie'?q.length!=='Braid':k!=='backgrounds'&&!!el.options;
 const scene=controls.backgrounds.value;
 const bg=await (images['backgrounds'+scene]??=load11(library.backgrounds[scene]));
 const turned=base.pose==='Right'||base.pose==='Left',right=base.pose==='Right';
 const assets={},jobs=[];
 function need(key,url){
   jobs.push(load11(url||sprites[key].url).then(img=>assets[key]=img));
 }
 if(lab)for(const [k,path] of Object.entries(paintedAssets))need('lab'+k,path);
 const face='face'+(base.id||7);
 need(face,lab?paintedAssets.knitNeck:undefined);
 const wearing=!['None','Bow'].includes(q.headwear);
 if(q.jacket!=='None')need(q.jacket,library.clothing[q.jacket==='Plum coat'?'Scholar':q.jacket]);
 if(q.length!=='None')need(q.length,q.length==='Bob'?library['hair-back'].Bob:undefined);
 const forwardHair=!turned&&({Part:'Part',Wisp:'Ringlets',Undercut:'Undercut'})[q.hair];
 if(q.hair!=='None')need(q.hair,forwardHair?library['hair-front'][forwardHair]:undefined);
 if(q.headwear!=='None')need(q.headwear,q.headwear==='Bow'||!turned?library.headwear[q.headwear]:undefined);
 for(const k of ['eyes','brows'])if(q[k]!=='None'){
   const n=q[k];
   if(turned){need(n+'L');need(n+'R')}
   else need(n,k==='eyes'?library.eyes[n==='Attentive'?'Keen':n]:library.eyebrows[n==='Lifted'?'Lift':n]);
 }
 if(q.mouth!=='None')need(q.mouth,turned?undefined:library.mouths[q.mouth==='Quiet smile'?'Knowing':q.mouth]);
 if(q.nose!=='None')need(q.nose,turned?sprites['nose'+q.nose].url:library.noses[q.nose==='Sculpted'?'Plane':'Button']);
 if(q.earrings!=='None')need(q.earrings,library.earrings[q.earrings]);
 if(q.piercings!=='None')need('stud',library.earrings.Gold);
 if(q.glasses!=='None')need(q.glasses,q.glasses==='Brass'?(turned?undefined:library.glasses.Round):library.glasses.Wire);
 await Promise.all(jobs);if(id!==revision)return;
 warnings.clear();
 ctx=subject.getContext('2d');ctx.clearRect(0,0,1024,1024);ctx.imageSmoothingQuality='high';
 const [cx,cy]=p.Crown,tilt=angle(p,'Pupil L','Pupil R');
 const neck=lab?556:p.Clavicle[0],unit=lab?.87:base.scale/3.06;
 function placeSprite(name,x,y,w,h,flip=false,angle=0,channel=null,color='#81452d',extra=null,src=null){
   const im=dye(assets[name],name,channel,color,extra);
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);
   ctx.drawImage(im,...(src||[0,0,im.width,im.height]),-w/2,-h/2,w,h);
   ctx.restore();
 }
 // Retain native brushwork when combining new accessories with the laboratory plates.
 function original(key,plate){
   layer.clearRect(0,0,1024,1024);
   layer.drawImage(assets['lab'+plate],0,0);
   pigment(plate);
   position(key,()=>ctx.drawImage(temp,0,0),true);
 }
 function hairMask(){
   if(!wearing)return;
   ctx.beginPath();ctx.moveTo(cx-194,cy+74);ctx.lineTo(cx+194,cy+74);
   ctx.lineTo(cx+212,cy+224);ctx.lineTo(cx+540,cy+410);ctx.lineTo(cx+540,1100);
   ctx.lineTo(cx-540,1100);ctx.lineTo(cx-540,cy+410);ctx.lineTo(cx-212,cy+224);
   ctx.closePath();ctx.clip();
 }
 const side=right?-1:1;
 const length=q.length;
 function drawBack(){position('length',()=>{
   hairMask();
   const [x,y,w,h]={
     Short:[cx+side*19,cy+284,480,505],Bob:[cx,cy+270,990,984],
     Waves:[cx,cy+376,763,765],Ponytail:[cx+side*124,cy+226,685,538],
     Braid:[cx+side*24,cy+466,642,938]
   }[length];
   if(length==='Braid'){ctx.beginPath();ctx.rect(right?0:cx+90,cy+102,540,1024);ctx.clip()}
   placeSprite(length,x,y,w*unit,h,length==='Ponytail'?!right:right,0,'Hair',length==='Braid'?'#a7502c':'#78442f',length==='Braid'?'Tie':null);
 })}
 const nativeNape=lab&&length==='Short'&&q.hair==='Undercut';
 if(!blankHead&&!nativeNape&&!['None','Braid'].includes(length))drawBack();
 let neckline;
 const nativeCoat=lab&&!blankHead&&q.jacket==='Plum coat';
 if(nativeCoat)original('jacket','coat');
 else if(!blankHead&&q.jacket!=='None')position('jacket',()=>{
   const n=q.jacket,[w,h,center,path]=outfits[n];
   const angle=Math.max(-.09,Math.min(.09,Math.atan2(p['Shoulder R'][1]-p['Shoulder L'][1],880)));
   const scale=(base.base==='Boy'?1210:1140)/w;
   const y=Math.min(637,p.Chin[1]+(n==='Pass'?28:0));
   const flip=neck>533;
   const matrix=new DOMMatrix().translate(neck,y).rotate(angle*57.29578).scale(flip?-scale:scale,Math.max(475/h,scale*.81)).translate(-center,0);
   const [primary]=wardrobeColors[n];
   const img=dye(assets[n],n,'Primary',primary,'Secondary');
   ctx.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);
   ctx.drawImage(img,0,n==='Varsity'?583:n==='Plum coat'?542:0,img.width,h>400?h:img.height,0,0,w,h);
   neckline=new Path2D();
   neckline.addPath(new Path2D(path+' V-500 H0 Z'),matrix);
 });
 if(!blankHead&&length==='Braid')drawBack();
 if(nativeCoat)original('skin','skin');
 else position('skin',()=>{
   if(neckline)ctx.clip(neckline);
   if(lab){placeSprite(face,512,512,1024,1024,false,0,'Skin',defaults11.Skin);return}
   const [l,t,w,h]=sprites[face].box;
   const [x,y]=base.origin;
   placeSprite(face,x+w*base.factor/2,y+h*base.factor/2,w*base.factor,h*base.factor,false,0,'Skin',base.colors.Skin);
 });
 if(!blankHead&&nativeNape)original('length',q.earrings==='Hoops'?'nape':'uncovered');
 if(!blankHead)details();
 output.drawImage(bg,0,0);output.save();
 if(mirror.checked){output.translate(1024,0);output.scale(-1,1)}
 output.drawImage(subject,0,0);output.restore();ctx=output;overlay();
 function details(){
   for(const [key,id] of [['eyes','Pupil'],['brows','Brow']]){
     const n=q[key];if(n==='None')continue;
     if(lab&&n===options11[key][1]){original(key,key);continue}
     position(key,i=>{
       const s=i?'R':'L',[x,y]=p[id+' '+s],eye=key==='eyes';
       const far=turned&&(right===!!i);
       const width=distance(p,'Outer '+s,'Inner '+s);
       const w=eye?width*1.07:width+(far?12:24);
       const color=eye?'Iris':'Hair';
       if(turned){
         const name=n+(far?'L':'R');
         const h=eye?({Gentle:61,Focus:53,Poised:45,Attentive:52}[n])*(far?.91:1):({Lifted:37,Soft:26,Bold:37,Arched:28}[n]);
         placeSprite(name,x+(eye?side*w*.10:0),y-(eye?6:0),w,h,right,tilt*.36,color,eye?'#674236':'#51322b');
       }else{
         const [u,v,a,b]=({Attentive:[313,419,213,97],Gentle:[292,414,220,103],Poised:[335,420,177,61],Focus:[322,416,190,98],
            Soft:[319,370,192,65],Bold:[315,356,197,79],Lifted:[344,359,168,42],Arched:[317,354,195,80]})[n];
         placeSprite(n,x,y-(eye?4:0),w*1.15,eye?(n==='Poised'?43:65):36,false,tilt,color,eye?'#405075':'#57301c',null,[i?512:u,v,a,b]);
       }
     });
   }
   if(lab&&q.nose==='Sculpted')original('nose','nose');
   else if(q.nose!=='None')position('nose',()=>{
     const [x,y]=p['Nose tip'],long=q.nose==='Sculpted';
     if(turned)placeSprite(q.nose,x+side*24,y-16,long?59:51,long?69:48,right,tilt);
     else placeSprite(q.nose,x,y-16,long?40:42,long?62:37,false,tilt,'Skin','#f6aa75',null,long?[493,513,36,52]:[486,534,54,43]);
   });
   if(lab&&q.mouth==='Quiet smile')original('mouth','smile');
   else if(q.mouth!=='None')position('mouth',()=>{
     const [x,y]=p.Mouth,w=distance(p,'Lip L','Lip R');
     const [scale,h,dy,src]={
       'Quiet smile':[.96,turned?20:37,turned?-2:8,[452,602,121,39]],Laugh:[1.04,72,23,[361,619,301,103]],
       Grin:[1.06,57,19,[410,605,215,105]],Calm:[.85,turned?13:22,2,[350,611,322,105]],Smirk:[.91,25,-1,[386,606,287,91]]
     }[q.mouth];
     placeSprite(q.mouth,x,y+dy,w*scale,h,turned&&right,tilt,null,null,null,turned?null:src);
   });
   if(lab&&q.glasses==='Brass')original('glasses','wire');
   else if(q.glasses!=='None')position('glasses',()=>{
     const [x,y]=p.Bridge,span=distance(p,'Pupil L','Pupil R');
     if(turned&&q.glasses==='Brass'){
       // Hide the folded far temple inside the lens.
       const w=span*2.75;
       placeSprite('Brass',x+side*w*.168,y+8,w,w*.35,right,tilt,'Frames','#ce9a42');
     }else if(q.glasses==='Brass'){
       placeSprite('Brass',x,y+9,span*2.19,span*.88,false,tilt,'Frames','#a32c23',null,[290,368,453,202]);
     }else placeSprite(q.glasses,x,y+13,span*2.03,span*.78,false,tilt,'Frames','#cb9040',null,[314,398,397,148]);
   });
   if(lab&&q.hair==='Undercut'&&!wearing)original('hair','sweep');
   else if(q.hair!=='None')position('hair',()=>{
     hairMask();
     if(forwardHair){
       const [dx,dy,w]=({Part:[-23,340,946],Ringlets:[-18,374,949],Undercut:[-66,310,890]})[forwardHair];
       placeSprite(q.hair,cx+dx,cy+dy,w*unit,w,false,tilt,'Hair','#79412a');
       return;
     }
     const [dx,dy,w,h,flip]=turned&&({
       Curls:[59,182,690,513,false],Tousled:[57,170,650,482,false],
       Fringe:[-1,209,701,557,false],Feather:[32,159,640,473,true],
       Undercut:[28,131,631,437,false]
     })[q.hair]||{
       Breeze:[-22,170,672,493,false],Curls:[-10,231,690,606,false],
       Part:[34,214,675,580,true],Crop:[-14,182,538,441,true],
       Fringe:[52,210,773,577,false],Tousled:[-12,216,649,562,false],
       Wisp:[-50,206,724,568,false],Feather:[-7,209,655,541,true]
     }[q.hair];
     placeSprite(q.hair,cx+dx*(right?1:-1),cy+dy,w*unit,h,turned?flip!==!right:false,tilt*.30,'Hair',q.hair==='Part'?'#aa4c22':'#70422f');
   });
   if(lab&&q.earrings==='Hoops')original('earrings','hoops');
   else if(q.earrings!=='None')position('earrings',i=>{
     const s=i?'R':'L';
     if(!(base.visible||'LR').includes(s))return;
     const [x,y]=p['Lobe '+s];
     placeSprite(q.earrings,x+(i?1:-1)*9,y-4,380,760,false,0,null,null,null,[i?442:70,51,512,1024]);
   });
   if(lab&&q.piercings==='Piercings')original('piercings','piercings');
   else if(q.piercings!=='None')position('piercings',()=>{
     const [x,y]=p.Helix;
     for(const dy of [0,18])placeSprite('stud',x,y+dy,16,16,false,0,null,null,null,[304,543,44,44]);
   });
   if(q.headwear==='Bow')position('headwear',()=>placeSprite('Bow',...p.Bow,825,825,right,.36*side,'Hat','#b4271c'));
   if(wearing)position('headwear',()=>{
     const n=q.headwear;
     const [dx,dy,w,h,src]=turned?{
       Spruce:[0,112,553,353],Artist:[0,107,630,345],Cap:[-28,74,610,270]
     }[n]:{
       Spruce:[0,81,555,283,[130,0,705,375]],Artist:[0,100,643,263,[120,0,741,356]],Cap:[0,87,522,276,[168,269,684,499]]
     }[n];
     placeSprite(n,cx+dx*side,cy+dy,w*unit,h,turned&&right,turned?(n==='Cap'?0:-.18*side):tilt,'Hat',n==='Cap'?'#dd9434':n==='Artist'?'#b24131':'#484451',null,src);
   });
 }
}
