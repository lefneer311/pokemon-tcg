import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {initial,choices,equipped,toggles,outfits,styles} from "./choices.mjs";
import {applyEyes,sizes,tilts} from "./eyes.mjs";
import {requireSupportMap} from "./support-map.mjs";
import {verify} from "./production.mjs";
import {validate} from "./geometry.mjs";

const read=name=>readFileSync(new URL("assets/noa/"+name,import.meta.url));
const p=JSON.parse(read("project.json"));
test("Noa uses the registered continuous doll and the revised native placements",async()=>{
  await verify(validate(p));
  requireSupportMap(p);
  assert.equal(p.doll.src.split(",")[1],read("doll.png").toString("base64"));
  for(const l of p.layers){
    const role=l.name.split(".")[2];
    assert.equal(l.src.split(",")[1],read(role+".png").toString("base64"),role);
  }
});
test("Noa choices are isolated and expressions remain mutually exclusive",()=>{
  const base=initial(p);
  const saved=JSON.parse(read("choices.json"));
  assert.equal(choices(p,saved).expression,"laugh");
  assert.throws(()=>choices(p,{...saved,expression:"other"}));
  assert.throws(()=>choices(p,{...base,catalog:"lark-r1/paint-r1"}));
  const available=new Set(p.layers.map(l=>l.name.split(".")[2]));
  const signatures=new Set();
  for(const expression of ["smile","laugh"])for(const outfit of outfits)for(const hair of styles){
    for(let i=0;i<2**toggles.length;i++){
      const flags=Object.fromEntries(toggles.map((k,b)=>[k,Boolean(i & (1<<b))]));
      const ids=equipped({...base,expression,outfit,hair,...flags});
      assert.equal(ids.has("laugh"),expression==="laugh");
      assert.equal(ids.has("mouth"),expression==="smile");
      for(const id of ids)assert(available.has(id),id);
      signatures.add([...ids].sort().join(","));
    }
  }
  assert.equal(signatures.size,768);
  for(const size of sizes)for(const angle of tilts){
    const eyes=applyEyes(p,size,angle).layers.filter(l=>l.name.includes(".eye-"));
    assert.deepEqual(eyes.map(l=>[l.x,l.y]),[[527,427],[724,427]]);
  }
  const {hashes}=JSON.parse(read("matrix.json"));
  assert.equal(new Set(hashes).size,signatures.size*sizes.length*tilts.length);
});
