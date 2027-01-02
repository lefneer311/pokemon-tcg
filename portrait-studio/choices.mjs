import {sizes,tilts} from "./eyes.mjs";
import {binding} from "./colors.mjs";

export const noaCatalog = "noa-r1/dye-r1";
export const storageKey = "portrait-studio/player/relaxed-r1";
export const scenes = ["transparent","harbour","woodland"];
export const outfits = ["shirt","vest","coat","ensemble"];
export const styles = ["waves","braid","bow"];
export const toggles = ["fringe","glasses","chain","left","right"];

export function initial(p) {
  return {
    version:1, catalog:p.template?.id==="noa-r1"?noaCatalog:p.projection?"lark-r1/projection-r3":p.study?"lark-r1/expression-r2":p.template?.id==="lark-r1"?"lark-r1/paint-r1":"relaxed-r1/dye-r3", scene:"harbour",
    ...(p.template?.id==="noa-r1"?{expression:"smile"}:{}),
    ...(p.study ? {expression:"laugh",shadows:true,materials:true} : {}),
    outfit:"ensemble", hair:"bow", size:100, tilt:0,
    fringe:true, glasses:true, chain:true, left:true, right:true,
    colors:p.palette.colors, detached:p.palette.detached ?? {}
  };
}

// Never accept assets, transforms, image URLs or other editor state in a save.
export function choices(p,input) {
  const base = initial(p);
  const check = ok => { if (!ok) throw Error("Incompatible or damaged player choices."); };
  check(input && input.version===base.version && input.catalog===base.catalog);
  if(base.catalog===noaCatalog)check(["smile","laugh"].includes(input.expression));
  if(p.study)check(["laugh","smile"].includes(input.expression) && typeof input.shadows==="boolean" && typeof input.materials==="boolean");
  check(Object.keys(input).every(key => Object.hasOwn(base,key)));
  check(scenes.includes(input.scene) && outfits.includes(input.outfit) && styles.includes(input.hair));
  check(sizes.includes(input.size) && tilts.includes(input.tilt));
  check(toggles.every(key => typeof input[key]==="boolean"));
  const valid = v => v===null || (typeof v==="string" && /^#[a-f0-9]{6}$/i.test(v));
  check(Array.isArray(input.colors) && input.colors.length===base.colors.length && input.colors.every(valid));
  const keys = new Set(p.palette.masks.map(binding));
  check(input.detached && typeof input.detached==="object" && !Array.isArray(input.detached));
  for (const [key,value] of Object.entries(input.detached)) check(keys.has(key) && valid(value));
  return input;
}

export function equipped(c) {
  const coat = c.outfit==="coat" || c.outfit==="ensemble";
  const ids = ["ivory","eye-l","eye-r","brow-l","brow-r","nose","mouth","back","crown"];
  if(c.catalog===noaCatalog){
    if(c.expression==="laugh")ids[ids.indexOf("mouth")]="laugh";
    if(coat)ids.push("plum");
    if(c.outfit==="ensemble"||c.outfit==="vest")ids.push("pine");
  }else{
    if (coat) ids.push("plum","lining");
    if (c.outfit==="ensemble" || c.outfit==="vest") ids.push("pine","returns");
  }
  if (c.hair!=="waves") ids.push(coat?"braid":"braid-light");
  if (c.hair==="bow") ids.push(coat?"bow":"bow-light");
  return new Set([...ids,...toggles.filter(key=>c[key])]);
}
