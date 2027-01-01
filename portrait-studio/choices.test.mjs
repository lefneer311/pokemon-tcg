import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {initial, choices, equipped, styles, outfits, toggles} from "./choices.mjs";
import {sizes, tilts} from "./eyes.mjs";

const file = name => readFileSync(new URL("./assets/front/relaxed/"+name,import.meta.url));
const source = file("dye-r3/custom.json");
const project = JSON.parse(source);
const base = initial(project);

test("player choices reference the approved project and contain no paint or transforms",()=>{
  assert.equal(createHash("sha256").update(source).digest("hex"),
    "6021932228dda93934a9ddee909d7e8a2104857b1c8efc148117eacdd6cd9ef2");
  const sample = JSON.parse(file("player-r1/choices.json"));
  assert.deepEqual(choices(project,sample),sample);
  assert.ok(JSON.stringify(base).length<65536);
  for (const bad of [{version:2},{catalog:"old"},{scene:"url"},{size:99},{tilt:5},
    {hair:"none"},{outfit:"bare"},{chain:0},{colors:[]},{detached:{fake:null}},{layers:[]}])
    assert.throws(()=>choices(project,{...base,...bad}),/Incompatible/);
});

test("all player combinations select registered parts with matching wardrobe fits",()=>{
  const parts = new Set(project.layers.map(l=>l.name.split(".")[2]));
  const seen = new Set();
  for (const outfit of outfits) for (const hair of styles)
    for (let bits=0;bits<2**toggles.length;bits++) {
      const flags = Object.fromEntries(toggles.map((key,i)=>[key,!!(bits & (1<<i))]));
      const input = {...base,outfit,hair,...flags};
      for (const size of sizes) for (const tilt of tilts) choices(project,{...input,size,tilt});
      const ids = equipped(input);
      for (const id of ids) seen.add(id);
      for (const key of toggles) assert.equal(ids.has(key),flags[key]);
      const coat = ["coat","ensemble"].includes(outfit);
      for (const id of ["plum","lining"]) assert.equal(ids.has(id),coat);
      for (const id of ["pine","returns"]) assert.equal(ids.has(id),["vest","ensemble"].includes(outfit));
      for (const suffix of ["","-light"]) {
        assert.equal(ids.has("braid"+suffix),hair!=="waves" && coat===!suffix);
        assert.equal(ids.has("bow"+suffix),hair==="bow" && coat===!suffix);
      }
    }
  assert.deepEqual(seen,parts);
});
