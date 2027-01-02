import {paintOption} from "./atelier-fit.mjs";
import {decode,images,paintLayer} from "./layer-paint.mjs";
import {initial,equipped,renEquipped} from "./choices.mjs";
import {applyEyes,sizes,tilts,sizeNames,tiltNames} from "./eyes.mjs";

const $=id=>document.getElementById(id),ctx=$("portrait").getContext("2d");
const names={noa:"Noa",ren:"Ren",sol:"Sol",pilot:"Relaxed",lark:"Lark"};
const art={},looks={},history={},photos={},sheets=[];
async function picture(file){
  const img=new Image();img.src=file;await img.decode();return img;
}
let id="noa",tab="Face";
const scene=["scene","Backdrop",["Harbour","Woodland","Clear"],["harbour","woodland","transparent"]];
const toggle=(key,label)=>[key,label,["Off","On"],[false,true]];
function catalog(){
 const sol=id==="sol",ren=id==="ren"||sol,expanded=id==="noa"||ren;
 return {
  Face:[
    ...(expanded?[["eyes","Eyes",sol?["Scout","Bright","Intent","Easy"]:ren?["Classic","Focused","Alert","Calm"]:["Classic","Focused","Bright","Dreamy"]],["brows","Brows",["Classic","Bold","Fine","Arch"]],["nose","Nose",sol?["Classic","Slim","Broad","High bridge"]:ren?["Straight","Ridge","Defined","Broad"]:["Classic","Button","Slim","Broad"]],["lips","Expression",sol?["Smile","Laugh","Serious","Grin"]:["Smile","Grin","Smirk",ren?"Steady":"Joy","Laugh"]]]:[]),
    ["size","Eye size",sizes.map(n=>sizeNames[n]),sizes],["tilt","Eye tilt",tilts.map(n=>tiltNames[n]),tilts]],
  Hair:sol?[["front","Cut",["Coils","Twists","Fade","Sweep"]],["back","Length",["Short","Halo","Locks"]]]:ren?[["front","Cut",["Side part","Windswept","Crop"]],["back","Length",["Short","Shag","Ponytail","Cascade"]]]:[
    ...(expanded?[["front","Front",["Curls","Side sweep","Bangs"]],["back","Back & length",["Crop","Bob","Long waves"]],["pin","Clip",["None","Daisy","Star","Heart"]]]:[]),
    ["hair","Extension",["None","Braid","Ribbon braid"],["waves","braid","bow"]],toggle("fringe","Loose curl")],
  Outfit:[["outfit","Layers",["Shirt","Vest","Coat","All layers"],["shirt","vest","coat","ensemble"]]],
  Details:[toggle("glasses","Glasses"),...(expanded?[["frame","Shape",["Round","Soft square"],["round","soft"]],["frameSize","Frame size",sizes.map(n=>sizeNames[n]),sizes],["jewel","Pendant",sol?["North star","Tag","Fang"]:ren?["Compass","Tag","Fang"]:["Drop","Sun","Moon"]],["ear","Earrings",sol?["Moon","Plug","Hoop"]:ren?["Plug","Steel","Brass","Hoop"]:["Jade","Pearl","Star","Leaf"]]]:[]),
    toggle("chain","Necklace"),toggle("left","Left earring"),toggle("right","Right earring")],
  Colors:[]
 };
}
function defaults(){
 const state=initial(art[id]);
 return {...state,colors:state.colors.slice(),eyes:0,brows:0,nose:0,lips:0,front:0,back:0,pin:0,...(id==="sol"?{catalog:"sol-r1",scene:"harbour",outfit:"coat",glasses:false,left:true,right:false,chain:true,frame:"round",frameSize:100,hair:"waves",fringe:false}:id==="ren"?{scene:"woodland",outfit:"vest",glasses:false,left:false,right:false,frame:"soft",frameSize:100,hair:"waves",fringe:false}:{}),ear:0,jewel:0};
}
function draw(){
 const p=art[id],s=looks[id],noa=id==="noa";
 const ids=(id==="ren"||id==="sol")?renEquipped({...s,lips:s.lips===4,pin:false}):equipped({...s,expression:s.lips===4?"laugh":"smile"});
 const layers=applyEyes(p,s.size,s.tilt).layers.filter((l,i)=>{
   images.set(l,images.get(p.layers[i]));
   return ids.has(l.name.split(".")[2]);
 });
 const palette={...p.palette,colors:s.colors};
 ctx.clearRect(0,0,1254,1254);
 if(photos[s.scene])ctx.drawImage(photos[s.scene],0,0);
 const active=new Set(layers.map(l=>l.approval?.sha256).filter(Boolean));
 for(const layer of [...layers.filter(l=>l.behind),p.doll,...layers.filter(l=>!l.behind)]){
   const role=layer===p.doll?"skin":layer.name.split(".")[2];
   if(noa&&paintOption(ctx,sheets,role,s,s.colors,images.get(p.doll)))continue;
   const paint=(g=ctx)=>paintLayer(g,layer,p.doll,active,palette);
   if((id==="ren"||id==="sol")&&paintOption(ctx,sheets,role,s,s.colors,images.get(p.doll),paint,id==="sol"))continue;
   paint();
 }
 if(noa)paintOption(ctx,sheets,"clip",s,s.colors);
}
function button(parent,text,fn,on){
 const b=document.createElement("button");b.textContent=text;b.onclick=fn;
 if(on!==undefined)b.setAttribute("aria-pressed",on);
 parent.append(b);return b;
}
function edit(fields){
 history[id].push(looks[id]);looks[id]={...looks[id],...fields};
 refresh();
}
const values=group=>group[3]??group[2].map((_,i)=>i);
function refresh(){
 const s=looks[id],groups=catalog(),panel=$("options");
 draw();
 for(const k of ["options","dolls","tabs","scene"])$(k).replaceChildren();
 for(const [key,name] of Object.entries(names))button($("dolls"),name,()=>select(key),key===id);
 for(const t of Object.keys(groups))button($("tabs"),t,()=>{tab=t;refresh()},tab===t);
 for(const group of [scene,...groups[tab]]){
   const [key,label,labels]=group,opts=values(group);
   let row=$("scene");
   if(group!==scene){
     const h=document.createElement("h3");h.textContent=label;
     row=document.createElement("div");row.className="row";panel.append(h,row);
   }
   labels.forEach((title,i)=>button(row,title,()=>edit({
     [key]:opts[i],...(["frame","frameSize"].includes(key)?{glasses:true}:{}),
     ...(key==="jewel"?{chain:true}:{}),...(key==="ear"?{left:true,right:true}:{})
   }),s[key]===opts[i]));
 }
 if(tab==="Colors")art[id].palette.names.forEach((name,i)=>{
    if((id==="ren"||id==="sol")&&i===10)return;
    if(id==="ren"||id==="sol")name=({8:"Metal",9:"Jade fang"})[i]??name;
    const line=document.createElement("label"),input=document.createElement("input");
    line.textContent=name;input.type="color";input.value=s.colors[i]??"#885533";
    const change=v=>{const colors=s.colors.slice();colors[i]=v;edit({colors})};
    input.onchange=()=>change(input.value);line.append(input);panel.append(line);
    button(line,s.colors[i]?"Reset":"Original",()=>change(null)).disabled=!s.colors[i];
 });
 $("undo").disabled=!history[id].length;
 $("status").textContent=names[id]+"  ·  1254 × 1254  ·  "+(s.scene==="transparent"?"Transparent":s.scene);
}
let manifest;
const projects = new Map();

