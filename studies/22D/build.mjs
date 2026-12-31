import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {deflateSync} from 'node:zlib';
import {requireAnatomy} from '../../production/anatomy.mjs';
import register from '../19/register.cjs';
const root='trainers/woodland/',dir='studies/22D/',json=f=>JSON.parse(fs.readFileSync(root+f));
const digest=requireAnatomy(root,json('approval.json').foundationApproval);
const convert=(args,input)=>execFileSync('convert',args,{input,maxBuffer:8e6});
const raw=['-depth','8','rgba:-'];
const read=f=>convert([f,...raw]),base=read(root+'foundation/anatomy.png');
const original=register(root,json('stack.json'));
const take=name=>convert(['webp:-',...raw],Buffer.from(original[name].split(',')[1],'base64'));
const features=['far-brow','near-brow','far-eye','near-eye','nose','smile'];
const layers=Object.fromEntries(features.map(k=>[k,take(k)]));
const front=take('front-hair'),back=take('back-hair'),tie=read(root+'masks/accessory.png');
const cloth=take('outfit'),skin=take('head'),rear=read('studies/22C/rear.png');

const blank=()=>Buffer.alloc(base.length);
const order=['rear-hair','collar','anatomy','jacket',...features,'sweep','braid','wrap'];
for(const k of order)layers[k]??=blank();
layers.anatomy=base;
// Native paint is already antialiased against its original neighbours.
// Keep each sample's straight RGBA once. Preserve new underlying surfaces.
const finish=blank(),edge=blank();
for(let i=0;i<base.length;i+=4){
 const x=i/4%1024,y=i>>12;
 const put=(name,src)=>layers[name].writeUInt32LE(src.readUInt32LE(i),i);
 // Restore the uncovered garment beneath the original plait.
 if(cloth[i+3]&&!skin[i+3])put(rear[i+3]?'collar':'jacket',cloth);
 if(back[i+3]||front[i+3]){
   const src=front[i+3]?front:back;
   if(tie[i+3]&&y>850)put('wrap',src);
   else if(x>620&&y>514)put('braid',src);
   else if(!base[i+3]&&!cloth[i+3])put('rear-hair',src);
   else put('sweep',src);
 }
 if(features.some(k=>layers[k][i+3])||front[i+3]||back[i+3])continue;
 if(skin[i+3]){
   // Signed, reversible pigment differences for exposed skin only.
   for(let c=0;c<4;c++)finish[i+c]=skin[i+c]-base[i+c];
 }else if(!cloth[i+3]&&base[i+3])edge[i+3]=255;
}
layers['clean-front']=read('studies/22C/front.png');
layers['clean-rear']=rear;
layers.finish=finish;layers.edge=edge;
fs.mkdirSync(dir+'layers',{recursive:true});
const assets={};
for(const [k,data] of Object.entries(layers)){
 if(!data.some(Boolean))throw Error('Empty '+k);
 if(k!=='anatomy')convert(['-size','1024x1024',...raw,'-strip','PNG32:'+dir+'layers/'+k+'.png'],data);
 assets[k]=deflateSync(data,{level:9}).toString('base64')
}
fs.writeFileSync(dir+'stack.json',JSON.stringify({digest,order,anatomy:root+'foundation/anatomy.png',skinDelta:'finish',silhouette:'edge'},null,2)+'\n');
const scene=fs.readFileSync('avatars/backgrounds/woodland.webp','base64');
const template=fs.readFileSync(dir+'studio.html','utf8');
fs.writeFileSync('previews/woodland-22DE.html',template.replace('/*DATA*/',()=>JSON.stringify({scene,assets,order})));
