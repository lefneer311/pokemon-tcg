import {requireAnatomy} from './anatomy.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const json=file=>JSON.parse(readFileSync(file));
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');

export function posePlan({stage,trainer,category,references}){
  if(stage==='master')return 'Master study only. Establish camera, visible planes and shoulder slope before separating any part.';
  if(!['foundation','component'].includes(stage)||!/^[-a-z0-9]+$/.test(trainer||''))throw Error('Specify stage and trainer in the brief');
  const contracts=json('quality/contracts.json');
  if(stage==='component'&&!Object.hasOwn(contracts,category))throw Error('Invalid component category');
  const root='trainers/'+trainer+'/';
  const master=root+'master/portrait.webp',overlay=root+'calibration/overlay.png';
  const base=root+'foundation/anatomy.png';
  const approval=json(root+'approval.json').masterApproval;
  if(!approval?.approved||approval.digest!==hash(master))throw Error('Master approval missing or stale');
  for(const f of [master,overlay,...(stage==='component'?[base]:[])]){
    if(!references.includes(f))throw Error('Attach '+f);
  }
  const {size,pose,points,inferred}=json(root+'landmarks.json');
  let signature='';
  if(stage==='component'){
    const body=json(root+'foundation/anatomy.json');
    if(body.pose!==pose)throw Error('Anatomy pose mismatch');
    for(const k of ['Sternum upper','Sternum mid','Sternum lower','Armhole L','Armhole R','Clavicle L','Clavicle R','Upper arm L','Upper arm R','Shoulder L','Shoulder R']){
      if(!body.points[k])throw Error('Missing body landmark '+k);
    }
    Object.assign(points,body.points);
    inferred.splice(0,inferred.length,...body.inferred);
    signature=requireAnatomy(root,json(root+'approval.json').foundationApproval);
  }
  const spec=stage==='foundation'?{anchors:Object.values(contracts).flatMap(c=>c.anchors)}:contracts[category];
  if(!Array.isArray(spec?.anchors)||size!==1024||!pose)throw Error('Invalid component category or pose');
  const required=new Set([...spec.anchors,'Crown','Hairline','Bridge','Neck L','Neck R','Neck base L','Neck base R','Clavicle','Shoulder L','Shoulder R']);
  for(const key of required){
    if(!Object.keys(points).some(k=>key.endsWith('*')?k.startsWith(key.slice(0,-1)):k===key))throw Error('Missing '+key);
  }
  for(const [k,p] of Object.entries(points)){
    if(!Array.isArray(p)||p.length!==2||!p.every(v=>Number.isFinite(v)&&v>=0&&v<size))throw Error('Invalid '+k);
  }
  return [readFileSync('production/UNDERPAINTING.md','utf8'),signature,readFileSync('production/POSE-FIRST.md','utf8'),trainer,pose,JSON.stringify(spec),
    'Map SHA256 '+hash(root+'landmarks.json'),'Inferred '+JSON.stringify(inferred),
    'Native coordinates '+JSON.stringify(points)].join('\n');
}
