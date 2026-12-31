import records from './profiles.mjs';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const roster={},S=1024,unit=384/S;
function polygon(str){
 const v=str.split(' ').map(Number),rows=[];
 for(let j=0;j<S;j++){
   let y=(j+.5)*unit,cuts=[];
   for(let i=0;i<v.length;i+=2){
     const [a,b]=v.slice(i),[c,d]=v.slice((i+2)%v.length);
     if((b>y)!=(d>y))cuts.push(a+(y-b)*(c-a)/(d-b));
   }
   rows.push(cuts.sort((a,b)=>a-b));
 }
 return (x,j)=>rows[j].filter(t=>t>x).length%2;
}
for(const [id,scene,base,pose,visible,colors,eyes,features,outline,face,line] of records){
 const dir='poses/'+pose.toLowerCase()+'/'+scene.toLowerCase();
 mkdirSync('avatars/'+dir,{recursive:true});
 const points={},layers={},choices={};
 const add=(names,values)=>names.split('|').forEach((k,i)=>points[k]=values.slice(i*2,i*2+2).map(x=>Math.round(x/unit)));
 add('Pupil L|Outer L|Inner L|Pupil R|Outer R|Inner R',eyes);
 add('Brow L|Brow R|Bridge|Nose tip|Lip L|Lip R|Mouth',features);
 add('Crown|Hairline|Temple L|Temple R|Lobe L|Lobe R|Jaw L|Jaw R|Chin|Neck L|Neck R|Clavicle|Shoulder L|Shoulder R',outline);
 // Only exposed ears have a measured upper root. Hidden lobes are construction guides.
 const ears={1:[125,129],2:[125,155,271,145],3:[253,132],4:[257,108],5:[152,143],6:[134,140,270,133],8:[162,129],9:[274,132]};
 add([...visible].map(side=>'Ear top '+side).join('|'),ears[id]);
 add('Bow',[outline[0]+48,outline[1]+31]);
 const bindings={jacket:['Shoulder L','Shoulder R','Clavicle'],skin:['Neck L','Neck R'],hair:['Temple L','Temple R','Hairline'],
 eyes:['Pupil L','Pupil R'],brows:['Brow L','Brow R'],nose:['Nose tip','Bridge'],mouth:['Lip L','Lip R','Mouth']};
 const [Skin,Hair,Primary,Secondary]=colors.split(' ').map(c=>'#'+c);
 const pigments={Skin,Hair,Primary,Secondary,Iris:'#593727'};
 if(id===2){bindings.glasses=['Pupil L','Pupil R','Bridge'];choices.glasses=['Original','None'];pigments.Frames='#c58533'}
 if(id===9){bindings.hat=['Temple L','Temple R','Crown'];pigments.Hat='#484454'}
 bindings.earrings=['Lobe L','Lobe R'];choices.earrings=['None','Gold','Turquoise','Star','Hoops'];
 if(id!==9){bindings.headwear=['Temple L','Temple R','Bow'];choices.headwear=['None','Bow']}
 const sibling={1:'Coast',8:'Bluff',2:'Meadow',6:'Academy',4:'Pass',9:'Ridge'}[id];
 if(sibling)for(const k of ([2,6].includes(id)?['eyes','mouth']:['eyes','brows','mouth']))choices[k]=['Original',sibling];
 if(id===3)choices.mouth=['Original','Pass'];
 if(id===5)choices.mouth=['Original','Coast'];
 const raw=execFileSync('convert',['studies/ensemble/'+id+'.webp','-depth','8','rgba:-'],{maxBuffer:5e6});
 // Normalize nearly opaque interior pixels before painting underneath them.
 for(let a=3;a<raw.length;a+=4)if(raw[a]>=230)raw[a]=255;
 const plates={};
 const skin=polygon(face),hair=polygon('0 0 '+line+' 384 0');
 const cap=polygon('0 0 0 68 118 70 155 55 188 51 224 62 264 97 294 149 291 177 384 178 384 0');
 const [bl,by,br,ry,bx,bridge,nx,ny,l,ly,r,ry2,m,my]=features;
 const lipMask=polygon(({
  1:'210 166 242 170 269 177 258 195 255 205 238 202 215 186',
  2:'181 179 226 177 229 186 216 199 192 196 182 190',
  3:'146 159 170 154 193 155 190 173 174 192 160 190 153 178',
  4:'147 150 170 142 196 149 193 164 155 169',
  5:'227 168 265 168 265 186 229 186',
  6:'175 158 210 152 241 156 230 181 217 198 195 198 178 170',
  8:'245 162 274 164 296 171 285 192 265 188 247 178',
  9:'163 167 211 166 210 188 165 187'
 })[id]);
 // Trace the brass rims independently of iris and skin values.
 const frame=[];
 for(const [r,...path] of [
  [4,37,106,41,91,51,79,74,70,100,66,127,66,149,70,164,80,173,94,175,113,172,135,161,154,149,166,128,176,109,180,86,179,67,172,51,157,40,135,37,106],
  [4,228,100,232,82,240,70,257,61,283,55,309,53,335,56,353,63,364,77,367,94,362,119,354,138,340,153,324,162,303,166,280,163,258,155,242,138,232,119,228,100],
  [8,174,97,188,90,203,88,216,90,229,97],
  [6,169,117,167,125,169,131],[6,238,114,242,125],
  [7,22,106,37,105],[7,366,83,381,83]
 ])for(let i=2;i<path.length;i+=2)frame.push([path[i-2],path[i-1],path[i]-path[i-2],path[i+1]-path[i-1],r]);
 function classify(x,y,j,R,G,B){
   if(id===9&&cap(x,j))return 'hat';
   if(id===2&&x>130&&x<269&&y>113&&y<166){
     const u=x/unit-330,v=j-256;
     if(frame.some(([ax,ay,dx,dy,r])=>{
       const t=Math.max(0,Math.min(1,((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy)));
       return (u-ax-t*dx)**2+(v-ay-t*dy)**2<=(r+2.5)**2;
     }))return 'glasses';
   }
   for(const k of [0,6]){
     const [cx,cy,ox,oy,ix,iy]=eyes.slice(k);
     const w=Math.abs(ox-ix);
     const right=k===6,px=right?br:bl,py=right?ry:by;
     const half=w*.54+6;
     if(!(id===2&&(x<145||x>252||y<105&&x<185))&&!(id===6&&(x<152||x>252||y<90))&&Math.abs(x-px)<half&&Math.abs(y-py-(x-px)*(pose==='Right'?.18:pose==='Left'?-.14:0))<8&&y<cy-7&&R<+(id===4?104:150))return right?'brow R':'brow L';
     if(x>=Math.min(ox,ix)-2&&x<=Math.max(ox,ix)+3&&y>=Math.min(cy,oy)-8&&y<=cy+10&&(R<(id===4?107:171)||B>R*.60||id===4&&R>180))return right?'eye R':'eye L';
   }
   if(lipMask(x,j)&&(R<(id===4?133:215)||B>R*.65||G<R*.56||id===6&&y<183||id===3&&y<181))return 'mouth';
   if(x>=Math.min(bx,nx)-12&&x<=Math.max(bx,nx)+13&&y>=bridge+3&&y<ny+8&&R<(id===4?137:210))return 'nose';
   if(y<Math.min(by,ry)+9&&R<100&&id!==4&&id!==9)return 'hair';
   if(skin(x,j))return 'skin';
   return hair(x,j)?'hair':'jacket';
 }
 const buf=k=>plates[k]??=Buffer.alloc(raw.length);
 for(let i=0;i<raw.length;i+=4){
   if(!raw[i+3])continue;
   const j=i>>12,x=(i/4%S+.5)*unit,y=(j+.5)*unit;
   const k=classify(x,y,j,raw[i],raw[i+1],raw[i+2]);
   buf(k).writeUInt32LE(raw.readUInt32LE(i),i);
   if(!['skin','jacket','hair','hat'].includes(k)&&raw[i+3]===255){
     const [sx,sy]=({1:[222,151],2:[179,173],3:[201,143],4:[194,130],5:[221,149],6:[222,139],8:[255,142],9:[209,147]})[id];
     const sample=4*(Math.round(sx/unit)+i/4%7+S*(Math.round(sy/unit)+j%3));
     if(k==='glasses'&&(x<137||x>261))buf('hair').writeUInt32LE(raw.readUInt32LE((340*S+341)*4),i);
     else buf('skin').writeUInt32LE(raw.readUInt32LE(sample),i);
   }
 }
 for(const k of ['jacket','skin','hair','eye L','eye R','brow L','brow R','nose','mouth','glasses','hat']){
   if(!plates[k])continue;
   layers[k]=dir+'/'+k.toLowerCase().replace(' ','-')+'.webp';
   execFileSync('convert',['-size','1024x1024','-depth','8','rgba:-','-define','webp:lossless=true','avatars/'+layers[k]],{input:plates[k]});
 }
 roster[scene]={id,profile:dir,base,pose,scene,visible,points,bindings,choices,colors:pigments,layers,limits:{scale:[.83,1.18],degrees:12,offset:35}};
}
writeFileSync('studies/ensemble/legacy.json',JSON.stringify(roster,null,2)+'\n');
