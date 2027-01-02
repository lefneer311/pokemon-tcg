// Import only a trusted painted-avatar checkout. Keep PNG payloads byte-exact.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

if(!process.argv[2]) throw Error('Supply the portrait-studio source directory');
const source=resolve(process.argv[2]);
const target=resolve(import.meta.dirname,'../public/studio');
const {sheetsById}=await import(pathToFileURL(join(source,'atelier-sheets.mjs')));
const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:source,encoding:'utf8'}).trim();
const read=name=>readFileSync(join(source,'assets',name));
const save=(name,value)=>writeFileSync(join(target,name),JSON.stringify(value,null,2)+'\n');
mkdirSync(join(target,'paint'),{recursive:true});
function png(bytes){
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const name='paint/'+createHash('sha256').update(bytes).digest('hex')+'.png';
  const path=join(target,name);
  if(existsSync(path)) assert(readFileSync(path).equals(bytes));
  else writeFileSync(path,bytes);
  return name;
}
const projects={noa:'noa/project',ren:'ren/project',lark:'three-quarter/lark/project',pilot:'front/relaxed/dye-r3/custom'};
for(const [id,file] of Object.entries(projects)){
  const project=JSON.parse(read(file+'.json'),(_,v)=>
    typeof v==='string' && v.startsWith('data:image/png;base64,') ? png(Buffer.from(v.slice(22),'base64')) : v);
  assert(!JSON.stringify(project).includes('data:image/'));
  save(id+'.json',project);
}
const sheets=sheetsById.map(name=>png(read(name+'.png')));
const scenes=Object.fromEntries(['woodland','harbour'].map(k=>[k,png(read('shared/scenes-r1/'+k+'.png'))]));
save('catalog.json',{revision,scenes,sheets,trainers:{
  noa:{project:'noa',sheets:[0,1,2]},ren:{project:'ren',sheets:[3,4,5,6,7,8,9]},
  sol:{project:'ren',sheets:[5,7,10,11,12,13]},pilot:{project:'pilot',sheets:[]},lark:{project:'lark',sheets:[]}
}});
