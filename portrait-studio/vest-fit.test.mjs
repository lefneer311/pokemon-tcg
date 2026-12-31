import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {inspectVest} from './vest-fit.mjs';

function read(name){
  const file=new URL('./assets/front/mira/fixed/'+name+'.png',import.meta.url);
  return execFileSync('convert',[file.pathname,'-depth','8','rgba:-'],{maxBuffer:8e6});
}
test('previous knit fails button, placket, apex and far seam',()=>{
  assert.deepEqual(inspectVest(read('knit03')).sort(),['apex','button','chest','placket']);
});
test('new knit clears button and follows the placket and far seam',()=>{
  assert.deepEqual(inspectVest(read('knit08')),[]);
});
