import {guides} from "./projection.mjs";
import {loadFace,renderFinish,drawMap} from "./finish.mjs";
import {storageKey as relaxedKey, scenes, frames, outfits, styles, toggles, initial, choices, equipped} from "./choices.mjs";
import {validate} from "./geometry.mjs";
import {verify} from "./production.mjs";
import {decode, images, paintLayer} from "./layer-paint.mjs";
import {applyEyes, sizes, tilts, sizeNames, tiltNames} from "./eyes.mjs";
import {showColors} from "./color-panel.mjs";

const el = id => document.getElementById(id);
const notify = text => el("notice").textContent = text;
const full = el("full"), subject = document.createElement("canvas");
subject.width = subject.height = 1254;
const backgrounds = new Map();
const decks = [
  ["Welcome",128,true],["Opponent",84,false],["Battle",42,true],
  ["Profile",40,true],["Mobile",32,true],
  ["Scorecard",68,false],["Roster",48,false],["Bracket",36,false]
];
function download(blob,name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),30000);
}

async function start() {
  const noa = location.hash==="#noa";
  const projected = location.hash==="#lark-r3";
  const study = projected || location.hash==="#lark-r2";
  const lark = study || location.hash==="#lark";
  const storageKey = noa ? "portrait-studio/player/noa-r1" : projected ? "portrait-studio/player/lark-r3" : study ? "portrait-studio/player/lark-r2" : lark ? "portrait-studio/player/lark-r1" : relaxedKey;
  el("pose").value = noa ? "noa" : projected ? "lark-r3" : study ? "lark-r2" : lark ? "lark" : "relaxed";
  el("pose").onchange = () => { location.hash = el("pose").value; };
  window.onhashchange = () => location.reload();
  const response = await fetch(noa ? "/noa.json" : lark ? "/lark.json" : "/pilot.json");
  if (!response.ok) throw Error("Missing approved project");
  const base = await verify(validate(await response.json()));
  await Promise.all(scenes.slice(1).map(async id => {
    const img = new Image();
    img.src = "/"+id+".png";
    await img.decode();
    if (img.naturalWidth!==1254 || img.naturalHeight!==1254) throw Error("Invalid scene dimensions");
    backgrounds.set(id,img);
  }));
  await decode(base.doll);
  for (const l of base.layers) {
    await decode(l);
    for (const m of l.masks) if (m) await decode(m);
  }
  for (const m of base.palette.masks) await decode(m);
  const sheet = study ? await loadFace(base) : null;
  if(study){
    base.study=true;
    if(projected)base.projection=await (await fetch("/projection.json")).json();
    el("finish").hidden=false;
    el("expression").onchange=e=>edit({expression:e.target.value});
    for(const key of ["shadows","materials"])el(key).onchange=e=>edit({[key]:e.target.checked});
    el("guides").onchange=draw;
  }
  if(noa){
    el("finish").hidden=false;
    el("expression").onchange=e=>edit({expression:e.target.value});
    for(const id of ["shadows","materials","guides"])el(id).parentElement.hidden=true;
  }
  let state = initial(base);
  function draw() {
    const ctx = full.getContext("2d");
    ctx.clearRect(0,0,1254,1254);
    if (state.scene!=="transparent") ctx.drawImage(backgrounds.get(state.scene),0,0);
    ctx.drawImage(subject,0,0);
    if(study && el("guides").checked){
      if(projected)guides(ctx,base.projection,state);
      else drawMap(ctx,state);
    }
    for (const canvas of document.querySelectorAll("#previews canvas")) {
      const g = canvas.getContext("2d");
      g.clearRect(0,0,canvas.width,canvas.height);
      g.imageSmoothingQuality = "high";
      g.drawImage(full,0,0,canvas.width,canvas.height);
    }
    for (const button of el("scenes").children)
      button.setAttribute("aria-pressed",String(button.dataset.scene===state.scene));
  }
  function refresh() {
    const palette = {...base.palette,colors:state.colors,detached:state.detached};
    const ids = equipped(state);
    if(noa)el("expression").value=state.expression;
    if(noa) {
      el("frames").hidden = !state.glasses;
      el("frame").value = state.frame;
      el("frameSize").value = state.frameSize;
    }
    const fitted = applyEyes(base,state.size,state.tilt);
    const visible = fitted.layers.filter((layer,i) => {
      images.set(layer,images.get(base.layers[i]));
      return ids.has(layer.name.split(".")[2]);
    });
    if (visible.length!==ids.size) throw Error("Missing fitted component");
    const active = new Set(visible.map(l=>l.approval?.sha256).filter(Boolean));
    const ctx = subject.getContext("2d");
    ctx.clearRect(0,0,1254,1254);
    const ordered = [...visible.filter(l=>l.behind),base.doll,...visible.filter(l=>!l.behind)];
    if(study){
      renderFinish(ctx,base,ordered,palette,state,sheet);
      el("expression").value=state.expression;
      for(const key of ["shadows","materials"])el(key).checked=state[key];
    } else for (const layer of ordered)
      paintLayer(ctx,layer,base.doll,active,palette);
    draw();
    for (const k of toggles) el(k).checked = state[k];
    for (const k of ["outfit","hair","size","tilt"]) el(k).value = state[k];
    showColors(palette,p=>edit({colors:p.colors,detached:p.detached ?? {}}));
  }
  function edit(fields) {
    state = choices(base,{...state,...fields});
    if (fields.scene) draw(); else refresh();
    notify("Preview changed. Save choices to keep it.");
  }
  function restore(text) {
    if (!text) return notify("No saved choices in this browser.");
    try {
      const next = choices(base,JSON.parse(text));
      state = next;
      refresh();
      notify("Player choices restored.");
    } catch { notify("Incompatible choices. Check the file and catalog version."); }
  }
  function select(key,values,labels) {
    values.forEach((v,i)=>el(key).add(new Option(labels[i],v)));
    el(key).onchange = e=>edit({[key]:typeof values[0]==="number" ? Number(e.target.value) : e.target.value});
  }
  select("outfit",outfits,["Shirt","Shirt and vest","Shirt and coat","Shirt, vest and coat"]);
  select("hair",styles,["Short waves","Braid","Braid with bow"]);
  select("size",sizes,sizes.map(n=>sizeNames[n]));
  select("tilt",tilts,tilts.map(n=>tiltNames[n]));
  if(noa){
    select("frame",frames,["Round","Soft square"]);
    select("frameSize",sizes,sizes.map(n=>sizeNames[n]));
  }
  toggles.forEach((key,i)=>{
    const label = document.createElement("label"), input = document.createElement("input");
    input.type = "checkbox";
    input.id = key;
    input.onchange = ()=>edit({[key]:input.checked});
    label.append(input,["Swept fringe","Glasses","Necklace","Left earring","Right earring"][i]);
    el("extras").append(label);
  });
  scenes.forEach((scene,i)=>{
    const button = document.createElement("button");
    button.dataset.scene = scene;
    button.textContent = ["Transparent","Sunlit harbour","Cedar trail"][i];
    button.onclick = ()=>edit({scene});
    el("scenes").append(button);
  });
  for (const [label,size,round] of decks) {
    const figure = document.createElement("figure"), canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    if (round) canvas.className = "round";
    const caption = document.createElement("figcaption");
    caption.textContent = label+" · "+size;
    figure.append(canvas,caption);
    el("slots").append(figure);
  }
  el("savePlayer").onclick = ()=>{
    try {
      localStorage.setItem(storageKey,JSON.stringify(state));
      notify("Choices saved in this browser.");
    } catch { notify("Storage unavailable. Export JSON to keep your choices."); }
  };
  el("restore").onclick = ()=>{
    try { restore(localStorage.getItem(storageKey)); }
    catch { notify("Browser storage unavailable."); }
  };
  el("out").onclick = ()=>download(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),"choices.json");
  el("in").onclick = ()=>el("file").click();
  el("file").onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    if (file.size>65536) return notify("Choices file is too large.");
    try { restore(await file.text()); } catch { notify("Cannot read choices."); }
  };
  el("png").onclick = ()=>full.toBlob(b=>download(b,"portrait.png"));
  el("clear").onclick = ()=>subject.toBlob(b=>download(b,"subject.png"));
  refresh();
  notify(noa ? "Noa · Autonomous draft" : projected ? "Lark · Projected fit" : study ? "Lark · Expression study" : lark ? "Lark · Three-quarter draft" : "Relaxed portrait · Original fit");
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) restore(saved);
  } catch { notify("Storage unavailable. Use JSON files to keep your choices."); }
  document.querySelector("main").hidden = false;
}
start().catch(error=>notify("Preview unavailable. "+error.message));
