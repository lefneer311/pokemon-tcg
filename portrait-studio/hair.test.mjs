import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const load = path => JSON.parse(readFileSync(new URL(
  "./assets/front/relaxed/" + path + "/project.json", import.meta.url)));
const p = load("chestnut-r1");
const parts = p.layers.slice(15);

test("removing hair exactly restores the approved Gate 08 project", () => {
  assert.ok(JSON.stringify({...p, layers:p.layers.slice(0,15)}) === JSON.stringify(load("gold-r1")));
  assert.deepEqual(parts.map(l => l.behind), [true,false,false,false,false]);
});

test("chestnut crown, fringe, braid and bow share painted joins", () => {
  const [back, crown, fringe, braid, bow] = parts.map(layer => {
    const alpha = execFileSync("convert", ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(layer.src.split(",")[1],"base64"), maxBuffer: 2e6
    });
    return (x,y) => alpha[y * layer.width + x];
  });
  for (const part of [back,crown,fringe]) assert.ok(part(581,162)>220);
  for (const part of [braid,bow]) assert.ok(part(895,1049)>220);
  for (const part of [crown,fringe,braid,bow]) {
    for (const {name,x,y} of p.points.filter(q => /Pupil|Piercing|Ear seat|Frame hinge/.test(q.name)))
      assert.equal(part(x,y),0,name);
  }
});

test("R2 fills both temples, lowers the open hairline and broadens the braid", () => {
  const next = load("chestnut-r2");
  const layers = next.layers.slice(12,17);
  const restored = [...next.layers.slice(0,12), ...next.layers.slice(17)];
  assert.ok(JSON.stringify({...next, layers:restored}) === JSON.stringify(load("gold-r1")));
  assert.deepEqual(layers.map(l => l.name), parts.map(l => l.name));
  function coverage(layer) {
    const alpha = execFileSync("convert", ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(layer.src.split(",")[1],"base64"), maxBuffer: 2e6
    });
    return (x,y,w=1,h=1) => {
      let count = 0;
      for (let j=y; j<y+h; j++)
        for (let i=x; i<x+w; i++) if (alpha[j*layer.width+i]>128) count++;
      return count;
    };
  }
  const crown = coverage(layers[1]);
  assert.ok(crown(365,360,55,90)>3500);
  assert.ok(crown(840,380,55,90)>3500);
  assert.equal(crown(638,245),1);
  assert.equal(crown(638,260),0);
  const braid = coverage(layers[3]);
  assert.ok(braid(700,800,400,200)>1.35*coverage(parts[3])(700,800,400,200));
  assert.ok(braid(931,1043) && coverage(layers[4])(931,1043));
});

test("R3 turns from the nape and hangs vertically below the shoulder", () => {
  const next = load("chestnut-r3");
  const previous = load("chestnut-r2");
  const withoutPlait = project => ({...project, layers:project.layers.filter(
    l => !/\.(braid|bow)\.png$/.test(l.name))});
  assert.ok(JSON.stringify(withoutPlait(next)) === JSON.stringify(withoutPlait(previous)));
  function mask(key) {
    const part = next.layers.find(l => l.name.endsWith("." + key + ".png"));
    return execFileSync("convert", ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(part.src.split(",")[1],"base64"), maxBuffer: 2e6
    });
  }
  const braid = mask("braid"), bow = mask("bow");
  const w = next.doll.width;
  function center(y) {
    const row = braid.subarray(y*w,(y+1)*w);
    return row.reduce((sum,a,x) => sum+a*x,0) / row.reduce((sum,a) => sum+a,0);
  }
  assert.ok(center(870)-center(690)>15);
  for (const y of [910,950,1000,1050,1100,1130]) assert.ok(Math.abs(center(y)-825)<18);
  assert.ok(braid.subarray(800*w,1000*w).filter(a=>a>128).length>30000);
  assert.ok(braid[1130*w+825]>220 && bow[1130*w+825]>220);
  assert.ok(braid.subarray(-w).some(a=>a>128));
  assert.ok(!bow.subarray(-w).some(Boolean));
});

test("fresh braid narrows into its wrap and opens into a loose tail without a bow", () => {
  const next = load("chestnut-r4");
  const base = load("chestnut-r2");
  const withoutBraid = project => ({...project, layers:project.layers.filter(
    l => !/\.(braid|bow)\.png$/.test(l.name))});
  assert.ok(JSON.stringify(withoutBraid(next)) === JSON.stringify(withoutBraid(base)));
  const width = next.doll.width;
  function alpha(key) {
    const l = next.layers.find(l => l.name.endsWith("." + key + ".png"));
    return execFileSync("convert", ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(l.src.split(",")[1],"base64"), maxBuffer: 2e6
    });
  }
  const braid = alpha("braid");
  const span = y => braid.subarray(y*width,(y+1)*width).filter(a => a>128).length;
  const sections = [770,805,900,1020,1065,1090].map(span);
  assert.ok(sections[0]>170 && sections.every((v,i) => !i || v < sections[i-1]));
  assert.ok(span(1090)>30 && span(1090)<50);
  assert.ok(span(1150)>span(1090)*2 && span(1200)>span(1150));
  const pin = 1090*width+836;
  assert.ok(braid[pin]>220 && alpha("bow")[pin]>220);
});