async function json(file){
  const response = await fetch(file);
  if(!response.ok) throw Error(file+' unavailable');
  return response.json();
}

async function loadTrainer(key){
  const {project,sheets:needed} = manifest.trainers[key];
  const pending = needed.map(async i=>{
    if(!sheets[i]) sheets[i]=await picture(manifest.sheets[i]);
  });
  if(!projects.has(project)){
    projects.set(project,(async()=>{
      const p=await json(project+'.json');
      const layers=[p.doll,...p.layers,...p.palette.masks];
      await Promise.all(layers.flatMap(l=>[l,...(l.masks??[])]).filter(Boolean).map(decode));
      return p;
    })().catch(error=>{projects.delete(project);throw error}));
  }
  const [p]=await Promise.all([projects.get(project),...pending]);
  if(key!=="sol")return p;
  const doll={name:"sol.png",width:1254,height:1254,src:sheets[10].src};
  images.set(doll,sheets[10]);
  return {...p,doll,template:{id:"sol-r1"}};
}

async function select(key){
  const main=document.querySelector("main");
  const header=document.querySelector("header");
  main.inert=header.inert=true;
  $("status").textContent="Loading "+names[key]+"…";
  try{
    if(!art[key])art[key]=await loadTrainer(key);
    id=key;
    if(!looks[id])restore();
    refresh();
  }catch(error){
    $("status").textContent="Could not load "+names[key]+". Retry or reload the page.";
    console.error(error);
  }finally{
    main.inert=header.inert=false;
  }
}

function restore(){
   history[id]=[];looks[id]=defaults();
   if(id==="noa")Object.assign(looks[id],{front:1,back:2,hair:"waves",pin:1,eyes:1,brows:2,lips:1,nose:1,ear:1,jewel:1,fringe:false,glasses:false});
   try{
     const saved=JSON.parse(localStorage.getItem("academy.look.1."+id));
     if(id==="ren"&&typeof saved?.pin==="boolean"){
       saved.pin=Number(saved.pin);saved.lips=saved.lips?4:0;
       saved.fringe=false;saved.hair="waves";
     }
     if(saved){
       const s=defaults();
       for(const group of [scene,...Object.values(catalog()).flat()]){
         if(values(group).includes(saved[group[0]]))s[group[0]]=saved[group[0]];
       }
       if(Array.isArray(saved.colors)&&saved.colors.length===s.colors.length&&saved.colors.every(c=>c===null||/^#[a-f0-9]{6}$/i.test(c)))s.colors=saved.colors;
       looks[id]=s;
     }
   }catch{}
}

async function start(){
 document.querySelector("header").inert=document.querySelector("main").inert=true;
 manifest=await json("catalog.json");
 await Promise.all(Object.entries(manifest.scenes).map(async ([k,file])=>{
   photos[k]=await picture(file);
 }));
 $("save").onclick=()=>{
   try{localStorage.setItem("academy.look.1."+id,JSON.stringify(looks[id]));$("status").textContent="Saved "+names[id]+" on this device."}
   catch{$("status").textContent="Storage unavailable. Download the portrait instead."}
 };
 $("export").onclick=()=>{
   const link=document.createElement("a");link.download=names[id]+".png";link.href=$("portrait").toDataURL();link.click();
 };
 $("reset").onclick=()=>edit(defaults());
 $("undo").onclick=()=>{looks[id]=history[id].pop();refresh()};
 $("shuffle").onclick=()=>edit(Object.fromEntries(Object.values(catalog()).flat().map(group=>{
    const opts=values(group);return [group[0],opts[Math.floor(Math.random()*opts.length)]];
 })));
 await select("noa");
}
start().catch(e=>{$("status").textContent="Could not load studio. "+e.message;console.error(e)});
