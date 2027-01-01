import {fileURLToPath} from "node:url";
import {execFileSync} from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {applyMask} from "./effects.mjs";
import {validate} from "./geometry.mjs";
import {verify} from "./production.mjs";

const source = path => JSON.parse(readFileSync(new URL(
  "./assets/front/relaxed/" + path + "/project.json", import.meta.url)));

test("removing the palette restores the exact approved desk project", async () => {
  const p = await verify(validate(source("dye-r1")));
  const {palette, ...base} = p;
  assert.ok(JSON.stringify(base) === JSON.stringify(source("chestnut-r6")));
  assert.ok(palette.colors.every(c => c === null));
  const channels = key => palette.masks.filter(m => m.name.endsWith("."+key+".png"))
    .map(m => palette.names[m.channel]).sort();
  for (const key of ["back","crown","fringe"]) assert.deepEqual(channels(key),["Hair"]);
  for (const key of ["braid","braid-light"]) assert.deepEqual(channels(key),["Hair","Ribbon"]);
  for (const key of ["eye-l","eye-r"]) assert.deepEqual(channels(key),["Iris"]);
  for (const key of ["nose","mouth"]) assert.deepEqual(channels(key),[]);
  assert.equal(new Set(palette.masks.map(m => m.channel)).size,palette.names.length);
});

test("reject stale masks, invalid pigments, duplicate channels and singular pivots", async () => {
  const p = source("dye-r1");
  const {masks, colors} = p.palette;
  const m = masks[0];
  p.palette.masks = [...masks,m];
  assert.throws(() => validate(p));
  p.palette.masks = masks;
  colors[0] = "red";
  assert.throws(() => validate(p));
  colors[0] = null;
  const pivot = m.pivot;
  m.pivot = 255;
  assert.throws(() => validate(p));
  m.pivot = pivot;
  m.owner = "stale";
  await assert.rejects(verify(p),/material source/);
});

test("extreme pigments preserve value order and alpha and leave unselected paint intact", () => {
  for(const pivot of [68,83,104,150,222]) for(const color of ["#000000","#ffffff","#00ffcc"]) {
    const data = new Uint8ClampedArray(256*4);
    const mask = new Uint8ClampedArray(data.length).fill(255);
    for(let i=0;i<256;i++) data.set([i,i,i,i],4*i);
    applyMask(data, mask, {color}, pivot);
    for(let i=1;i<256;i++) {
      for(let c=0;c<3;c++) assert.ok(data[4*i+c] >= data[4*i+c-4]);
      assert.equal(data[4*i+3],i);
    }
    const before = data.slice();
    applyMask(data, mask.fill(0), {color:"#ff4400"},pivot);
    assert.deepEqual(data,before);
  }
});

test("rear hair dye cannot bleed through the translucent face", () => {
  const {palette, doll} = source("dye-r1");
  const back = palette.masks.find(m => m.name === "studio.rear.back.png");
  const mask = decode(back,"-alpha","off");
  const alpha = decode(doll,"-alpha","extract");
  for (let i=0;i<mask.length;i++) {
    if (alpha[i] >= 240 && mask[i]) assert.fail("Tinted rear hair under doll at "+i);
  }
});

function decode(raster, ...options) {
  return execFileSync("convert",["png:-",...options,"-depth","8","gray:-"],{
    input:Buffer.from(raster.src.split(",")[1],"base64"),
    maxBuffer:raster.width*raster.height*2
  });
}

test("each wardrobe keeps its silhouette and central face across all five palettes", () => {
  const root = new URL("./assets/front/relaxed/dye-r1/", import.meta.url);
  const {palette} = source("dye-r1");
  for (const suffix of ["","-shirt","-vest"]) {
    const files = palette.presets.map(p => fileURLToPath(new URL(p.name+suffix+".png",root)));
    // One 8-bit alpha plane followed by a protected nose and mouth crop per render.
    const stride = 1254*1254+126*119*4;
    const samples = execFileSync("convert",files.flatMap(file => [
      "(",file,"-depth","8","-alpha","extract","-write","gray:-","+delete",")",
      "(",file,"-depth","8","-crop","126x119+560+579","+repage","-write","rgba:-","+delete",")"
    ]).concat("xc:black","null:"), {maxBuffer:stride*files.length+1});
    assert.equal(samples.length,stride*files.length);
    for (let i=1;i<files.length;i++)
      assert.ok(samples.subarray(0,stride).equals(samples.subarray(i*stride,(i+1)*stride)),files[i]);
  }
});
