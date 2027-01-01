import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { applyEyes } from "./eyes.mjs";

const root = new URL("./assets/front/relaxed/", import.meta.url);
const load = path => JSON.parse(readFileSync(new URL(path, root)));
const p = load("gold-r1/project.json");

test("removing accessories restores the approved stack for every eye option", () => {
  const face = load("face-r1/project.json");
  const stripped = { ...p, layers: p.layers.slice(1, 12) };
  for (const size of [90, 100, 110]) {
    for (const tilt of [-5, 0, 10, 15]) {
      assert.ok(JSON.stringify(applyEyes(stripped, size, tilt)) ===
        JSON.stringify(applyEyes(face, size, tilt)));
    }
  }
});

test("paint covers accessory anchors and leaves both pupils clear", () => {
  for (const i of [0, 12, 13, 14]) {
    const layer = p.layers[i];
    const png = Buffer.from(layer.src.split(",")[1], "base64");
    const alpha = execFileSync("convert", ["png:-", "-alpha", "extract", "-depth", "8", "gray:-"],
      { input: png, maxBuffer: 2e6 });
    const at = ({ x, y }) => alpha[y * layer.width + x];
    for (const point of layer.contacts) {
      // The saddle sits just below the nasal landmark. Check its top edge.
      const offset = point.name === "Bridge" ? 2 : 0;
      assert.ok(at({ ...point, y: point.y + offset }) > 64, point.name);
    }
    for (const point of p.points.filter(q => q.name.startsWith("Pupil ")))
      assert.equal(at(point), 0);
  }
});
