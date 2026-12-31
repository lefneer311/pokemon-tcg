// Each pose owns its measurement frame, independent of the scene and mirror.
const roster=/*roster*/;
const labGuide=guide, labImage=painting.src;
const wardrobe=document.createElement('article'), variants={}, sessions=new Map();
paper.before(wardrobe);
for(const [key,b] of Object.entries(roster).reverse())view.add(new Option(b.scene+' · '+b.base+' · '+b.pose,key),view.options[1]);
function activate(next){
 blankHead=false;
 guide=next;
 data=fresh();
 ui('point').replaceChildren(...Object.keys(guide.points).map(k=>new Option(k,k)));
 ui('part').replaceChildren(...Object.keys(guide.bindings).map(k=>new Option(k,k)));
 ui('opacity').value=0;
 notice('');
 painting.src=guide.reference||labImage;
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
   if(resetBase&&key==='painted')return preset11();
   return choose({...laboratory,...(key==='painted'?defaults11:{}),...old?.palette,view:key,backgrounds:old?.scene||'Study',mirrored:mirror.checked});
 }
 wardrobe.replaceChildren();
 for(const k in variants)delete variants[k];
 for(const [k,choices] of Object.entries(next.choices)){
   const label=document.createElement('label'),sel=document.createElement('select');
   label.textContent=options11[k][0];sel.name='ensemble-'+k;
   for(const name of choices)sel.add(new Option(name,name));
   sel.value=old?.choices[k]||next.defaults[k];
   sel.oninput=()=>{sync();render()};
   variants[k]=sel;label.append(sel);wardrobe.append(label);
 }
 controls.backgrounds.value=old?.scene||next.scene;
 for(const k in next.colors)controls[k].value=old?.palette[k]||next.colors[k];
 sync();
 return render();
}
