import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {catalog,defaults} from '../catalog.mjs';

const load=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
export const rules=load('contracts.json'), defects=load('defects.json');
export const poses=['Laboratory',...Object.keys(defaults)].map(x=>x.toLowerCase());
export const materials=['skin','hair','iris','brows','frames','primary','secondary','accessory','metal'];
export const choices=Object.entries(catalog).flatMap(([key,[,...ids]])=>ids.filter(id=>id!=='None').map(id=>[key,id]));
assert.deepEqual(Object.keys(rules).sort(),Object.keys(catalog).sort());
assert.equal(new Set(choices.map(pair=>JSON.stringify(pair))).size,choices.length);
assert.equal(new Set(defects.map(row=>row[0])).size,defects.length);
for(const r of Object.values(rules))assert(r.anchors.length&&r.materials.every(m=>materials.includes(m))&&r.exclude.length);

export function zones({points:p,pose}){
 const ears=pose==='Left'?['R']:pose==='Right'?['L']:['L','R'];
 const names=Object.values(rules).flatMap(r=>r.anchors).flatMap(k=>k.endsWith('*')?ears.map(s=>k.replace('*',s)):[k]);
 for(const k of names)assert(p[k]?.length===2&&p[k].every(v=>Number.isFinite(v)&&v>=0&&v<1024),'Invalid anchor '+k);
 const box=(key,w,h)=>[p[key][0]-w,p[key][1]-h,w*2,h*2];
 return {eyes:['L','R'].map(s=>box('Pupil '+s,10,6)),pupils:['L','R'].map(s=>box('Pupil '+s,3,3)),
   brows:['L','R'].map(s=>box('Brow '+s,12,4)),mouth:[box('Mouth',12,5)]};
}
export function alpha(file){
 return execFileSync('convert',[file,'-alpha','extract','-depth','8','gray:-'],{maxBuffer:2**21});
}
export function intrusion(bytes,boxes){
 if(bytes.length!==1024**2)return true;
 for(const [x,y,w,h] of boxes)for(let j=Math.max(0,Math.floor(y));j<Math.min(1024,y+h);j++)
 for(let i=Math.max(0,Math.floor(x));i<Math.min(1024,x+w);i++)if(bytes[j*1024+i]>16)return true;
 return false;
}
export function checkLayer(file,key,regions){
 const data=alpha(file);
 return rules[key].exclude.filter(zone=>intrusion(data,regions[zone]));
}

// The skin mask also covers the bare head beneath removable features.
export function checkMask(file,material,regions){
 if(material==='skin')return [];
 const owners=Object.values(rules).filter(r=>r.materials.includes(material));
 assert(owners.length);
 const forbidden=Object.keys(regions).filter(zone=>owners.every(r=>r.exclude.includes(zone)));
 if(!forbidden.length)return [];
 const data=alpha(file);
 return forbidden.filter(zone=>intrusion(data,regions[zone]));
}
