// Each pose owns its measurement frame, independent of the scene and mirror.
const roster=/*roster*/;
const labGuide=guide, labImage=painting.src;
const wardrobe=document.createElement('article'), variants={}, sessions=new Map();
paper.before(wardrobe);
for(const [key,b] of Object.entries(roster).reverse())view.add(new Option(b.scene+' · '+b.base+' · '+b.pose,key),view.options[1]);
function activate(next){
 guide=next;
 data=fresh();
 ui('point').replaceChildren(...Object.keys(guide.points).map(k=>new Option(k,k)));
 ui('part').replaceChildren(...Object.keys(guide.bindings).map(k=>new Option(k,k)));
 ui('opacity').value=0;
 notice('');
 if(!guide.scene)painting.src=labImage;
 sync();
}
function switchBase(key,resetBase=false){
 if(!resetBase){
   sessions.set(guide.profile,{data,scene:controls.backgrounds.value,
     palette:Object.fromEntries(Object.keys(palette).map(k=>[k,controls[k].value])),
     choices:Object.fromEntries(Object.entries(variants).map(([k,v])=>[k,v.value]))});
 }
 const next=roster[key]||labGuide, old=resetBase?null:sessions.get(next.profile);
 activate(next);
 data=old?.data||fresh();
 if(!next.scene){
   sync();
   return choose({...laboratory,...old?.palette,view:key,backgrounds:old?.scene||'Study',mirrored:mirror.checked});
 }
 wardrobe.replaceChildren();
 for(const k in variants)delete variants[k];
 for(const [k,choices] of Object.entries(next.choices)){
   const label=document.createElement('label'),sel=document.createElement('select');
   label.textContent=k[0].toUpperCase()+k.slice(1);
   for(const name of choices)sel.add(new Option(name,name));
   sel.value=old?.choices[k]||choices[0];
   sel.oninput=()=>{sync();render()};
   variants[k]=sel;label.append(sel);wardrobe.append(label);
 }
 controls.backgrounds.value=old?.scene||next.scene;
 for(const k in next.colors)controls[k].value=old?.palette[k]||next.colors[k];
 sync();
 return render();
}
const bases=new Map();
async function plates(base){
 if(!bases.has(base))bases.set(base,Promise.all(Object.entries(base.layers).map(async([k,url])=>[k,await load11(url)])).then(Object.fromEntries));
 return bases.get(base);
}
function colorPlate(img,key,source){
 const ramps={};
 for(const [k,hex] of Object.entries(source.colors)){
   if(controls[k].value===hex)continue;
   const target=rgb(controls[k].value);
   ramps[k]=rgb(hex).map((m,c)=>Uint8ClampedArray.from({length:256},(_,v)=>v<m?v*target[c]/m:target[c]+(v-m)*(255-target[c])/(255-m)));
 }
 if(!Object.keys(ramps).length)return img;
 layer.clearRect(0,0,1024,1024);layer.drawImage(img,0,0);
 const frame=layer.getImageData(0,0,1024,1024),d=frame.data;
 const p=source.points[key.endsWith('R')?'Pupil R':'Pupil L'];
 const gap=(v,a,b,c)=>Math.abs(a-v[0])+Math.abs(b-v[1])+Math.abs(c-v[2]);
 const primary=rgb(source.colors.Primary),secondary=rgb(source.colors.Secondary);
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;
   const r=d[i],g=d[i+1],b=d[i+2];
   let material='Skin';
   if(key==='jacket'){
     // Crossfade the two pigments through shaded fabric instead of creating
     // a hard contour wherever a textured pixel crosses the palette boundary.
     const w=Math.max(0,Math.min(1,.5+(gap(secondary,r,g,b)-gap(primary,r,g,b))/165));
     const opacity=Math.min(1,(r+g+b)/230);
     for(let c=0;c<3;c++){
       const v=d[i+c];
       const a=ramps.Primary?.[c][v]??v, b2=ramps.Secondary?.[c][v]??v;
       d[i+c]=v+(a*w+b2*(1-w)-v)*opacity;
     }
     continue;
   }
   else if(key==='hair'||key.startsWith('brow'))material='Hair';
   else if(key==='hat')material='Hat';
   else if(key==='glasses')material='Frames';
   else if(key.startsWith('eye')){
     if((i/4%1024-p[0])**2+((i>>12)-p[1])**2>410||r>160)continue;
     material='Iris';
   }else if(key==='mouth')continue;
   const curve=ramps[material];
   if(curve&&r+g+b>78)for(let c=0;c<3;c++)d[i+c]=curve[c][d[i+c]];
 }
 layer.putImageData(frame,0,0);return temp;
}
async function renderBase(id){
 const base=guide, scene=controls.backgrounds.value;
 panel.hidden=wardrobe.hidden=false;paper.hidden=true;reset.hidden=false;
 document.querySelector('#note').hidden=true;
 for(const el of document.querySelectorAll('h2,#colors'))el.hidden=false;
 reset.textContent='Restore painting';
 for(const [k,el] of Object.entries(controls))el.parentElement.hidden=k!=='backgrounds'&&!Object.hasOwn(base.colors,k);
 const opts=Object.fromEntries(Object.entries(variants).map(([k,v])=>[k,v.value]));
 const bg=await (images['backgrounds'+scene]??=load11(library.backgrounds[scene]));
 const layers=await plates(base);
 const donors={};
 for(const k of ['eyes','brows','mouth']){
   const src=roster[opts[k]];
   if(src)donors[k]=[src,await plates(src)];
 }
 const jewelry=opts.earrings!=='None'&&await load11(library.earrings[opts.earrings]);
 const bow=opts.headwear==='Bow'&&await load11(library.headwear.Bow);
 if(id!==revision)return;
 if(painting.dataset.profile!==base.profile||painting.src===labImage){
   const ref=canvas.cloneNode(),g=ref.getContext('2d');
   for(const img of Object.values(layers))g.drawImage(img,0,0);
   painting.dataset.profile=base.profile;painting.src=ref.toDataURL();
 }
 warnings.clear();
 output.drawImage(bg,0,0);
 ctx=subject.getContext('2d');ctx.clearRect(0,0,1024,1024);
 for(const key of Object.keys(base.bindings)){
   if(opts[key]==='None')continue;
   const [source,set]=donors[key]||[base,layers];
   position(key,side=>{
     const suffix=side?' R':' L';
     if(key==='earrings'){
       if(!base.visible.includes(suffix.trim()))return;
       const [x,y]=base.points['Lobe'+suffix];
       ctx.drawImage(jewelry,side*512,0,512,1024,x-(side?186:326)*.68,y-563*.68,512*.68,1024*.68);
       return;
     }
     if(key==='headwear'){
       const [x,y]=base.points.Bow;
       ctx.translate(x,y);ctx.rotate(.3);ctx.drawImage(bow,-360,-360,720,720);return;
     }
     const part=key==='eyes'?'eye'+suffix:key==='brows'?'brow'+suffix:key;
     if(source!==base){
       const [a,b]=key==='eyes'?['Outer'+suffix,'Inner'+suffix]:base.bindings[key];
       const origin=key==='mouth'?'Mouth':key==='eyes'?'Pupil'+suffix:'Brow'+suffix;
       const ratio=Math.min(1.23,Math.max(.79,distance(base.points,a,b)/distance(source.points,a,b)));
       ctx.translate(...base.points[origin]);
       const [left,right]=base.bindings[key];
       ctx.rotate(angle(base.points,left,right)-angle(source.points,left,right));
       ctx.scale(ratio,ratio);
       ctx.translate(...source.points[origin].map(v=>-v));
     }
     ctx.drawImage(colorPlate(set[part],part,source),0,0);
   });
 }
 output.save();
 if(mirror.checked){output.translate(1024,0);output.scale(-1,1)}
 output.drawImage(subject,0,0);output.restore();ctx=output;overlay();
}
