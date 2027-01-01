import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {measure} from "./expansion.mjs";

test("registered pilot coverage and unmeasured historical time",()=>{
  const output = execFileSync(process.execPath,[fileURLToPath(new URL("./expansion.mjs",import.meta.url))]);
  const report = output.toString().trim().split("\n").map(line=>JSON.parse(line)).find(r=>r.doll==="relaxed-r1");
  assert.equal(report.roles,22);
  assert.equal(report.complete,384);
  assert.equal(report.recordedMinutes,null);
});

test("partial doll tracks gaps, rework and open issues separately",()=>{
  const p = {template:{id:"test",sha256:"fixture"},layers:[]};
  const log = {doll:"test",registration:"fixture",sessions:[["pine",5],["pine",3]],
    defects:[["pine","open","example","Coverage"]]};
  const report = measure(p,log);
  assert.equal(report.complete,0);
  assert.equal(report.missing.length,22);
  assert.equal(report.minutes.pine,8);
  assert.equal(report.open.length,1);
  assert.throws(()=>measure(p,{...log,doll:"other"}),/registration/);
  assert.throws(()=>measure(p,{...log,sessions:[["pine",-1]]}),/session/);
  const layer = {name:"studio.front.pine.png"};
  assert.throws(()=>measure({...p,layers:[layer,layer]},log),/Ambiguous/);
  assert.throws(()=>measure({...p,layers:[{name:"studio.front.returns.png"}]},log),/depth/);
});
