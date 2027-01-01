import test from "node:test";
import assert from "node:assert/strict";
import {
  placement,
  project,
  local,
  pivot,
  align,
  validate,
} from "./geometry.mjs";

function close(p, q) {
  assert(Math.hypot(p.x - q.x, p.y - q.y) < 1e-8);
}
test("native identity and clockwise rotation in screen coordinates", () => {
  const l = placement(80, 40);
  close(project(l, { x: 0, y: 0 }), { x: 0, y: 0 });
  close(project({ ...l, angle: 90, sx: 2, sy: 3 }, { x: 41, y: 21 }), {
    x: 37,
    y: 22,
  });
});
test("pivot changes preserve a rotated, nonuniformly scaled draft", () => {
  const l = { ...placement(80, 40), x: 13, y: -10, sx: 0.4, sy: 3, angle: 37 };
  const changed = pivot(l, { x: 8, y: 9 });
  for (const p of [
    { x: 0, y: 0 },
    { x: 80, y: 40 },
    { x: 40, y: 0 },
  ]) {
    close(project(l, p), project(changed, p));
    close(local(l, project(l, p)), p);
  }
  close(project({ ...changed, angle: 145 }, { x: changed.px, y: changed.py }), {
    x: 8,
    y: 9,
  });
});
test("two-point solve matches both contacts and rejects coincident points", () => {
  const a = { x: 15, y: 15 },
    b = { x: 25, y: 15 },
    u = { x: 75, y: 60 },
    v = { x: 45, y: 100 };
  const fit = align([a, b], [u, v]);
  close(project(fit, a), u);
  close(project(fit, b), v);
  assert.equal(fit.sx, 5);
  assert.equal(fit.sy, 5);
  assert.throws(() => align([a, a], [u, v]));
  assert.throws(() => align([a, b], [v, v]));
});
test("reject external sources and unsupported schema before decoding", () => {
  const doll = {
    name: "test",
    src: "https://example.org/data.png",
    width: 8,
    height: 8,
  };
  assert.throws(() => validate({ version: 1, doll, points: [], layers: [] }));
  assert.throws(() => validate({ version: 2 }));
});
