import {posePlan} from './production/pose-plan.mjs';
// Run from the artwork branch root once per image request. No generator is called.
import {readFileSync,writeFileSync,statSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const file=process.argv[2];
if(!file?.endsWith('.json')) throw Error('Supply a new brief.json for this attempt');
const brief=JSON.parse(read(file));
const example=JSON.parse(read('brief.example.json'));
const fields=Object.keys(example).filter(k=>k!=='references');
for(const key of fields){
  if(typeof brief[key]!=='string'||!brief[key].trim()) throw Error('Missing review field '+key);
}
if(brief.attempt===example.attempt) throw Error('Create a fresh attempt before generation');
if(!Array.isArray(brief.references)||!example.references.every(path=>brief.references.includes(path)))
  throw Error('Include the approved nine and all three Revision 11 references');
for(const path of brief.references){
  if(!statSync(path).isFile()||!statSync(path).size)throw Error('Missing reference '+path);
}
const guide=read('references/PTCG-Academy-Art-Style-Guide.md');
const production=read('PRODUCTION.md');
function section(text,start,end){
  const from=text.indexOf(start),to=text.indexOf(end,from+start.length);
  if(from<0||to<0)throw Error('Review changed guidance for '+start);
  return text.slice(from,to).split('\n').slice(1).join('\n').replace(/^> /gm,'').trim();
}
const prompt=[
  posePlan(brief),
  read('production/PROMPT-TEMPLATE.md'),
  section(guide,'### A. Master art-direction','### B. Default exclusion'),
  section(production,'## Required direction for each prompt','## From painting'),
  ...fields.filter(k=>k!=='attempt').map(k=>k+' — '+brief[k]),
  section(guide,'### B. Default exclusion','### C. NPC portrait')
].join('\n\n');
const out=file.slice(0,-5)+'.prompt.txt';
writeFileSync(out,prompt+'\n',{flag:'wx'});
console.log('Review',out,'and attach',...brief.references);
