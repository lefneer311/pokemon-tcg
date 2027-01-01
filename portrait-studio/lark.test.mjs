import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {initial, choices, equipped} from "./choices.mjs";
import {sizes, tilts, applyEyes} from "./eyes.mjs";
import {requireSupportMap} from "./support-map.mjs";
import {verify} from "./production.mjs";
import {validate} from "./geometry.mjs";

const read = name => readFileSync(new URL("./assets/three-quarter/lark/"+name,import.meta.url));
const bytes = read("project.json");
const project = JSON.parse(bytes);
const saved = JSON.parse(read("choices.json"));

test("Lark registration, component exports and final review agree",async()=>{
  await verify(validate(project));
  requireSupportMap(project);
  const report = JSON.parse(read("review.json"));
  assert.equal(report.project_sha256,createHash("sha256").update(bytes).digest("hex"));
  assert.equal(report.restored,true);
  assert.deepEqual(report.failures,[]);
  assert.equal(report.combinations.length,13);
  for (const layer of [project.doll,...project.layers]) {
    const file = layer===project.doll ? "doll.png" : layer.name.split(".")[2]+".png";
    assert.ok(Buffer.from(layer.src.split(",")[1],"base64").equals(read(file)),file);
  }
  for (const layer of project.layers)
    assert.ok(project.palette.masks.some(m=>m.name===layer.name),layer.name);
});

test("Lark choices keep light and coat fits separate across every eye preset",()=>{
  assert.equal(choices(project,saved).catalog,"lark-r1/paint-r1");
  assert.throws(()=>choices(project,{...saved,catalog:"relaxed-r1/dye-r3"}),/Incompatible/);
  assert.ok(equipped(saved).has("bow-light"));
  assert.ok(equipped(initial(project)).has("bow"));
  for(const size of sizes) for(const tilt of tilts){
    const fitted = applyEyes(project,size,tilt);
    assert.equal(fitted.doll,project.doll);
    const reset = applyEyes(fitted,100,0);
    for (let i=0;i<project.layers.length;i++) {
      const src = project.layers[i];
      if (!src.name.includes(".eye-")) assert.equal(fitted.layers[i],src);
      assert.equal(reset.layers[i].angle,src.angle);
      assert.equal(reset.layers[i].sx,src.sx);
    }
  }
});
