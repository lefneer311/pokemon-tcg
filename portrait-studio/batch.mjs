// Write only to a new job directory. Krita runs with its own user profile.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {planes} from './coat.mjs';
import {fitted,outfits} from './neck.mjs';
const layers={...planes(true,true),...fitted(true,true)};
import {size,rgba,path,convert,frame} from './shirt.mjs';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const [dest,mode]=process.argv.slice(2);
assert(dest && (!mode || mode==='--krita'),'usage: node batch.mjs NEW_DIRECTORY [--krita]');
const dir=resolve(dest);
mkdirSync(dir);
const names=Object.keys(layers).map((name,i)=>(['7a','7b','8','9'][i-9]??(i-2))+'-'+name);
const files=names.map(n=>join(dir,n+'.bgra'));
for(const [i,plane] of Object.values(layers).entries()){
  assert.equal(plane.length,size*size*4);
  writeFileSync(files[i],convert([...frame,'rgba:-','bgra:-'],plane));
}
if(mode){
  execFileSync('bash',['tools/krita.sh',dir],{cwd,stdio:'inherit'});
  for(const [i,name] of names.entries()){
    assert(readFileSync(join(dir,name+'.check')).equals(readFileSync(files[i])),name+' pixel drift');
  }
  console.log('Krita verified all thirteen native layers.');
}
for(const [outfit,knit,outer,base] of outfits){
 for(const enabled of [false,true]){
  const name=enabled?'head-'+outfit:outfit;
  const id=enabled?'neck-'+outfit:base;
  const expected=rgba(path('mira-fixed-'+id));
  const active=Object.keys(enabled?fitted(knit,outer):planes(knit,outer)).map(key=>names[Object.keys(layers).indexOf(key)]);
  const raw=Buffer.concat(active.map(n=>readFileSync(join(dir,n+(mode?'.check':'.bgra')))));
  const out=join(dir,name+'.png');
  convert([...frame,'bgra:-','-background','none','-flatten','PNG32:'+out],raw);
  assert(rgba(out).equals(expected),name+' round trip');
}
}
execFileSync(process.env.STUDIO_PYTHON || 'python3',['-I','tools/inspect_fit.py',dir],{cwd,stdio:'inherit'});
