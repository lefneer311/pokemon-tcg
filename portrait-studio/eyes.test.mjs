import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { project, validate } from "./geometry.mjs";
import { applyEyes, eyePair, sizes, tilts } from "./eyes.mjs";

function load(file) {
  return JSON.parse(readFileSync(new URL("./assets/front/relaxed/" + file, import.meta.url)));
}
const original = load("face-r1/project.json");

test("saved amber sizes rotate about fixed pupils without accumulating transforms", () => {
  for (const size of sizes) {
    let p = size === 100 ? original : load("eyes-r1/" + size + ".json");
    for (const { layer } of eyePair(p)) {
      assert.equal(layer.sx, size / 100);
      assert.equal(layer.angle, 0);
    }
    for (const tilt of tilts) {
      p = applyEyes(p, size, tilt);
      validate(p);
      for (const [i, { layer, pupil }] of eyePair(p).entries()) {
        const q = project(layer, pupil);
        assert.ok(Math.hypot(q.x - pupil.x, q.y - pupil.y) < 1e-8);
        assert.equal(layer.angle, i && tilt ? -tilt : tilt);
        assert.equal(layer.sy, size / 100);
      }
    }
    const reset = applyEyes(p, 100, 0);
    assert.ok(JSON.stringify(reset.layers) === JSON.stringify(applyEyes(original, 100, 0).layers));
  }
});

test("reject unsupported options and protect locked eyes", () => {
  assert.throws(() => applyEyes(original, 95, 0));
  assert.throws(() => applyEyes(original, 100, 3));
  assert.throws(() => applyEyes(original, 100, 5));
  assert.deepEqual(tilts, [-5, 0, 10, 15]);
  const p = applyEyes(original, 90, 15);
  eyePair(p)[1].layer.locked = true;
  assert.throws(() => applyEyes(p, 100, 0));
  assert.equal(eyePair(original)[0].layer.sx, 1);
});
