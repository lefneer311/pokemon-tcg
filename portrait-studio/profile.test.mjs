import test from "node:test";
import assert from "node:assert/strict";
import { runs, profile, validateMap } from "./profile.mjs";
const doll = { width: 8, height: 8, src: "data:image/png;base64,YWJj" };
const shape = (kind, points) => ({
  kind,
  name: "edge",
  vertices: points.map(([x, y]) => ({ x, y })),
});
const polygon = shape("polygon", [
  [0, 0],
  [6, 0],
  [6, 1],
  [1, 1],
  [1, 3],
  [0, 3],
]);
const layer = {
  name: "test",
  contacts: [{ name: "A", limit: 0 }],
  rules: [{ name: "edge", lo: 0, hi: 0 }],
  visible: true,
  behind: false,
};
const project = {
  doll,
  paths: [polygon],
  layers: [layer],
  points: [{ name: "A", x: 1, y: 1 }],
};
test("concave protected region has no bounding box spill", () => {
  assert.deepEqual(runs(polygon, doll), [
    [0, 0, 6, 1],
    [0, 1, 1, 1],
    [0, 2, 1, 1],
  ]);
  assert.deepEqual(
    runs({ ...polygon, vertices: polygon.vertices.toReversed() }, doll),
    runs(polygon, doll),
  );
});
test("quadratic follows its arc and clips boundary endpoints", () => {
  const rows = runs(
    shape("curve", [
      [0, 0],
      [4, 8],
      [8, 0],
    ]),
    doll,
  );
  assert.ok(rows.some(([x, y, w]) => y === 4 && x <= 4 && x + w > 4));
  assert.ok(rows.every(([x, y, w]) => x >= 0 && x + w <= 8 && y <= 4));
  assert.deepEqual(
    runs(
      shape("curve", [
        [0, 8],
        [4, 8],
        [8, 8],
      ]),
      doll,
    ),
    [[0, 7, 8, 1]],
  );
});
test("invalid contours and dangling assignments are rejected", () => {
  for (const path of [
    shape("polygon", [
      [1, 1],
      [4, 4],
      [1, 4],
      [4, 1],
    ]),
    shape("curve", [
      [1, 2],
      [8, 9],
      [3, 2],
    ]),
    shape("polygon", [
      [0, 0],
      [1, 1],
      [2, 2],
    ]),
  ])
    assert.throws(() => runs(path, doll));
  assert.throws(() => validateMap({ ...project, paths: [] }));
  assert.throws(() =>
    validateMap({
      ...project,
      layers: [{ ...layer, rules: [{ name: "edge", lo: 10, hi: 9 }] }],
    }),
  );
});
test("independent rules compile with exact contact limits and source digest", async () => {
  const other = {
    ...layer,
    name: "second",
    rules: [{ name: "edge", lo: 235, hi: 255 }],
  };
  const data = await profile({ ...project, layers: [layer, other] });
  assert.equal(
    data.doll_sha256,
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.equal(data.layers[0].limits_px.A, 0);
  assert.deepEqual(data.layers[0].regions[0], [0, 0, 6, 1, 0, 0]);
  assert.deepEqual(data.layers[1].regions[0], [0, 0, 6, 1, 235, 255]);
  await assert.rejects(profile({ ...project, layers: [layer, layer] }));
  await assert.rejects(
    profile({ ...project, layers: [{ ...layer, contacts: [] }] }),
  );
});
