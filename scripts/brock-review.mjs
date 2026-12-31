// Bundle the exact game layers and renderer for offline, local-file review.
import {readFile,writeFile} from 'node:fs/promises';
const read = name => readFile(new URL('../public/'+name,import.meta.url),'utf8');
let html = (await read('brock-review.html'))
  .replace('<link rel="stylesheet" href="brock.css">', '<style>'+await read('brock.css')+'</style>')
  .replace("import {cast,pewterScene,brockSources,pewterPaintings} from './brock.js';",(await read('brock.js')).replaceAll('export ',''))
  .replace("location.protocol.startsWith('http')", 'false');
for (const [file] of html.matchAll(/art\/[\w/-]+\.webp/g)) {
  const data=await readFile(new URL('../public/'+file,import.meta.url));
  html=html.replace(file,'data:image/webp;base64,'+data.toString('base64'));
}
await writeFile(process.argv[2] || 'pewter-review.html',html);
