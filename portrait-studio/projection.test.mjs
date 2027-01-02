import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {targets,registrationFor,inverse} from "./projection.mjs";

const model=JSON.parse(readFileSync(new URL("./assets/three-quarter/lark-r3/projection.json",import.meta.url)));

test("Blender contacts reproduce the camera projection in native pixels",()=>{
  const [a,b,c]=model.angles.map(v=>v*Math.PI/180);
  const rotate=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
  for(const [key,point] of Object.entries(model.points)){
    let [x,y,z]=point;
    [y,z]=rotate(-y,z,a);
    [z,x]=rotate(z,x,b);
    [x,y]=rotate(x,y,c);
    const [u,v,d]=model.image[key];
    assert.ok(Math.hypot(598+x-u,340-y-v,2000-z-d*100)<.003,key);
  }
});

test("both expressions keep every source contact and sampled orientation across eye settings",()=>{
  for(const expression of ["laugh","smile"])for(const size of [90,100,110])for(const tilt of [-5,0,10,15]){
    const state={expression,size,tilt},pins=targets(model,state);
    for(const role of ["mouth","eye-l","eye-r","glasses","nose","brow-l","brow-r"]){
      const {sample,source}=registrationFor(role,state,pins);
      const points=Object.keys(source).map(k=>pins[k]);
      for(const [key,[x,y]] of Object.entries(source)){
        const [u,v]=sample(...pins[key]);
        assert.ok(Math.hypot(x-u,y-v)<1e-6,key);
      }
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      for(let x=Math.min(...xs);x<=Math.max(...xs);x+=4)
        for(let y=Math.min(...ys);y<=Math.max(...ys);y+=4){
          const [a,b]=sample(x,y),[c,d]=sample(x+1,y),[e,f]=sample(x,y+1);
          assert.ok((c-a)*(f-b)>(e-a)*(d-b),role);
        }
    }
  }
});

test("coincident contacts cannot produce a fit",()=>{
  const pins={a:[0,0],b:[0,0],c:[1,1]};
  assert.throws(()=>inverse(pins,pins),/Degenerate/);
});
