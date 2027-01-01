import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {measure} from "./support.mjs";

const read = name => JSON.parse(readFileSync(new URL("./assets/front/relaxed/"+name+".json",import.meta.url)));
test("proposed clavicle extension connects the frozen curve to its lateral landmark",()=>{
  const map=read("map-r1/project");
  const guide=read("support-r1/guide");
  const curve=map.paths.find(p=>p.name==="Clavicle R");
  const end=map.points.find(p=>p.name==="Clavicle R");
  const xy=({x,y})=>[x,y];
  assert.deepEqual(guide.clavicleExtension[0],xy(curve.vertices.at(-1)));
  assert.deepEqual(guide.clavicleExtension.at(-1),xy(end));
});
test("R5 silhouette diagnostics reproduce the recorded wardrobe differences",()=>{
  const rows=measure();
  assert.deepEqual(rows,read("support-r1/sections"));
  const exit=rows.find(r=>r.y===905);
  assert.equal(exit.overlap.bare,0);
  assert.equal(exit.overlap.coat,100);
});
