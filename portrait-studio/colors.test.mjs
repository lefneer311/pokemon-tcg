import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validate} from "./geometry.mjs";
import {verify} from "./production.mjs";
import {binding, linked, pigment, hex, rgb, tint, link, resetPiece, presetColors} from "./colors.mjs";

const load = path => JSON.parse(readFileSync(new URL(
  "./assets/front/relaxed/"+path,import.meta.url)));

test("exact RGB and hex entry reject invalid or incomplete input", () => {
  assert.equal(rgb(["0","015",255]),"#000fff");
  assert.equal(hex("Fa080B"),"#fa080b");
  assert.equal(hex("#000000"),"#000000");
  for (const bad of ["","#123","12345678","-f0012","00000g"]) assert.throws(()=>hex(bad));
  for (const bad of ["",256,-1,"2.3","1e2"," 1"]) assert.throws(()=>rgb([0,bad,0]));
});

test("each material can leave its group, survive save, reset alone and rejoin", async () => {
  const p = await verify(validate(load("dye-r2/custom.json")));
  const previous = load("dye-r1/project.json");
  assert.ok(JSON.stringify(p.layers)===JSON.stringify(previous.layers));
  assert.ok(p.doll.src===previous.doll.src);
  const palette = p.palette;
  assert.equal(new Set(palette.masks.map(m=>m.name)).size,p.layers.length);
  assert.equal(palette.masks.length,33);
  for (const mask of palette.masks) {
    const original = {...palette,detached:{}};
    assert.ok(linked(original,mask));
    const group = tint(original,mask,"#c27291");
    const alone = link(group,mask,false);
    assert.equal(pigment(alone,mask),"#c27291");
    const custom = tint(alone,mask,"#111111");
    const saved = JSON.parse(JSON.stringify(custom.detached));
    assert.equal(saved[binding(mask)],"#111111");
    const reset = resetPiece(group,mask);
    assert.equal(pigment(reset,mask),null);
    for(const peer of palette.masks.filter(x=>x!==mask)) {
      assert.equal(pigment(custom,peer),pigment(group,peer));
      assert.equal(pigment(reset,peer),pigment(group,peer));
    }
    assert.equal(pigment(link(custom,mask,true),mask),"#c27291");
    const preset = presetColors(custom,palette.presets[0].colors);
    assert.ok(!linked(preset,mask));
    assert.equal(pigment(preset,mask),palette.presets[0].colors[mask.channel]);
  }
  const braid = palette.masks.find(m=>m.name.endsWith(".braid.png") && m.channel===0);
  assert.equal(pigment(palette,braid),"#ebaf59");
  assert.equal(palette.colors[0],"#8d3727");
  for (const detached of [{unknown:null},{[binding(braid)]:"red"},[],null]) {
    assert.throws(()=>validate({...p,palette:{...palette,detached}}));
  }
});
