import {readFileSync as read,writeFileSync} from 'node:fs';
import {catalog} from './catalog.mjs';
const {layers}=JSON.parse(read('avatars/manifest.json'));
const embed=path=>'data:image/webp;base64,'+read(path).toString('base64');
for(const set of Object.values(layers))for(const key in set)set[key]=embed('avatars/'+set[key]);
const path='avatars/poses/forward/laboratory/';
const assets=Object.fromEntries(JSON.parse(read(path+'parts.json')).map(k=>[k,embed(path+k+'.webp')]));
const editor=read('painted.js','utf8').replace('/*catalog*/',JSON.stringify(catalog)).replace('/*paintedAssets*/',JSON.stringify(assets));
const roster=JSON.parse(read('avatars/ensemble.json'));
const kit=JSON.parse(read('avatars/kit/index.json'));
for(const [key,sprite] of Object.entries(kit))sprite.url=embed('avatars/kit/'+key+'.webp');
for(const base of Object.values(roster)){
 for(const [k,[,...names]] of Object.entries(catalog)){
   if(JSON.stringify(base.choices[k])!==JSON.stringify(names)||!names.includes(base.defaults[k]))
     throw Error('Run node register.mjs to update '+base.scene+' / '+k);
 }
 base.reference=embed('studies/ensemble/'+base.id+'.webp');
}

writeFileSync('previews/studio.html',read('studio.template.html','utf8')
  .replace('/*library*/',JSON.stringify(layers)).replace('/*paintedEditor*/',()=>editor)
  .replace('/*calibration*/',()=>read('calibration.js','utf8').replace('/*guide*/',read(path+'landmarks.json','utf8')))
  .replace('/*ensemble*/',()=>read('ensemble.js','utf8').replace('/*roster*/',()=>JSON.stringify(roster)))
  .replace('/*fitting*/',()=>read('fitting.js','utf8').replace('/*kit*/',()=>JSON.stringify(kit)))
  .replace('/*painting*/',JSON.stringify(embed('studies/lab-10/figure.webp'))));
