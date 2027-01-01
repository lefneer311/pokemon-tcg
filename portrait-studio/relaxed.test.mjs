import { execFileSync } from "node:child_process";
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

test("pine crosses the ivory shoulder line on both sides", () => {
  const width = 1254;
  function alpha(path) {
    const file = new URL("./assets/front/relaxed/" + path, import.meta.url);
    return execFileSync("convert", [file.pathname, "-alpha", "extract", "-depth", "8", "gray:-"],
      { maxBuffer: width * width });
  }
  const shirt = alpha("shirt-r1/layer-000.png");
  for (const [start, end] of [[220, 380], [860, 1025]]) {
    const contacts = [];
    for (let x = start; x <= end; x++) {
      let i = x;
      while (i < shirt.length && shirt[i] < 245) i += width;
      assert.ok(i < shirt.length);
      for (let offset = -3; offset <= 1; offset++) contacts.push(i + offset * width);
    }
    // Check both the exposed knit and its actual outline after collar masking.
    for (const file of ["layer-001.png", "assembly.png"]) {
      const fitted = alpha("vest-r3/" + file);
      assert.ok(contacts.every(i => fitted[i] >= 245), file + " near x=" + start);
    }
    const prior = alpha("vest-r2/layer-001.png");
    assert.ok(contacts.some(i => prior[i] < 245));
  }
});

test("pine rear armhole bands stay behind both ivory sleeves", async () => {
  const root = new URL("./assets/front/relaxed/", import.meta.url);
  const project = JSON.parse(readFileSync(new URL("vest-r4/project.json", root)));
  await verify(validate(project));
  const [shirt, front, back] = project.layers;
  assert.equal(shirt.approval.revision, "ivory-r1");
  assert.equal(front.behind, false);
  assert.equal(back.behind, true);
  const rgba = path => execFileSync("convert", [
    new URL(path + ".png", root).pathname, "-depth", "8", "rgba:-",
  ], { maxBuffer: 8e6 });
  const rear = rgba("vest-r4/layer-002");
  const rim = rgba("vest-r4/layer-001");
  const plain = rgba("shirt-r1/assembly");
  const dressed = rgba("vest-r4/assembly");
  const old = rgba("vest-r3/assembly");
  for (const [x, y] of [[263,1000], [315,1100], [321,1150],
                         [1064,1100], [1074,1150], [1073,1200]]) {
    const i = (y * 1254 + x) * 4;
    assert.ok(rear[i + 3] >= 245);
    assert.equal(rim[i + 3], 0);
    for (let c = i; c < i + 3; c++)
      assert.ok(Math.abs(plain[c] - dressed[c]) <= 4);
    assert.ok(Math.abs(plain[i] - old[i]) > 50);
  }
});

test("plum coat preserves sealed garments and fills the far collar return", async () => {
  const root = new URL("./assets/front/relaxed/", import.meta.url);
  const read = path => readFileSync(new URL(path, root));
  const p = JSON.parse(read("coat-r1/project.json"));
  await verify(validate(p));
  assert.deepEqual(p.layers.slice(0, 3).map(l => l.approval.revision),
    ["ivory-r1", "pine-r4", "pine-back-r4"]);
  const [lining, front] = p.layers.slice(3);
  assert.equal(lining.behind, true);
  assert.equal(front.behind, false);
  const alpha = path => execFileSync("convert", [
    new URL(path, root).pathname, "-alpha", "extract", "-depth", "8", "gray:-",
  ], { maxBuffer: 1254 ** 2 });
  const outer = alpha("coat-r1/front.png");
  const sleeves = alpha("shirt-r1/layer-000.png");
  for (let i = 0; i < sleeves.length; i++) {
    const x = i % 1254;
    if ((x < 440 || x > 900) && sleeves[i] > 30 && outer[i] < 245)
      assert.fail("Exposed sleeve at " + i);
  }
  for (const file of ["assembly.png", "without-vest.png"]) {
    const stack = alpha("coat-r1/" + file);
    for (let y = 905; y < 1000; y++)
      for (let x = 750; x < 850; x++)
        assert.ok(stack[y * 1254 + x] >= 245);
  }
});

test("relaxed face omissions restore the approved coat only beneath their own features", async () => {
  const root = new URL("./assets/front/relaxed/", import.meta.url);
  const face = new URL("face-r1/", root);
  const p = JSON.parse(readFileSync(new URL("project.json", face)));
  await verify(validate(p));
  const raster = (name, format = "rgba") => execFileSync("convert", [
    new URL(name + ".png", face).pathname, "-depth", "8", format + ":-",
  ], { maxBuffer: 8e6 });
  const base = raster("../coat-r1/assembly");
  const full = raster("assembly");
  const owned = new Uint8Array(1254 ** 2);
  for (const [group, pieces] of Object.entries({
    eyes: ["eye-l", "eye-r"], brows: ["brow-l", "brow-r"],
    nose: ["nose"], mouth: ["mouth"],
  })) {
    const omitted = raster("no-" + group);
    const mask = new Uint8Array(owned.length);
    for (const piece of pieces) {
      const layer = raster(piece);
      let count = 0;
      for (let i = 0; i < owned.length; i++) {
        if (!layer[i * 4 + 3]) continue;
        assert.equal(owned[i], 0, piece + " overlaps another feature");
        mask[i] = owned[i] = 1;
        count++;
      }
      assert.ok(count > 100, piece);
    }
    assert.notDeepEqual(omitted, full);
    for (let i = 0; i < mask.length; i++) {
      const expected = mask[i] ? base : full;
      if (omitted.readUInt32LE(i * 4) !== expected.readUInt32LE(i * 4))
        assert.fail(group + " omission differs at pixel " + i);
    }
  }
  for (let i = 0; i < owned.length; i++)
    if (!owned[i] && full.readUInt32LE(i * 4) !== base.readUInt32LE(i * 4))
      assert.fail("Unexpected change outside the face at pixel " + i);
});
