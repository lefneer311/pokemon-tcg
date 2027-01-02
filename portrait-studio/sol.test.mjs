import {test} from "node:test";
import assert from "node:assert/strict";
import {solMap, solOption} from "./sol.mjs";
import {sizes, tilts} from "./eyes.mjs";

test("Sol fixes pupil pivots across styles, size and mirrored tilt",()=>{
  for(let eyes=0;eyes<4;eyes++)for(const size of sizes)for(const tilt of tilts){
    for(const side of [0,1]){
      const calls=[];
      const s={eyes,size,tilt,brows:eyes};
      for(const role of ["eye","brow"]){
        assert(solOption(null,role+(side?"-r":"-l"),s,side,(...args)=>calls.push(args)));
      }
      const [eye,brow]=calls;
      assert.deepEqual(eye[3],side?[712,459]:[504,459]);
      assert.equal(eye[6],side?-tilt:tilt);
      assert.equal(brow[3][0],eye[3][0]);
      assert(brow[3][1]<eye[3][1]-65);
    }
  }
});

test("Sol fits every earring at the same two lobe anchors",()=>{
  for(const ear of [0,1,2])for(const side of [0,1]){
    const calls=[];
    solOption(null,side?"right":"left",{ear},side,(...args)=>calls.push(args));
    assert.equal(calls.length,1);
    assert.deepEqual(calls[0][3],solMap.lobes[side]);
  }
});
