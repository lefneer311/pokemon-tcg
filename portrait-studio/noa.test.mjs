import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {frameFits,initial,choices,equipped,toggles,outfits,styles} from "./choices.mjs";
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
      for (const fit of flags.glasses ? frameFits : [{}]) {
        const ids=equipped({...base,expression,outfit,hair,...flags,...fit});
        assert.equal(ids.has("laugh"),expression==="laugh");
        assert.equal(ids.has("mouth"),expression==="smile");
        for(const id of ids)assert(available.has(id),id);
        signatures.add([...ids].sort().join(","));
      }
    }
  }
  assert.equal(signatures.size,2688);
  for(const size of sizes)for(const angle of tilts){
    const eyes=applyEyes(p,size,angle).layers.filter(l=>l.name.includes(".eye-"));
    assert.deepEqual(eyes.map(l=>[l.x,l.y]),[[527,427],[724,427]]);
  }
  const {hashes}=JSON.parse(read("matrix.json"));
  assert.equal(new Set(hashes).size,signatures.size*sizes.length*tilts.length);
});

test("Noa frames keep five anatomical contacts across size and style changes",()=>{
  const base=initial(p);
  const {frame,frameSize,...legacy}=base;
  assert.deepEqual(choices(p,legacy),base);
  assert.throws(()=>choices(p,{...base,frameSize:105}));
  assert.throws(()=>choices(p,{...base,frame:"unknown"}));
  const contacts=["Bridge","Lens L","Lens R","Ear rest L","Ear rest R"]
    .map(name=>p.points.find(q=>q.name===name));
  const ids=new Set();
  for(const fit of frameFits){
    const c=choices(p,{...base,...fit});
    const [id]=[...equipped(c)].filter(k=>k.startsWith("glasses"));
    ids.add(id);
    const layer=p.layers.find(l=>l.name.split(".")[2]===id);
    assert.deepEqual(layer.contacts,contacts);
    assert(!equipped({...c,glasses:false}).has(id));
  }
  assert.equal(ids.size,6);
});
