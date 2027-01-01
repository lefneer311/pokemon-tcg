import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {choices, initial, equipped, outfits, styles} from "./choices.mjs";
import {sizes,tilts} from "./eyes.mjs";
import {registration, orbits, expressions, eyeGeometry, irisWeight, contactPairs, normalize} from "./expression.mjs";

const read = path => JSON.parse(readFileSync(new URL("./assets/three-quarter/"+path,import.meta.url)));
const p=read("lark/project.json");

test("two coordinated expressions share both registered pupils for every fit",()=>{
  assert.equal(p.template.sha256,registration);
  for(const o of orbits){
    const pin=p.points.find(pt=>pt.name==="Pupil "+o.side.toUpperCase());
    for(const size of sizes)for(const tilt of tilts){
      const fits=Object.keys(expressions).map(expression=>eyeGeometry(o,{size,tilt,expression}));
      for(const fit of fits) {
        assert.deepEqual(fit.center,[pin.x,pin.y]);
        assert.ok(fit.arch[1]<pin.y && fit.lid[1]>pin.y);
        assert.ok(fit.corners[0][0]<pin.x && fit.corners[1][0]>pin.x);
      }
      assert.notEqual(fits[0].opening,fits[1].opening);
      assert.notDeepEqual(fits[0].cheek,fits[1].cheek);
    }
  }
});

test("study choices remain local to their revision",()=>{
  const study={...p,study:true}, saved=read("lark-r2/choices.json");
  assert.equal(choices(study,saved).expression,"smile");
  assert.throws(()=>choices(p,saved));
  assert.throws(()=>choices(study,initial(p)));
  for(const invalid of [{expression:"custom"},{shadows:null},{materials:1},{guides:true}])
    assert.throws(()=>choices(study,{...saved,...invalid}));
});

test("no unsupported garment, inactive braid or detached ribbon casts a shadow",()=>{
  for(const outfit of outfits)for(const hair of styles){
    const ids=equipped({...initial(p),outfit,hair,glasses:false});
    ids.add("skin");
    const pairs=contactPairs(ids);
    for(const {receiver,caster} of pairs) {
      assert.ok(ids.has(receiver)&&ids.has(caster));
      assert.notEqual(receiver,caster);
      assert.notEqual(caster,"glasses");
    }
    assert.equal(pairs.some(pair=>pair.caster.startsWith("braid")),hair!=="waves");
    assert.equal(pairs.some(pair=>pair.caster.startsWith("bow")),hair==="bow");
  }
});

test("ink, iris and transparent material boundaries",()=>{
  for(const rgb of [[42,33,30],[255,248,198],[34,34,30],[231,216,185]])
    assert.equal(irisWeight(...rgb),0);
  assert.equal(irisWeight(81,117,88),1);
  const src = new Uint8ClampedArray([20,30,40,0,40,30,244,128,150,150,150,255]);
  const a=src.slice(),b=src.slice();
  normalize(a,3,0,0,.9);
  normalize(b,3,0,0,.9);
  assert.deepEqual(a,b);
  assert.notDeepEqual(a,src);
  assert.deepEqual(a.slice(0,4),src.slice(0,4));
  assert.deepEqual(a.filter((_,i)=>i%4===3),src.filter((_,i)=>i%4===3));
});
