import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { randomUUID, randomBytes, scryptSync } from 'node:crypto';
import { admin, story } from '../story.mjs';

process.env.STORY_DB = ':memory:';
delete process.env.TCG_ADMIN_PASSWORD;
delete process.env.TCG_ADMIN_PASSWORD_HASH;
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
  const log = console.log;
  let code;
  try {
    console.log = (label,value) => { if (label.startsWith('Admin setup code')) code = value; };
    assert.deepEqual((await call('admin',list)).data,{setup:true});
  } finally { console.log = log; }
  assert.match(code,/^[a-f0-9]{16}$/);
  await call('admin',credentials,'',403);
  process.env.TCG_ADMIN_PASSWORD = credentials.password;
  await call('admin',credentials);
  process.env.TCG_ADMIN_PASSWORD_HASH = 'broken';
  await call('admin',credentials,'',503);
  const salt = randomBytes(16);
  credentials.password = randomUUID();
  const key = scryptSync(credentials.password, salt, 64, {N:131072,r:8,p:1,maxmem:256*1024*1024});
  process.env.TCG_ADMIN_PASSWORD_HASH = 'scrypt-v1:' + salt.toString('hex') + ':' + key.toString('hex');
  await call('admin',{...credentials,password:process.env.TCG_ADMIN_PASSWORD},'',401);
  await call('admin',list,existing.cookie,401);
  await call('admin',{...credentials,password:player.password},'',401);
  const old = await call('admin',credentials);
  const {cookie,data} = await call('admin',credentials);
  await call('admin',list,old.cookie,401);
  await call('admin',list,cookie,403,false);
  assert.deepEqual(Object.keys(data.users[0]).sort(),['coins','name','progress','suspended','tickets']);
  const edit = {op:'update',name:'admin',username:'trainer',password:randomUUID(),coins:500,suspended:false,original:data.users[0]};
  await call('admin',edit,existing.cookie,401);
  await call('admin',{...edit,coins:-1},cookie,400);
  await call('admin',edit,cookie);
  assert.deepEqual((await call('story',{op:'profile'},existing.cookie)).data,{});
  const history = {op:'history',name:'trainer',offset:0};
  await call('admin',history,existing.cookie,401);
  const logPage = await call('admin',history,cookie);
  assert.equal(logPage.data.history[0].delta,500);
  const login = {op:'login',name:'trainer',password:edit.password};
  await call('story',{...login,password:player.password},'',400);
  const updated = await call('story',login);
  assert.deepEqual(updated.data.owned,existing.data.owned);
  assert.equal(updated.data.coins,500);
  const tickets={single:6,five:2,ten:1,deck:3};
  const adjust={...edit,original:updated.data,name:'trainer',password:'',tickets};
  for (const deck of [-1,0.5,'1',1000000000]) await call('admin',{...adjust,tickets:{...tickets,deck}},cookie,400);
  await call('admin',adjust,cookie);
  await call('admin',adjust,cookie,400);
  const profile=(await call('story',{op:'profile'},updated.cookie)).data;
  assert.deepEqual(profile.tickets,tickets);
  assert.equal(profile.coins,500);
  assert.match((await call('admin',history,cookie)).data.history[0].event,/tokens/);
  const suspend = {...adjust,suspended:true,original:profile};
  await call('admin',suspend,cookie);
  assert.deepEqual((await call('story',{op:'profile'},updated.cookie)).data,{});
  await call('story',login,'',400);
  await call('admin',{...suspend,suspended:false,original:suspend},cookie);
  await call('story',login);
  await call('admin',{op:'logout'},cookie);
  await call('admin',list,cookie,401);
  await call('admin',{op:'setup'},'',409);
  delete process.env.TCG_ADMIN_PASSWORD_HASH;
  delete process.env.TCG_ADMIN_PASSWORD;
  const setup = {op:'setup',code,password:randomUUID()};
  setup.confirmation = setup.password;
  await call('admin',{...setup,code:'wrong'},'',400);
  await call('admin',{...setup,password:'short',confirmation:'short'},'',400);
  await call('admin',{...setup,confirmation:'wrong'},'',400);
  assert.deepEqual((await call('admin',setup)).data,{created:true});
  await call('admin',setup,'',409);
  await call('admin',list,'',401);
  await call('admin',credentials,'',401);
  await call('admin',{...credentials,password:setup.password});
  console.log('Admin authentication, account updates, access revocation and logout passed');
} finally { server.close(); }
