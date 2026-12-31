import fs from 'node:fs';
import assert from 'node:assert/strict';
import {spawnSync,execFileSync} from 'node:child_process';
import {defects,intrusion,zones,alpha,materials,checkMask} from './contracts.mjs';
import {matrix} from './matrix.mjs';

process.env.MAGICK_THREAD_LIMIT='1';
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
fs.mkdirSync('reports',{recursive:true});
execFileSync('sha256sum',['-c','SHA256SUMS'],{cwd:'references/approved-11',stdio:'inherit'});
for(const row of defects)assert(row.length===6&&fs.existsSync(row[4]));
run('studies/22E/controls.mjs');
const rows=matrix();
fs.writeFileSync('reports/matrix.json',JSON.stringify(rows,null,2));
assert(!rows.some(row=>Object.values(row).includes('invalid')),'Invalid component registration');
const base='trainers/woodland/';
const regions=zones(JSON.parse(fs.readFileSync(base+'landmarks.json')));
for(const material of materials){
 const mask=base+"masks/"+material+".png";
 if(fs.existsSync(mask))assert.deepEqual(checkMask(mask,material,regions),[],mask);
}
const eye=alpha(base+'layers/near-eye.png');
assert(!intrusion(eye,regions.brows));
eye[241*1024+469]=255;
assert(intrusion(eye,regions.brows),'Missed synthetic brow contamination');
const control=spawnSync(process.execPath,['studies/20/check.cjs','previews/woodland-19.html','reports/control.png'],{encoding:'utf8'});
assert(control.status===1&&['Focus leaks','Gentle leaks','Crop ear','ear contact','far eye obstruction'].every(s=>control.stderr.includes(s)),control.stderr||'Negative control failed');
run('studies/22/build.cjs','reports/candidate.html');
run('studies/22/seams.cjs','reports/candidate.html');
run('quality/pose-test.mjs');
run('studies/22/perspective.cjs','reports/candidate.html');
run('studies/22/check.cjs','reports/candidate.html');
run('studies/22/hair.cjs','reports/candidate.html');
run('studies/22/register.cjs','reports/candidate.html','--check');
run('studies/20/check.cjs','reports/candidate.html','reports/proof.png');
run('studies/21/check.cjs','reports/candidate.html','reports');
run('calibration-test.mjs');
run('production/test.mjs');
// A review run has stricter requirements. Development allows missing art,
// while corrupted registered images or compositions still fail the job.
for(const id of fs.readdirSync('trainers')){
 const log=execFileSync(process.execPath,['production/validate.mjs',id,'--ci'],{encoding:'utf8'});
 fs.writeFileSync('reports/'+id+'-audit.txt',log);
}
console.log('Regression checks passed. See matrix for unavailable options.');
