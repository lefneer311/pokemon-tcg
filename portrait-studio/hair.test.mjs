import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const load = path => JSON.parse(readFileSync(new URL(
  "./assets/front/relaxed/" + path + "/project.json", import.meta.url)));
const p = load("chestnut-r1");
const parts = p.layers.slice(15);

test("removing hair exactly restores the approved Gate 08 project", () => {
  assert.ok(JSON.stringify({...p, layers:p.layers.slice(0,15)}) === JSON.stringify(load("gold-r1")));
  assert.deepEqual(parts.map(l => l.behind), [true,false,false,false,false]);
});

test("chestnut crown, fringe, braid and bow share painted joins", () => {
  const [back, crown, fringe, braid, bow] = parts.map(layer => {
    const alpha = execFileSync("convert", ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(layer.src.split(",")[1],"base64"), maxBuffer: 2e6
    });
    return (x,y) => alpha[y * layer.width + x];
  });
  for (const part of [back,crown,fringe]) assert.ok(part(581,162)>220);
  for (const part of [braid,bow]) assert.ok(part(895,1049)>220);
  for (const part of [crown,fringe,braid,bow]) {
    for (const {name,x,y} of p.points.filter(q => /Pupil|Piercing|Ear seat|Frame hinge/.test(q.name)))
      assert.equal(part(x,y),0,name);
  }
});
