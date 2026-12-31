import {requireAnatomy} from './anatomy.mjs';
import {pack} from '../quality/package.mjs';
import {zones,checkLayer,checkMask,materials} from "../quality/contracts.mjs";
import {readFileSync,existsSync,lstatSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {catalog} from '../catalog.mjs';

const [, ,id,mode='--audit']=process.argv;
if(!/^[a-z][a-z0-9-]*$/.test(id||'')||!['--ci','--audit','--review','--release','--package','--promote'].includes(mode))throw Error('Expected trainer ID and audit, review, release package or promote flag');
const root='trainers/'+id+'/';
if(!lstatSync(root).isDirectory())throw Error(root);
const files=new Set(),issues=[];
const sha=b=>createHash('sha256').update(b).digest('hex');
function path(name){
 if(!/^[a-zA-Z0-9 ._-]+(\/[a-zA-Z0-9 ._-]+)*$/.test(name)||name.includes('..'))throw Error('Invalid asset path');
 let p=root;
 for(const part of name.split('/')){
   p+=part;
   if(existsSync(p)&&lstatSync(p).isSymbolicLink())throw Error('No symbolic links');
   p+='/';
 }
 return root+name;
}
function file(name){
 const p=path(name);
 if(!existsSync(p)||!lstatSync(p).isFile()||!lstatSync(p).size){issues.push(name);return}
 files.add(name);return readFileSync(p);
}
const json=n=>JSON.parse(file(n)||'{}');
const record=JSON.parse(readFileSync(root+'approval.json'));
const sign=(s,hash)=>s?.digest===hash&&s.approved===true&&['by','date','evidence'].every(k=>typeof s[k]==='string'&&s[k].trim());
const run=(cmd,args)=>execFileSync(cmd,args,{maxBuffer:16e6});
function image(name,plate=true,size=1024){
 const bytes=file(name);if(!bytes)return;
 const info=run('identify',['-format','%wx%h %A %[fx:minima.a] %[fx:maxima.a]',path(name)]).toString().split(' ');
 if(info[0]!==size+'x'+size||plate&&(!['blend','true'].includes(info[1].toLowerCase())||+info[2]!==0||+info[3]!==1))issues.push('invalid dimensions or alpha '+name);
 return bytes;
}
let start=0,blocked=false;
function stage(name){
 const errors=issues.slice(start);start=issues.length;
 console.log(name+' · '+(errors.length?'BLOCKED '+errors.slice(0,4).join(', ')+(errors.length>4?' and '+(errors.length-4)+' more':''):blocked?'pending earlier gates':'PASS'));
 blocked||=!!errors.length;
}
const master='master/portrait.webp',hash=sha(image(master)||'');
if(hash!==record.masterSHA256)issues.push('master digest');
stage('A Master painting');
if(!sign(record.masterApproval,hash))issues.push('explicit approval of '+hash);
stage('Master approved');
const {points={},size,pose}=json('landmarks.json');
if(size!==1024||!['Left','Right','Forward'].includes(pose))issues.push('registration frame');
const sides=['L','R'],paired='Pupil|Inner|Outer|Lid top|Lid bottom|Brow|Brow start|Brow end|Nostril|Lip|Temple|Jaw|Chin edge|Neck|Neck base|Shoulder|Brim'.split('|');
const ears=pose==='Forward'?sides:pose==='Left'?['R']:['L'];
const expected=['Crown','Hairline','Bridge','Nose tip','Mouth','Lip top','Lip bottom','Chin','Clavicle',...paired.flatMap(n=>sides.map(s=>n+' '+s)),...ears.flatMap(s=>['Ear top','Helix','Tragus','Lobe','Piercing'].map(n=>n+' '+s))];
for(const k of expected){
 const p=points[k];
 if(!Array.isArray(p)||p.length!==2||!p.every(x=>Number.isFinite(x)&&x>=0&&x<1024))issues.push(k);
}
if(points['Pupil L']?.[0]>=points['Pupil R']?.[0])issues.push('eye order');
image('calibration/overlay.png',false);
stage('B Anatomical registration');
const stack=json('stack.json');
const independent=Array.isArray(stack)&&stack.includes('foundation/anatomy.png');
const foundation=independent?['foundation/anatomy.png']:['foundation/head.png','foundation/outfit.png'];
if(independent){
 file('foundation/anatomy.json');
 try{ requireAnatomy(root,record.foundationApproval) }catch(e){ issues.push(e.message) }
}
foundation.forEach(n=>image(n));
stage(independent?'C Underpainting':'C Legacy foundation');
const required=[...foundation,...['near-eye','far-eye','near-brow','far-brow','nose','smile','front-hair','back-hair'].map(n=>'layers/'+n+'.png')];
if(!Array.isArray(stack)||new Set(stack).size!==stack.length||required.some(n=>!stack.includes(n)))issues.push('incomplete layer order');
if(Array.isArray(stack))for(const n of stack){
 if(!/^(layers|foundation)\/[a-z0-9-]+\.png$/.test(n))throw Error('Invalid layer '+n);
 if(!foundation.includes(n))image(n);
}
stage('D Original layers');
// Audit the reconstruction independently of the human approval record.
if(independent){
 const sources=json('validation/sources.json');
 for(const key of ['head','outfit'])if(stack.includes('foundation/'+key+'.png'))issues.push('Legacy '+key);
 for(const n of stack){
   if(n==='foundation/anatomy.png')continue;
   const item=sources[n];
   if(!files.has(n)||item?.origin!=='independent'||item.sha256!==sha(readFileSync(path(n)))||
      !item.evidence?.startsWith('validation/')||!file(item.evidence))issues.push('Missing independent evidence '+n);
 }
 if(stack.indexOf('layers/back-hair.png')>stack.indexOf('foundation/anatomy.png')||
    stack.indexOf('layers/front-hair.png')<stack.indexOf('foundation/anatomy.png'))issues.push('Hair depth');
 if(!stack.some(n=>/^layers\/jacket[a-z0-9-]*\.png$/.test(n)&&stack.indexOf(n)>stack.indexOf('foundation/anatomy.png')))issues.push('Missing independent jacket');
 image('validation/hair-only.png',false);
 image('validation/brows-only.png',false);
 const proof=json('validation/isolation.json');
 if(proof.stackSHA256!==sha(readFileSync(path('stack.json')))||proof.changedProtectedPixels!==0||
    !Array.isArray(proof.protectedAreas)||!proof.protectedAreas.length||
    !Array.isArray(proof.omissions)||stack.some(n=>n!=='foundation/anatomy.png'&&!proof.omissions.includes(n)))issues.push('Missing or failed isolation checks');
}else if(Array.isArray(stack)&&stack.length&&files.has(master)&&required.every(n=>stack.includes(n))&&stack.every(n=>files.has(n))){
 // WebP may store arbitrary RGB in fully transparent texels. Compare every alpha
 // and all nonzero-alpha RGB, including the antialiased silhouette.
 const rgba=args=>run('convert',[...args,'-background','black','-alpha','background','-depth','8','rgba:-']);
 if(!rgba(stack.map(path).concat(['-background','none','-layers','flatten'])).equals(rgba([path(master)])))issues.push('RGBA mismatch');
}else issues.push('missing reconstruction inputs');
if(!independent)issues.push('Legacy stack lacks independent anatomy and isolation evidence');
stage(independent?'E Independent evidence':'E Legacy reference only');
let regions;try{regions=zones({points,pose})}catch(e){issues.push(e.message)}
for(const n of materials){
 const fileName="masks/"+n+".png";
 if(image(fileName)&&regions){
   const bad=checkMask(path(fileName),n,regions);
   if(bad.length)issues.push(fileName+" overlaps "+bad.join(","));
 }
}
const alternatives=json('alternatives.json');
for(const [k,[,...choices]] of Object.entries(catalog))for(const v of choices){
 if(v==='None')continue;
 const n=alternatives[k]?.[v];
 if(typeof n!=='string'||!n.startsWith('layers/')||!n.endsWith('.png'))issues.push(k+'/'+v);
 else if(image(n)&&regions){const bad=checkLayer(path(n),k,regions);if(bad.length)issues.push(k+'/'+v+' overlaps '+bad.join(','));}
}
stage('F Alternate artwork and masks');
for(const n of ['assembly','clear','mirror','stress','reverse','removals','hair','outfit','hat','glasses','npc','versus','thumbnail'])image('validation/'+n+'.png',false,n==='thumbnail'?96:n==='removals'?1200:1024);
file('validation/review.md');
stage('Review evidence');
const digest=sha(JSON.stringify([...files].sort().map(n=>[n,sha(readFileSync(path(n)))])));
const reviewable=!blocked;
if(mode==='--ci'&&issues.some(s=>/RGBA mismatch|master digest|invalid dimensions|eye order|registration frame| overlaps |Invalid anchor/.test(s)))process.exitCode=1;
if(reviewable)console.log('Candidate '+digest);
if(!sign(record.visualReview,digest))issues.push('visual review');
stage('Visual acceptance');
if(!sign(record.userApproval,digest))issues.push('user approval');
stage('User approval');
if(mode==='--review'&&!reviewable||['--release','--package','--promote'].includes(mode)&&blocked)process.exitCode=1;
if(!blocked){
 console.log('Production ready');
 if(mode==='--package')pack(id,digest,[...files,'approval.json'].filter(n=>!/^(validation|master|calibration)\//.test(n)),root,'reports/packages');
 if(mode==='--promote'){
   const out='avatars/approved/'+id+'/'+digest+'/';
   if(existsSync(out))throw Error("Release path already exists");
   for(const n of [...files,'approval.json']){
     if(n.startsWith('validation/')||n.startsWith('master/')||n.startsWith('calibration/'))continue;
     mkdirSync(out+n.slice(0,n.lastIndexOf('/')+1),{recursive:true});
     copyFileSync(path(n),out+n);
   }
   writeFileSync(out+'READY',digest);
 }
}
