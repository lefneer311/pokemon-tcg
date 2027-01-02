import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {verify} from "./production.mjs";
import {validate} from "./geometry.mjs";
import {renEquipped, outfits, initial} from "./choices.mjs";
import {sizes,tilts,applyEyes} from "./eyes.mjs";

const read = file => readFileSync(new URL("./assets/ren/"+file,import.meta.url));
const p = JSON.parse(read("project.json"));
const role = l => l.name.split(".")[2];

test("Ren registration and packed layers match the authoring PNGs", async () => {
  await verify(validate(p));
  const map = JSON.parse(read("map.json"));
  assert.deepEqual(p.points,map.points);
  assert.deepEqual(p.paths,map.paths);
  for (const l of [p.doll,...p.layers]) {
    const id = l===p.doll ? "doll" : role(l);
    assert.ok(read(id+".png").equals(Buffer.from(l.src.split(",")[1],"base64")),id);
  }
  const active = renEquipped({...initial(p),back:1,pin:true});
  assert.deepEqual(active,new Set(p.layers.filter(l=>l.visible).map(role)));
});

test("Ren controls select distinct registered stacks and the matrix covers each eye fit", () => {
  const keys = ["glasses","chain","left","right","pin"];
  const stacks = new Set();
  for (let mask=0;mask<32;mask++) for (const outfit of outfits)
    for (const lips of [0,1]) for (const front of [0,1]) for (const back of [0,1,2]) {
      const flags = Object.fromEntries(keys.map((k,i)=>[k,Boolean(mask & (1<<i))]));
      const ids = renEquipped({...flags,lips,front,back,outfit});
      const layers = p.layers.map(role).filter(id=>ids.has(id));
      assert.equal(layers.length,ids.size);
      stacks.add(layers.join("/"));
    }
  assert.equal(stacks.size,1536);
  for (const size of sizes) for (const tilt of tilts) applyEyes(p,size,tilt);
  const {hashes} = JSON.parse(read("matrix.json"));
  assert.equal(hashes.length,stacks.size*sizes.length*tilts.length);
  assert.equal(new Set(hashes).size,hashes.length);
});
