import {readFileSync as read,writeFileSync} from 'node:fs';
const {layers}=JSON.parse(read('avatars/manifest.json'));
for(const set of Object.values(layers)) for(const key in set)
  set[key]='data:image/webp;base64,'+read('avatars/'+set[key]).toString('base64');
writeFileSync('previews/studio.html',read('studio.template.html','utf8').replace('/*library*/',JSON.stringify(layers))
  .replace('/*painting*/',JSON.stringify('data:image/webp;base64,'+read('studies/lab-10/figure.webp').toString('base64'))));
