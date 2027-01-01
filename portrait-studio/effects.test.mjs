import test from "node:test";
import assert from "node:assert/strict";
import { grid, validMesh, warp, deform, applyMask } from "./effects.mjs";
const l = { width: 40, height: 40 };
const mesh = grid(l).with(12, { x: 25, y: 18 });
test("mesh rejects folds, compressed cells, moved boundaries and malformed pins", () => {
  assert.ok(validMesh(l, mesh));
  for (const bad of [
    mesh.slice(1),
    mesh.with(0, { x: 1, y: 0 }),
    mesh.with(12, { x: 31, y: 20 }),
    mesh.with(12, { x: 29.999, y: 20 }),
    mesh.with(12, { x: NaN, y: 10 }),
  ])
    assert.ok(!validMesh(l, bad));
});
test("pin and triangle interiors invert across all cells including diagonals", () => {
  const layer = { ...l, mesh };
  assert.deepEqual(warp(layer, { x: 20, y: 20 }), mesh[12]);
  for (let x = 0; x <= 40; x += 2)
    for (let y = 0; y <= 40; y += 2) {
      const q = warp(layer, warp(layer, { x, y }), true);
      assert.ok(Math.hypot(q.x - x, q.y - y) < 1e-8);
    }
});
test("inverse sampling moves pigment without cracks or transparent edge color bleed", () => {
  const data = new Uint8ClampedArray(40 * 40 * 4);
  for (let i = 0; i < 1600; i++) data.set([(i % 40) * 5, 0, 0, 255], i * 4);
  assert.deepEqual(deform({ ...l, mesh: grid(l) }, data), data);
  const result = deform({ ...l, mesh }, data);
  assert.ok(result.filter((_, i) => i % 4 === 3).every((v) => v === 255));
  assert.ok(Math.abs(result[(18 * 40 + 25) * 4] - 100) <= 3);
  for (let i = 0; i < 1600; i++)
    data.set(i % 40 < 20 ? [255, 0, 0, 0] : [0, 0, 255, 255], i * 4);
  assert.ok(
    deform({ ...l, mesh }, data).every((v, i) => i % 4 !== 0 || v === 0),
  );
});
test("visibility uses luminance times alpha and inversion preserves source coverage", () => {
  const original = new Uint8ClampedArray([5, 6, 7, 200, 8, 9, 10, 120]);
  const m = [255, 255, 255, 128, 255, 255, 255, 0];
  for (const invert of [false, true]) {
    const d = original.slice();
    applyMask(d, m, { invert });
    assert.deepEqual([...d], [5, 6, 7, 100, 8, 9, 10, invert ? 120 : 0]);
  }
});
test("dye preserves blacks, highlights, opacity and unselected pigment", () => {
  const d = new Uint8ClampedArray([
    0, 0, 0, 255, 128, 128, 128, 73, 255, 255, 255, 255, 22, 33, 44, 255,
  ]);
  const m = new Uint8ClampedArray(16).fill(255);
  m[15] = 0;
  applyMask(d, m, { color: "#00ff00" });
  assert.deepEqual(
    [...d],
    [0, 0, 0, 255, 1, 255, 1, 73, 255, 255, 255, 255, 22, 33, 44, 255],
  );
});
