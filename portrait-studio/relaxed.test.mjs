import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validate } from "./geometry.mjs";
import { registration, verify } from "./production.mjs";

test("relaxed-r1 freezes the approved native doll and every Gate 02 guide", async () => {
  const read = (path) =>
    readFileSync(new URL("./assets/front/relaxed/" + path, import.meta.url));
  const map = JSON.parse(read("map-r1/project.json"));
  const master = JSON.parse(read("library/templates/relaxed-r1.json"));
  await verify(validate(master));
  assert.deepEqual(master.template, {
    id: "relaxed-r1",
    sha256: "e9f4195f9eee4dc2ba2c7a3856a6e42d4bf248e071674ba1ef1fa8969a7b7eca",
  });
  assert.deepEqual(master.layers, []);
  assert.deepEqual(registration(master), registration(map));
  assert.equal(master.doll.src, "data:image/png;base64," + read("doll-r1/doll.png").toString("base64"));
  assert.equal(master.points.length, 54);
  for (const [kind, count] of [["curve", 48], ["polygon", 11]]) {
    const paths = master.paths.filter((path) => path.kind === kind);
    assert.equal(paths.length, count);
    const vertex = paths[0].vertices[0];
    vertex.x++;
    await assert.rejects(verify(master), /Changed template registration/);
    vertex.x--;
  }
  master.points[0].x++;
  await assert.rejects(verify(master), /Changed template registration/);
});

test("pine R2 reserves its collar stencil for the sealed ivory revision", async () => {
  const read = (name) => JSON.parse(readFileSync(
    new URL("./assets/front/relaxed/vest-r2/" + name + ".json", import.meta.url),
  ));
  const project = read("project");
  await verify(validate(project));
  const [shirt, vest] = project.layers;
  assert.equal(shirt.approval.revision, "ivory-r1");
  const cut = vest.masks[0];
  assert.equal(cut.whenApproved, shirt.approval.sha256);
  const cases = read("profile").combinations;
  const alone = cases.find(c => c.layers.length === 1 && c.layers[0] === vest.name);
  for (const x of [360, 852]) {
    assert.ok(alone.visible.some(t => t.region[0] === x && t.region[4] >= 245));
  }
  cut.whenApproved = "";
  assert.throws(() => validate(project));
});