test("R5 retains the upper wrap and turns across the clavicle before the tie", () => {
  const next = load("chestnut-r5");
  const previous = load("chestnut-r4");
  const w = next.doll.width;
  const pixels = (project, key) => execFileSync("convert", ["png:-","-depth","8","rgba:-"], {
    input: Buffer.from(project.layers.find(l => l.name.endsWith("." + key + ".png")).src.split(",")[1],"base64"),
    maxBuffer: 8e6
  });
  const upper = data => data.subarray(0,760*w*4);
  const braid = pixels(next,"braid");
  assert.ok(upper(braid).equals(upper(pixels(previous,"braid"))));
  for (const [i,l] of next.layers.entries()) {
    if (!/\.(braid|bow)\.png$/.test(l.name))
      assert.ok(JSON.stringify(l) === JSON.stringify(previous.layers[i]), l.name);
  }
  function center(y) {
    let sum = 0, n = 0;
    for (let x=0; x<w; x++) {
      if (braid[(y*w+x)*4+3]>128) { sum+=x; n++; }
    }
    return sum/n;
  }
  assert.ok(center(920)<center(805)-10);
  assert.ok(center(1050)>center(920)+25);
  assert.ok(center(1120)>center(1050)+40);
  assert.ok(Math.abs(center(1120)-900)<5);
  const pin = (1120*w+900)*4+3;
  assert.ok(braid[pin]>220 && pixels(next,"bow")[pin]>220);
});

test("R6 routes the same root over two supports with separate bindings", () => {
  const p = load("chestnut-r6"), previous = load("chestnut-r5");
  const fixed = project => ({...project, layers:project.layers.filter(
    l => !/\.(braid|bow)(-light)?\.png$/.test(l.name))});
  assert.ok(JSON.stringify(fixed(p)) === JSON.stringify(fixed(previous)));
  const w = p.doll.width;
  const alpha = (project,key) => execFileSync("convert",
    ["png:-","-alpha","extract","-depth","8","gray:-"], {
      input: Buffer.from(project.layers.find(l => l.name.endsWith("."+key+".png")).src.split(",")[1],"base64"),
      maxBuffer: w*w*2
    });
  const root = alpha(previous,"braid").subarray(0,760*w);
  for (const [suffix,x,y] of [["",819,1127],["-light",873,1128]]) {
    const a = alpha(p,"braid"+suffix);
    assert.ok(root.equals(a.subarray(0,760*w)));
    const span = row => {
      const xs = [];
      for (let i=0;i<w;i++) if(a[row*w+i]>128) xs.push(i);
      return {left:xs[0], right:xs.at(-1), width:xs.length};
    };
    const neck = span(905), shoulder = span(980), crossing = span(1055);
    if (suffix) {
      assert.ok(neck.left<730 && neck.right>730);
      assert.ok(shoulder.left<804 && shoulder.right>804);
      assert.ok(crossing.left>shoulder.left+30);
    } else {
      assert.ok(neck.left>760 && shoulder.left>790);
      assert.ok(crossing.right<shoulder.right-35);
    }
    assert.ok(crossing.left<842 && crossing.right>842);
    assert.ok(a[y*w+x]>220 && alpha(p,"bow"+suffix)[y*w+x]>220);
    assert.ok(span(y).width<55 && span(1205).width>2*span(y).width);
  }
});

test("R6 review pairs each braid with its own bow and wardrobe", () => {
  const profile = JSON.parse(readFileSync(new URL(
    "./assets/front/relaxed/chestnut-r6/profile.json", import.meta.url)));
  const routes = new Set();
  for (const {layers} of profile.combinations) {
    const has = key => layers.includes("studio.front."+key+".png");
    const coat = has("plum");
    for (const suffix of ["","-light"]) {
      if (has("bow"+suffix)) assert.ok(has("braid"+suffix));
      if (!has("braid"+suffix)) continue;
      assert.equal(coat, suffix==="");
      routes.add(coat ? "coat" : has("pine") ? "vest" : has("ivory") ? "shirt" : "bare");
    }
  }
  assert.deepEqual(routes,new Set(["bare","shirt","vest","coat"]));
});

test("Gate 09 reviewed files retain their approved hashes", () => {
  const review = readFileSync(new URL("./reviews/relaxed-09f.md", import.meta.url),"utf8");
  const registry = JSON.parse(readFileSync(new URL("./assets.json", import.meta.url)));
  const pins = [...review.matchAll(/^\| (chestnut[26]-[\w-]+) \| ([a-f0-9]{64}) \|$/gm)];
  assert.equal(pins.length,24);
  for (const [,id,hash] of pins)
    assert.equal(registry.find(item => item.id === id)?.sha256,hash,id);
});
