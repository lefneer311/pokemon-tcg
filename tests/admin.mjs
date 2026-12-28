import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { admin, story } from '../story.mjs';

process.env.STORY_DB = ':memory:';
delete process.env.TCG_ADMIN_PASSWORD;
const server = createServer((req,res)=>req.url==='/api/admin'?admin(req,res):story(req,res));
server.listen(0,'127.0.0.1');
await once(server,'listening');
async function call(path,fields,cookie='',status=200,header=true) {
  const res = await fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{
    method:'POST',body:JSON.stringify(fields),
    headers:{cookie,'Content-Type':'application/json',...(header && {'X-TCG-Admin':'1'})}
  });
  const data = await res.json();
  assert.equal(res.status,status,JSON.stringify(data));
  return {data,cookie:res.headers.get('set-cookie')?.split(';')[0]};
}
try {
  const player = {name:'admin',password:randomUUID()};
  const existing = await call('story',{...player,op:'register'});
  const credentials = {op:'login',username:'admin',password:randomUUID()};
  const list = {op:'list'};
  await call('admin',credentials,'',503);
  process.env.TCG_ADMIN_PASSWORD = credentials.password;
  await call('admin',list,existing.cookie,401);
  await call('admin',{...credentials,password:player.password},'',401);
  const old = await call('admin',credentials);
  const {cookie,data} = await call('admin',credentials);
  await call('admin',list,old.cookie,401);
  await call('admin',list,cookie,403,false);
  assert.deepEqual(Object.keys(data.users[0]).sort(),['coins','name','progress','suspended']);
  const edit = {op:'update',name:'admin',username:'trainer',password:randomUUID(),coins:500,suspended:false,original:data.users[0]};
  await call('admin',edit,existing.cookie,401);
  await call('admin',{...edit,coins:-1},cookie,400);
  await call('admin',edit,cookie);
  assert.deepEqual((await call('story',{op:'profile'},existing.cookie)).data,{});
  const login = {op:'login',name:'trainer',password:edit.password};
  await call('story',{...login,password:player.password},'',400);
  const updated = await call('story',login);
  assert.deepEqual(updated.data.owned,existing.data.owned);
  assert.equal(updated.data.coins,500);
  const suspend = {...edit,name:'trainer',suspended:true,password:'',original:updated.data};
  await call('admin',suspend,cookie);
  assert.deepEqual((await call('story',{op:'profile'},updated.cookie)).data,{});
  await call('story',login,'',400);
  await call('admin',{...suspend,suspended:false,original:suspend},cookie);
  await call('story',login);
  await call('admin',{op:'logout'},cookie);
  await call('admin',list,cookie,401);
  console.log('Admin authentication, account updates, access revocation and logout passed');
} finally { server.close(); }
