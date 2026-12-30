import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {portrait,environment,deckBox,product} from '../public/story-art.js';
import {CARDS,storyImages} from '../public/cards.js';
import {equipment,trainerKit} from '../public/playmat.js';
import {backArt,coinArt} from '../public/league.js';
import {appearance,headshot,validAvatar} from '../public/avatar.js';
import {preview,poster,setPortraits} from '../public/cup-art.js';

// Every face can turn both ways, including the over-the-shoulder views.
for(let face=0;face<6;face++) {
  const poses=new Set();
  for(let pose=0;pose<10;pose++) {
    const avatar={...appearance(),face,pose,earrings:3,glasses:2,frames:'#c02244'};
    assert.ok(validAvatar(avatar));
    const svg=headshot(avatar);
    assert.ok(svg.includes(avatar.frames) && !/undefined|NaN|null/.test(svg));
    const mirrored=headshot({...avatar,mirrored:true});
    assert.notEqual(mirrored,svg);
    assert.equal(headshot({...avatar,mirrored:false}),svg);
    assert.equal(mirrored.split("/>")[0],svg.split("/>")[0]);
    const opposite=[0,2,1,4,3,5,7,6,9,8][pose];
    if(opposite!==pose) assert.equal(mirrored,headshot({...avatar,pose:opposite}));
    poses.add(svg);
  }
  assert.equal(poses.size,10);
}
assert.equal(appearance('harbor').background,4);
assert.equal(appearance([1,2,0,2,3,1,4,3,2,5]).hair,4);

for (const [name,id] of Object.entries({Zapdos:'base3-15',Moltres:'base3-12',Articuno:'base3-2',Mewtwo:'base1-10'})) {
  assert.ok(portrait({name}).includes(CARDS[id].img));
}
const tmp=await mkdtemp(join(tmpdir(),'art-test-'));
const probe=createServer().listen(0,'127.0.0.1');
await once(probe,'listening');
const port=probe.address().port;
probe.close();
await once(probe,'close');
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:port,CARD_ASSETS:tmp,STORY_DB:':memory:',TCG_STANDALONE:'1'},stdio:['ignore','pipe','inherit']});
const get=path=>fetch('http://127.0.0.1:'+port+path);
const index=async()=> (await get('/api/card-art')).json();
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
try {
  for await (const chunk of server.stdout) {
    if (chunk.toString().includes('http://localhost:')) break;
  }
  assert.deepEqual(await index(),{});
  for (const key of ['base1/4','base1/4_high_res','trainers/champion-gary','trainers/bug-catcher-sam','routes/route-3',
    'buildings/laboratory','gyms/brock','coins/bug-catcher-sam-coin','decks/bug-catcher-sam-box','coins/mint-spire',
    'sleeves/print-spire','sleeves/boulder','decks/ash','packs/base1']) {
    await mkdir(join(tmp,key.split('/')[0]),{recursive:true});
    await writeFile(join(tmp,key+'.png'),png);
  }
  await symlink(join(tmp,'base1/4.png'),join(tmp,'coins/symlink.png'));
  await writeFile(join(tmp,'coins/invalid.svg'),'<svg/>');
  const images=await index();
  assert.equal(images['base1-4'].large,'/card-art/base1/4_high_res.png');
  for(const [id,image] of Object.entries(images)) storyImages[id]=image.small;
  assert.equal((await get('/card-art/coins/symlink.png')).status,404);
  assert.equal((await get('/card-art/coins/invalid.svg')).status,404);
  assert.match(portrait({name:'Gary'}),/champion-gary.png/);
  assert.match(deckBox('ash'),/ash.png/);
  assert.match(product('base1',true),/base1.png/);
  assert.match(environment({place:'Route 3'}),/route-3.png/);
  assert.match(environment({place:'Laboratory'}),/laboratory.png/);
  assert.match(environment({name:'Brock',badge:'Boulder',place:'Pewter City'}),/brock.png/);
  for(const kit of [trainerKit(0,'Bug Catcher Sam'),{box:'bug-catcher-sam-box',coin:'bug-catcher-sam-coin'}]) {
    const {face,box}=equipment(kit);
    assert.match(face,/bug-catcher-sam-coin.png/);
    assert.match(box,/bug-catcher-sam-box.png/);
  }
  assert.match(coinArt('mint-spire'),/mint-spire.png/);
  assert.match(backArt('print-spire'),/print-spire.png/);
  assert.match(backArt('Boulder'),/boulder.png/);
  const bots=await (await get('/api/cup-portraits')).json();
  assert.equal(bots.Gary,'data:image/png;base64,'+png.toString('base64'));
  setPortraits(bots);
  const t={mode:'Limited',phase:'Finished',roster:[{label:'Gary',bot:true},{label:'Gary'}],
    podium:[0,1],rounds:[[{joined:[],score:[6,1],seats:[0,1],winner:0}]]};
  for(const svg of [preview(t),poster(t,2)]) {
    assert.ok(svg.includes(bots.Gary));
    assert.equal(svg.match(/data:image/g).length,2);
    assert.match(svg,/id="player-1"[\s\S]*?href="data:image\/webp;base64,/);
    assert.ok(!svg.includes('/card-art/'));
  }
  await rm(join(tmp,'trainers/champion-gary.png'));
  await writeFile(join(tmp,'trainers/gary.png'),png);
  delete storyImages['trainers-champion-gary'];
  storyImages['trainers-gary']=(await index())['trainers-gary'].small;
  assert.match(portrait({name:'Champion Gary'}),/gary.png/);
  assert.equal((await get('/card-art/trainers/champion-gary.png')).status,404);
  console.log('Mounted art, live rescans, fallbacks and embedded tournament images passed');
} finally {
  server.kill();
  await rm(tmp,{recursive:true,force:true});
}
