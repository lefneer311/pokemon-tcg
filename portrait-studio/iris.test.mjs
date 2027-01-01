import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {irisGuide,trimIris} from "./iris.mjs";

const load = rev => JSON.parse(readFileSync(new URL(
  "./assets/front/relaxed/dye-r"+rev+"/custom.json",import.meta.url)));
const pixels = m => execFileSync("convert",["png:-","-depth","8","rgba:-"],{
  input:Buffer.from(m.src.split(",")[1],"base64"),maxBuffer:8e6
});

test("only the two reviewed iris masks change, exactly once", async () => {
  const old = load(2), saved = load(3);
  const probes = [
    [[493,465],[511,467],[527,468],[517,486],[509,478],[517,501]],
    [[727,480],[746,478],[757,481],[744,499],[735,491],[744,514]]
  ];
  let count = 0;
  for (const [i,m] of old.palette.masks.entries()) {
    const guide = await irisGuide(m);
    if (!guide) continue;
    const next = saved.palette.masks[i];
    assert.equal(await irisGuide(next),undefined);
    const data = pixels(m);
    const samples = probes[count++].map(([x,y]) => 4*(y*m.width+x));
    assert.ok(samples.slice(0,3).some(j => data[j]>0));
    trimIris(data,m.width,guide);
    assert.ok(data.equals(pixels(next)));
    for (const j of samples.slice(0,-1)) assert.equal(data[j],0);
    assert.ok(data[samples.at(-1)]>160);
    m.src = next.src;
  }
  assert.equal(count,2);
  assert.ok(JSON.stringify(old)===JSON.stringify(saved));
});

test("saturated cyan changes both irises and leaves the upper lash lines intact", () => {
  const frame = name => execFileSync("convert",[
    new URL("./assets/front/relaxed/dye-r3/"+name+".png", import.meta.url).pathname,
    "-depth","8","rgba:-"
  ],{maxBuffer:8e6});
  const original = frame("original"), cyan = frame("cyan");
  let left = 0, right = 0;
  for (let i=0;i<original.length;i+=4) {
    if (original.readUInt32LE(i) === cyan.readUInt32LE(i)) continue;
    const x = i/4 % 1254, y = Math.floor(i/4/1254);
    assert.equal(original[i+3],cyan[i+3]);
    if (x>=487 && x<=543 && y>=473 && y<=510) left++;
    else if (x>=718 && x<=770 && y>=487 && y<=522) right++;
    else assert.fail("Stray iris color at "+x+","+y);
  }
  assert.ok(left > 1000 && right > 1000);
});
