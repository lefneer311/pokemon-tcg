import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {model,project} from './anatomy.mjs';

const read=path=>readFileSync(new URL('assets/three-quarter/'+path,import.meta.url));
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const distance=(a,b)=>Math.hypot(...delta(a,b));
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
test('construction replay and native silhouette references',()=>{
  assert.deepEqual(JSON.parse(read('lark-stage03/geometry.json')),JSON.parse(JSON.stringify(model)));
  assert.ok(distance(project(model.chin).slice(0,2),[423,679])<2);
  assert.ok(distance(project(model.ear).slice(0,2),[762,364])<2);
});
test('shared fixation, circular iris sections and spherical lids',()=>{
  const [far,near]=model.eyes;
  close(far.radius,near.radius);
  for(const eye of model.eyes){
    const {center,pole,radius,upper,lower,iris,pupil}=eye;
    const length=distance(center,model.target);
    const hit=center.map((v,i)=>v+(pole[i]-v)*length/radius);
    close(distance(hit,model.target),0);
    for(const point of [...upper,...lower,...iris,...pupil])close(distance(point,center),radius);
    for(const ring of [iris,pupil]){
      const depth=distance(ring[0],pole);
      for(const p of ring)close(distance(p,pole),depth);
    }
    const xs=iris.map(p=>project(p)[0]);
    assert.ok(Math.max(...xs)-Math.min(...xs)>38);
    for(let i=1;i<80;i++){
      assert.ok(project(upper[i])[1]<project(lower[i])[1]);
      assert.ok(project(upper[i])[2]>project(center)[2]);
      assert.ok(project(lower[i])[2]>project(center)[2]);
    }
  }
});
test('lips follow the same dental arc with stable corners and asymmetric projection',()=>{
  for(const [i,[x,,z]] of model.teeth.entries()){
    close(Math.hypot(x,z-122),model.archRadius);
    for(const [u,,w] of [model.upper[i],model.lower[i],model.open[i]]){
      close(Math.atan2(u,w-122),Math.atan2(x,z-122));
    }
  }
  for(const i of [0,80])assert.deepEqual(model.upper[i],model.open[i]);
  const [left,mid,right]=[0,40,80].map(i=>project(model.upper[i]));
  assert.ok(left[2]<mid[2]&&mid[2]<right[2]);
  assert.ok(mid[0]-left[0]<right[0]-mid[0]);
});
test('native diagnostic frames preserve the torso and contain no paint outside the face below the jaw',()=>{
  const {PNG}=createRequire(import.meta.url)('pngjs');
  const doll=PNG.sync.read(read('lark/doll.png'));
  for(const name of ['construction','contour','opening']){
    const frame=PNG.sync.read(read('lark-stage03/'+name+'.png'));
    assert.deepEqual([frame.width,frame.height],[1254,1254]);
    assert.ok(frame.data.subarray(700*1254*4).equals(doll.data.subarray(700*1254*4)));
  }
});
