import test from "node:test";
import assert from "node:assert/strict";
import { requireSupportMap } from "./support-map.mjs";

function fixture() {
  const points = [], paths = [];
  for (const side of ["L", "R"]) {
    const x = side === "L" ? 20 : 80;
    const anchors = ["Neck turn", "Trapezius", "Shoulder slope", "Clavicle hollow",
      "Clavicle crossing", "Clavicle", "Chest plane", "Lower chest"].map((name, i) =>
      ({name: name + " " + side, x, y: i * 10}));
    points.push(...anchors);
    for (const [i, part] of ["inner", "outer"].entries()) {
      paths.push({name: "Clavicle " + part + " " + side, kind: "curve",
        vertices: [{...anchors[3+i]}, {x:x+3,y:35+10*i}, {...anchors[4+i]}]});
    }
  }
  return {points, paths};
}

test("each support landmark and both halves of each clavicle are required", () => {
  assert.doesNotThrow(() => requireSupportMap(fixture()));
  for (const field of ["points","paths"]) {
    for (const i of fixture()[field].keys()) {
      const map = fixture();
      map[field].splice(i,1);
      assert.throws(() => requireSupportMap(map), /Missing/);
    }
  }
});

test("support map rejects collapsed points and disconnected curves", () => {
  const map = fixture();
  map.paths[3].vertices[2].x += 1;
  assert.doesNotThrow(() => requireSupportMap(map));
  map.paths[3].vertices[2].x += 1;
  assert.throws(() => requireSupportMap(map), /must meet Clavicle R/);
  const collapsed = fixture();
  collapsed.points[1].y = collapsed.points[0].y;
  assert.throws(() => requireSupportMap(collapsed), /Coincident/);
});
