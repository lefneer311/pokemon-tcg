import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {inspectFit,miraShirt} from './fit.mjs';

const cwd=fileURLToPath(new URL('./assets/front/mira/',import.meta.url));
const load=file=>execFileSync('convert',[file,'-depth','8','rgba:-'],{cwd,maxBuffer:8e6});
const torso=load('wash/torso.png'),far=load('fixed/far.png');
const inspect=view=>inspectFit(view,torso,far,miraShirt);
// The rejected view is a negative fixture only. Never use it to make artwork.
const rejected=load("fixed/review.png");
const old=inspect(rejected);
const current=load('fixed/review-02.png');
for(const issue of ['rim','trapezius','lining','duplicate sleeve']){
  test('reject previous '+issue,()=>assert.ok(old[issue]));
}
test('current assembly clears all probes',()=>assert.deepEqual(inspect(current),{}));
test('catch an internal arm seam even when alpha is unchanged',()=>{
  const copy=Buffer.from(current);
  copy.fill(0,4*(1100*1254+1056),4*(1100*1254+1056)+3);
  assert.deepEqual(Object.keys(inspect(copy)),['duplicate sleeve']);
});
test('registration outside the two contacts is unchanged',()=>{
  const {width,height}=miraShirt;
  for(let y=0;y<height;y++){
    const start=y*width*4;
    const [left,right]=y>=650 && y<=905?[700,819]:y>=980?[940,1120]:[0,0];
    for(const [a,b] of [[0,left],[right,width]]){
      const lo=start+4*a,hi=start+4*b;
      assert(current.subarray(lo,hi).equals(rejected.subarray(lo,hi)),'drift at row '+y);
    }
  }
});
