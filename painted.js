// The laboratory pose has its own landmarks and compatible choices. Other faces
// keep the old fitting tables. Asset keys always refer to full registration plates.
const paintedAssets=/*paintedAssets*/;
const defaults11={Skin:'#f6a56c',Hair:'#413134',Iris:'#584036',Frames:'#b5884d',Primary:'#814557',Secondary:'#e6c69e'};
const picks={},paper=document.querySelector('#painted');
const options11={
 hair:['Hair','Undercut','Breeze','Part','Curls','None'],
 length:['Length','Short','Bob','Waves'],
 eyes:['Eyes','Attentive','Poised','Focus','Gentle'],
 brows:['Brows','Lifted','Soft','Arched','Bold'],
 nose:['Nose','Sculpted','Button'],
 mouth:['Expression','Quiet smile','Laugh','Grin','Calm','Smirk'],
 glasses:['Glasses','Brass','Wire','None'],
 earrings:['Earrings','Hoops','Gold','Turquoise','Star','None'],
 piercings:['Ear accents','Piercings','None'],
 jacket:['Jacket','Plum coat','Varsity'],
 headwear:['Hair accessory','None','Bow']
};
for(const [key,[title,...values]] of Object.entries(options11)){
 const label=document.createElement('label'),el=document.createElement('select');
 label.textContent=title;
 for(const value of values)el.add(new Option(value,value));
 el.oninput=render;el.name='paint-'+key;picks[key]=el;label.append(el);paper.append(label);
}
function preset11(changes={}){
 for(const [k,el] of Object.entries(picks))el.value=changes[k]??options11[k][1];
 return choose({...laboratory,view:'painted',...defaults11,...changes});
}
const cache11={};
function load11(url){
 return cache11[url]??=(async()=>{const img=new Image();img.src=url;await img.decode();return img})();
}
async function prepare11(){
 const config=Object.fromEntries(Object.entries(picks).map(([k,el])=>[k,el.value]));
 const p={};
 await Promise.all(Object.entries(paintedAssets).map(async([key,url])=>p[key]=await load11(url)));
 const swaps={};
 for(const [key,group] of Object.entries({length:'hair-back',hair:'hair-front',eyes:'eyes',brows:'eyebrows',nose:'noses',mouth:'mouths',glasses:'glasses',earrings:'earrings',jacket:'clothing',headwear:'headwear'})){
   const name=config[key];
   if(name!==options11[key][1]&&name!=='None')swaps[key]=await load11(library[group][name]);
 }
 return {config,p,swaps};
}
// Remap pigment around its painted midpoint. Leave ink and paper endpoints fixed.
function pigment(key){
 const ramps={};
 for(const [k,hex] of Object.entries(defaults11)){
   if(controls[k].value===hex)continue;
   const color=rgb(controls[k].value);
   ramps[k]=rgb(hex).map((mid,c)=>Uint8ClampedArray.from({length:256},(_,v)=>
     v<mid?v*color[c]/mid:color[c]+(v-mid)*(255-color[c])/(255-mid)));
 }
 if(!Object.keys(ramps).length)return;
 const bitmap=layer.getImageData(0,0,1024,1024),d=bitmap.data;
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const r=d[i],g=d[i+1],b=d[i+2],x=i/4%1024,y=i>>12;
   const skin=r>120&&r-g>36&&g-b>18;
   let channel='Skin';
   if(key==='coat'){
     if(b>g)channel='Primary';
     else if(r>139&&g>110&&b>90)channel='Secondary';
     else continue;
   }
   if(key==='sweep'||key==='nape'||key==='uncovered'||key==='brows')channel=skin?'Skin':'Hair';
   if(key==='eyes'){
     if(((x-457)**2+(y-377)**2<400||(x-628)**2+(y-363)**2<400)&&r<135)channel='Iris';
     else if(!skin||b>145)continue;
   }
   if(key==='wire'&&!skin)channel='Frames';
   if((key==='hoops'||key==='piercings')&&!skin)continue;
   const ramp=ramps[channel];
   if(ramp)for(let c=0;c<3;c++)d[i+c]=ramp[c][d[i+c]];
 }
 layer.putImageData(bitmap,0,0);
}
function paint11({config:q,p,swaps:s}){
 const plate=(name,img=p[name])=>{
   layer.clearRect(0,0,1024,1024);layer.drawImage(img,0,0);
   if(img===p[name])pigment(name);
   else if(name==='headwear')paintHat('Bow');
   else if(!['earrings','mouths'].includes(name))tint(name);
 };
 function draw(name){
   plate(name);position(({coat:"jacket",nape:"length",uncovered:"length",smile:"mouth",sweep:"hair",wire:"glasses",hoops:"earrings",piercings:"piercings"})[name]||name,()=>ctx.drawImage(temp,0,0));
 }
 // Registration is specific to this slightly tilted head. Transform the
 // interchangeable artwork around its own attachment point, never the bust.
 function fit(key,group,x,y,cx,cy,sx,sy,angle=-.077){
   plate(group,s[key]);position(key,()=>{ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   ctx.scale(sx,sy);ctx.drawImage(temp,-cx,-cy);ctx.restore()});
 }
 if(s.length)fit('length','hair-back',540,390,512,450,.85,.88);
 if(s.jacket){
   // One pose transform for the shoulders, ribbing and matching skin cutout.
   const pose=new DOMMatrix().translate(569,855).rotate(5).scale(.94,1.09).translate(-558,-822);
   plate('clothing',s.jacket);
   position('jacket',()=>{
     ctx.transform(pose.a,pose.b,pose.c,pose.d,pose.e,pose.f);
     ctx.scale(1.14,1.04);ctx.drawImage(temp,558/1.14-512,822/1.04-804);
   });
   // Continue the painted neck behind the taller knit neckline, following
   // the two inside seams and the linen V on the alternate garment.
   plate('knitNeck');position('skin',()=>{
   ctx.save();
   const neckline=new Path2D();
   neckline.addPath(new Path2D('M0 0H1024V697H688Q630 729 624 776L618 823L560 853L497 823Q494 752 464 730L397 697H0Z'),pose);
   ctx.clip(neckline);
   ctx.drawImage(temp,0,0);
   ctx.restore()});
 }else{draw('coat');draw('skin')}
 if(q.hair==='Undercut')draw(q.earrings==='Hoops'?'nape':'uncovered');
 if(s.eyes){
   plate('eyes',s.eyes);
   const a=guide.eyes[q.eyes];
   position('eyes',side=>{
     const [x,y]=guide.points[side?'Pupil R':'Pupil L'];
     ctx.translate(x,y);ctx.rotate(-.081);ctx.scale(.82,.78);
     ctx.drawImage(temp,-a[2*side],-a[2*side+1]);
   });
 }
 else draw('eyes');
 if(q.brows==='Bold'){
   // Move only the canvas-right arch outward, before mirroring.
   plate('eyebrows',s.brows);
   position('brows',()=>{
     ctx.translate(541,318);ctx.rotate(-.077);ctx.scale(.79,.72);
     ctx.drawImage(temp,0,0,512,1024,-512,-396,512,1024);
     ctx.drawImage(temp,512,0,512,1024,16,-396,512,1024);
   });
 }
 else if(s.brows)fit('brows','eyebrows',541,318,512,396,.79,.72);
 else draw('brows');
 if(s.nose)fit('nose','noses',...guide.points['Nose tip'],...guide.nose[q.nose],.86,.86,-.057);
 else draw('nose');
 if(q.mouth==='Smirk')fit('mouth','mouths',562,518,522,648,.68,.60,.032);
 else if(s.mouth)fit('mouth','mouths',562,524,512,650,.76,.75);
 else draw('smile');
 if(q.hair==='Undercut')draw('sweep');
 if(s.earrings){
   plate('earrings',s.earrings);
   position('earrings',side=>{
     const [x,y]=guide.points[side?'Lobe R':'Lobe L'], origin=side?698:326;
     const left=origin<512?0:512;
     ctx.drawImage(temp,left,0,512,1024,x-(origin-left)*.78,y-563*.78,512*.78,1024*.78);
   });
 }else if(q.earrings==='Hoops')draw('hoops');
 if(q.piercings!=='None')draw('piercings');
 if(s.glasses){
   const [x,y,spacing]=guide.glasses[q.glasses],scale=distance(guide.points,...guide.bindings.eyes)/spacing;
   fit('glasses','glasses',...guide.points.Bridge,x,y,scale,scale,-.081);
 }
 else if(q.glasses==='Brass')draw('wire');
 if(s.hair)fit('hair','hair-front',541,355,512,409,.81,.81);
 if(s.headwear)fit('headwear','headwear',685,139,512,512,.8,.8,.4);
}
