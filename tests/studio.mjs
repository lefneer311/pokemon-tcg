import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:net';
import {once} from 'node:events';

const socket=createServer().listen(0,'127.0.0.1');
await once(socket,'listening');
const port=socket.address().port;
await new Promise(resolve=>socket.close(resolve));
const child=spawn(process.execPath,['server.js'],{
  cwd:new URL('../',import.meta.url),
  env:{...process.env,PORT:String(port),STORY_DB:':memory:',TCG_STANDALONE:'1'},
  stdio:['ignore','pipe','inherit']
});
const get=(path,options)=>fetch('http://127.0.0.1:'+port+path,options);
try {
  for await (const line of child.stdout.iterator({destroyOnReturn:false})){
    if(line.toString().includes('http://localhost:'))break;
  }
  const home=await (await get('/')).text();
  assert(!home.includes('atelier.mjs'));
  for(const path of ['/studio','/studio/']){
    const response=await get(path);
    assert.equal(response.status,200);
    const html=await response.text();
    assert.match(html,/atelier.mjs/);
    assert(!html.includes('data:image'));
    assert(html.length<10000);
  }
  assert.match((await get('/studio/atelier.mjs')).headers.get('content-type'),/javascript/);
  const response=await get('/studio/catalog.json');
  const catalog=await response.json();
  const tag=response.headers.get('etag');
  assert(tag);
  assert.equal((await get('/studio/catalog.json',{headers:{'If-None-Match':tag}})).status,304);
  const paths=new Set([...catalog.sheets,...Object.values(catalog.scenes)]);
  for(const {project,sheets} of Object.values(catalog.trainers)){
    assert(sheets.every(i=>catalog.sheets[i]));
    const text=await (await get('/studio/'+project+'.json')).text();
    assert(!text.includes('data:image'));
    JSON.parse(text,(key,value)=>{
      if(key==='src')paths.add(value);
      return value;
    });
  }
  for(const path of paths){
    const bytes=await readFile(new URL('../public/studio/'+path,import.meta.url));
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert.equal(path,'paint/'+hash+'.png');
  }
  const paint=await get('/studio/'+catalog.sheets[0]);
  assert.match(paint.headers.get('cache-control'),/immutable/);
  assert.equal(paint.headers.get('content-type'),'image/png');
  console.log('Studio routes, catalog and',paths.size,'lossless assets passed');
}finally{
  child.kill();
}
