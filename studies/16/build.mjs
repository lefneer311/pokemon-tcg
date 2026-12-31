import {readFileSync as read,writeFileSync} from 'node:fs';
const embed=p=>'data:image/webp;base64,'+read(p).toString('base64');
writeFileSync('previews/woodland.html',read('studies/16/workshop.html','utf8')
.replace('MASTER',embed('studies/ensemble/3.webp'))
.replace('FOREST',embed('avatars/backgrounds/woodland.webp')));
