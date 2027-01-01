import test from "node:test";
import assert from "node:assert/strict";
import { verify, stamp, seal } from "./production.mjs";
import { grid, deform } from "./effects.mjs";

test("template pins registration and approvals preserve masks, contact rules and fit", async () => {
  const p = {
    doll: { width: 5, height: 5 },
    points: [{ x: 2, y: 2 }],
    paths: [{ name: "band" }],
    layers: [],
  };
  p.template = await stamp(p, "fixture");
  const l = {
    name: "part",
    locked: true,
    angle: 1,
    visible: true,
    masks: [{ color: "#ffffff" }],
    rules: [{ lo: 1, hi: 240 }],
  };
  l.approval = await seal(l, p.template, { revision: "test" });
  p.layers.push(l);
  l.visible = false;
  await verify(p);
  for (const mutate of [
    (q) => q.paths.pop(),
    (q) => q.points[0].y++,
    (q) => q.doll.height++,
    (q) => (q.template.id = "other"),
    (q) => (q.layers[0].locked = false),
    (q) => (q.layers[0].masks[0].color = "#000000"),
    (q) => q.layers[0].rules[0].lo++,
    (q) => q.layers[0].angle++,
    (q) => (q.layers[0].approval.revision = "wrong"),
  ]) {
    const q = structuredClone(p);
    mutate(q);
    await assert.rejects(verify(q));
  }
});
test("native-size single-pin deformation preserves untouched pixels and source bytes", () => {
  const layer = { width: 1254, height: 1254 };
  layer.mesh = grid(layer).with(12, { x: 690, y: 570 });
  const data = new Uint8ClampedArray(4 * 1254 * 1254).fill(255);
  for (let i = 0; i < data.length; i += 4) data[i] = ((i / 4) % 1254) % 255;
  const before = data.slice(),
    after = deform(layer, data);
  assert.deepEqual(before, data);
  assert.deepEqual(
    after.subarray(0, 4 * 1254 * 300),
    before.subarray(0, 4 * 1254 * 300),
  );
  assert.notEqual(
    after[4 * (570 * 1254 + 690)],
    before[4 * (570 * 1254 + 690)],
  );
});
