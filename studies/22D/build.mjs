import {createHash} from 'node:crypto';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {deflateSync} from 'node:zlib';
import {requireAnatomy} from '../../production/anatomy.mjs';
import {slots,validate} from './contract.mjs';
const root='trainers/woodland/',dir='studies/22D/';
const digest=requireAnatomy(root,JSON.parse(fs.readFileSync(root+'approval.json')).foundationApproval);
const sources=JSON.parse(fs.readFileSync(dir+'sources.json'));
const assets={},pending=[];
for(const [id,path] of Object.entries(slots)){
 if(!path){pending.push(id);continue}
 const record=sources[id];
 if(!record?.origin || record.path!==path || record.sha256!==createHash("sha256").update(fs.readFileSync(path)).digest("hex"))throw Error("Unreviewed source "+id);
 if(["far-brow","near-brow","sweep","braid","rear-hair","wrap"].includes(id)&& (record.origin!=="independent"||!record.evidence||!fs.existsSync(record.evidence)))throw Error("Missing independent source evidence "+id);
 if(execFileSync('identify',['-format','%wx%h',path]).toString()!=='1024x1024')throw Error(path);
 const data=execFileSync('convert',[path,'-depth','8','rgba:-'],{maxBuffer:5e6});
 validate(id,data);
 assets[id]=deflateSync(data,{level:9}).toString('base64');
}
const order=Object.keys(assets);
fs.writeFileSync(dir+'stack.json',JSON.stringify({digest,slots,order,pending},null,2)+'\n');
const scene=fs.readFileSync('avatars/backgrounds/woodland.webp','base64');
const template=fs.readFileSync(dir+'studio.html','utf8');
fs.writeFileSync('previews/woodland-22DE.html',template.replace('/*DATA*/',()=>JSON.stringify({scene,assets,order,pending})));
console.log('Diagnostic only. Pending',pending);
