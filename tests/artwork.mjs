import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {access} from 'node:fs/promises';
import {gameArt,versusArt,versusScenes} from '../public/artwork.js';
import {brockSources, ceruleanPaintings, ceruleanCast, celadonCast, celadonPaintings, vermilionCast, vermilionPaintings, cast, pewterPaintings} from '../public/brock.js';
import {stickerIds} from '../public/stickers.js';
import {regionMap} from '../public/kanto-map.js';
import {expeditions,trades} from '../public/exchanges.js';
import {route,stock} from '../public/kanto.js';
import {matchupArt,badgeIcon,portrait,environment,deckBox,product} from '../public/story-art.js';
import {CARDS,storyImages} from '../public/cards.js';
import {equipment,trainerKit} from '../public/playmat.js';
import {backArt,coinArt,premium} from '../public/league.js';
import {appearance,headshot,validAvatar} from '../public/avatar.js';
import {preview,poster,setPortraits} from '../public/cup-art.js';
import {covers,coverImage} from '../public/deck-covers.js';
import {DECKS} from '../public/cards.js';

for (const {id,name} of stock) {
  const pack = product(id,true);
  assert.ok(pack.includes('art/packs/'+id+'.webp') && pack.includes(name.toUpperCase()));
  await access('public/art/packs/'+id+'.webp');
}
for (const [coin,back] of [['mint','ocean'],['iris','nova'],['','']]) {
  const file = 'art/coins/'+(coin || 'default')+'.webp';
  assert.ok(coinArt(coin).includes(file));
  await access('public/'+file);
  await access('public/'+backArt(back));
}
for (const scene of ['pallet-town','lab-interior']) await access('public/'+gameArt('scenes',scene));
assert.match(portrait({name:'Professor'}),/professor.webp/);
await access('public/art/trainers/professor.webp');
for (const {coin,back} of premium) {
  const src = 'art/coins/'+coin+'.webp';
  assert.equal(backArt(back),'art/sleeves/'+back+'.webp');
  assert.ok(coinArt(coin).includes(src),coin);
  assert.equal(equipment({coin}).face,coinArt(coin));
  await access('public/'+src);
  await access('public/'+backArt(back));
}
for (const key of Object.keys(DECKS)) {
  const src = 'art/decks/'+key+'.webp';
  await access('public/'+src);
  assert.ok(product(key).includes(src),key);
  assert.ok(equipment({key,shortName:'Test'}).box.includes(src),key);
}
for (const cover of Object.keys(covers)) {
  const src = coverImage(cover);
  await access('public/'+src);
  assert.ok(equipment({cover,title:'Personal'}).box.includes(src),cover);
  assert.ok(equipment({key:"custom-uuid",cover,title:"Personal"}).box.includes(src),cover);
}
for (const kit of [{key:'gym-misty'}, {key:'ash'}, {cover:'halo',title:'Long custom deck name'}, {box:'bug-catcher-sam-box'}]) {
  const html=decodeURIComponent(equipment({...kit,shortName:'A & <B>'}).box);
  assert.ok(html.includes('A &amp; &lt;B&gt;'));
}
storyImages['decks-ash']='/mounted.webp';
assert.match(equipment({key:'ash',shortName:'Storm'}).box,/mounted.webp.*STORM/s);
delete storyImages['decks-ash'];

for (const [i,r] of route.entries()) {
  const kit = trainerKit(i,r.name);
  const coin = "art/coins/"+kit.coin+".webp";
  await access("public/"+coin);
  assert.ok(equipment(kit).face.includes(coin));
  assert.equal(equipment({coin:kit.coin}).face,equipment(kit).face);
  if (!r.badge) {
    const src = "art/decks/"+kit.box+".webp";
    await access("public/"+src);
    assert.ok(equipment(kit).box.includes(src),kit.box);
    assert.ok(equipment({box:kit.box}).box.includes(src),kit.box);
    continue;
  }
  const path = 'art/decks/'+r.deck+'.webp';
  await access('public/'+path);
  assert.ok(product(r.deck).includes(path));
  const sleeve = backArt(r.badge);
  assert.equal(sleeve,"art/sleeves/"+r.badge.toLowerCase()+".webp");
  await access("public/"+sleeve);
  assert.ok(equipment(kit).box.includes(path));
  for (const id of [r.deck,kit.box]) {
    storyImages['decks-'+id] = '/mounted.webp';
    assert.match(id === r.deck ? product(id) : equipment(kit).box, /mounted.webp/);
    delete storyImages['decks-'+id];
  }
}
const badges=route.filter(r=>r.badge).map(r=>r.badge.toLowerCase());
assert.equal(badges.length,8);
const solo=matchupArt({npc:true});
assert.equal(solo,'art/scenes/academy.webp');
await access('public/'+solo);
const pvpScene=matchupArt({npc:false});
assert.ok(versusScenes.some(id=>gameArt('scenes',id)===pvpScene));
const battles=[...route,...expeditions];
assert.equal(new Set(battles.map(environment)).size,battles.length);
for(const encounter of [...battles,...trades,{place:'Laboratory'}]) {
  assert.ok(environment(encounter),encounter.place);
  const url=matchupArt({npc:true},encounter);
  assert.equal(url,environment(encounter)||solo);
  if(encounter.badge) assert.ok(url.startsWith('art/gyms/'));
  await access('public/'+url);
}
for(const q of expeditions.filter(q=>q.chamber)) {
  const key='routes-'+q.chamber;
  storyImages[key]='/card-art/routes/'+q.chamber+'.png';
  assert.equal(environment(q),storyImages[key]);
  assert.notEqual(environment(route.find(r=>r.place===q.place)),storyImages[key]);
  delete storyImages[key];
}
const people=[...route,...trades.map(t=>({name:t.trainer})),...expeditions.map(q=>CARDS[q.id])];
const painted=people.map(portrait);
assert.equal(new Set(painted).size,43);
assert.ok(painted.every(html=>html.includes('art/trainers/')));
for (const html of painted) await access('public/'+html.match(/src="([^"]+)"/)[1].split("?")[0]);
assert.equal(portrait({name:'Sam'}),portrait({name:'Bug Catcher Sam'}));
assert.equal(stickerIds.length,18);
assert.equal(new Set(Array.from({length:5}, (_,i)=>versusArt(()=>(i+.5)/5))).size,5);
for(const [group,ids] of Object.entries({badges,stickers:stickerIds,scenes:versusScenes})) {
  for(const id of ids) await access('public/'+gameArt(group,id));
}
assert.ok(regionMap(0).includes('art/maps/kanto-terrain.webp'));
await access('public/art/maps/kanto-terrain.webp');
assert.equal(environment({place:'S.S. Anne'}),'art/buildings/ss-anne.webp');
assert.equal(environment({place:'Silph Co.'}),'art/buildings/silph-co.webp');
assert.equal(environment({place:'Cinnabar Lab'}),'art/buildings/cinnabar-lab.webp');
for (const place of ['Viridian Forest','Viridian Forest exit','Route 3','Mt. Moon',
  'Route 4','Route 6','Rock Tunnel','Lavender Town','Route 8','Cycling Road','Safari Zone',
  'Route 15','Route 12','Route 19','Seafoam Islands','Route 21','Route 22']) {
  const url=environment({place});
  assert.ok(url.startsWith('art/routes/'));
  await access('public/'+url);
}
assert.match(badgeIcon('Boulder'), /art\/badges\/boulder.webp/);

// Every face can turn both ways, including the over-the-shoulder views.
for(let face=0;face<6;face++) {
  const poses=new Set();
  for(let pose=0;pose<10;pose++) {
    const avatar={...appearance(),face,pose,earrings:3,glasses:2,frames:'#c02244'};
    assert.ok(validAvatar(avatar));
    const svg=headshot(avatar);
    assert.ok(svg.includes(avatar.frames) && !/undefined|NaN|null/.test(svg));
    poses.add(svg);
  }
  assert.equal(poses.size,10);
}
assert.equal(appearance('harbor').background,4);
assert.equal(appearance([1,2,0,2,3,1,4,3,2,5]).hair,4);

for (const [name,id] of Object.entries({Zapdos:'base3-15',Moltres:'base3-12',Articuno:'base3-2',Mewtwo:'base1-10'})) {
  assert.equal(CARDS[id].name,name);
  assert.ok(portrait({name}).includes('art/trainers/'+name.toLowerCase()+'.webp'));
}
const tmp=await mkdtemp(join(tmpdir(),'art-test-'));
const probe=createServer().listen(0,'127.0.0.1');
await once(probe,'listening');
const port=probe.address().port;
probe.close();
await once(probe,'close');
const server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:port,CARD_ASSETS:tmp,STORY_DB:':memory:',TCG_STANDALONE:'1'},stdio:['ignore','pipe','inherit']});
const get=(path,options)=>fetch('http://127.0.0.1:'+port+path,options);
const index=async()=> (await get('/api/card-art')).json();
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
try {
  for await (const chunk of server.stdout) {
    if (chunk.toString().includes('http://localhost:')) break;
  }
  assert.deepEqual(await index(),{});
  const misty='/play/'+portrait({name:'Misty'}).match(/src="([^"]+)"/)[1];
  assert.match(misty,/misty.webp\?v=/);
  const first=await get(misty);
  assert.equal(first.status,200);
  assert.equal(first.headers.get('cache-control'),'no-cache');
  const tag=first.headers.get('etag');
  assert.ok(tag);
  assert.equal((await get(misty,{headers:{'If-None-Match':tag}})).status,304);
  assert.equal((await get(misty,{headers:{'If-None-Match':'"old"'}})).status,200);
  for (const key of ['badges/boulder','stickers/hello','scenes/versus','maps/kanto-terrain',
    'gym1/002_hires','gym1/2','gym1/40','gym1/69','entrances/gym1-69','base1/4','base1/4_high_res','trainers/champion-gary','trainers/bug-catcher-sam','routes/route-3',
    'buildings/laboratory','gyms/brock','coins/bug-catcher-sam-coin','decks/bug-catcher-sam-box','coins/mint-spire','coins/boulder-coin',
    'sleeves/print-spire','sleeves/boulder','decks/ash','packs/base1']) {
    await mkdir(join(tmp,key.split('/')[0]),{recursive:true});
    await writeFile(join(tmp,key+'.png'),png);
  }
  await symlink(join(tmp,'base1/4.png'),join(tmp,'coins/symlink.png'));
  await writeFile(join(tmp,'coins/invalid.svg'),'<svg/>');
  const images=await index();
  assert.equal(images['base1-4'].large,'/card-art/base1/4_high_res.png');
  for(const [id,image] of Object.entries(images)) storyImages[id]=image.small;
  const lineup=cast.map(({id})=>({id,img:images[id].small,imgLarge:images[id].large}));
  assert.deepEqual(brockSources(lineup,storyImages),[
    {url:'/card-art/entrances/gym1-69.png',painting:true},
    {url:'/card-art/gym1/40.png',painting:false},
    {url:'/card-art/gym1/002_hires.png',painting:false},
  ]);
  assert.equal(brockSources(lineup.slice(0,2),storyImages)[2],null);
  assert.equal(brockSources([{id:'gym1-2',img:'img/cards/gym1/2.webp'}],{})[2],null);
  assert.equal((await get('/card-art/coins/symlink.png')).status,404);
  assert.equal((await get('/card-art/coins/invalid.svg')).status,404);
  assert.match(badgeIcon('Boulder'),/card-art.*boulder.png/);
  assert.doesNotMatch(badgeIcon('Boulder',true),/<image/);
  assert.equal(gameArt('stickers','hello'),'/card-art/stickers/hello.png');
  assert.equal(gameArt('stickers','gg'),'art/stickers/gg.webp');
  assert.equal(versusArt(()=>0),'/card-art/scenes/versus.png');
  assert.match(regionMap(0),/kanto-terrain.png/);
  assert.doesNotMatch(regionMap(0),/kt-landmark/);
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
  assert.match(coinArt('boulder-coin'),/boulder-coin.png/);
  assert.match(backArt('print-spire'),/print-spire.png/);
  assert.match(backArt('Boulder'),/boulder.png/);
  const bots=await (await get('/api/cup-portraits')).json();
  for (const name of ['Red','Blue','Jeff']) assert.ok(bots[name].startsWith('data:image/webp;base64,'));
  assert.equal(bots.Gary,'data:image/png;base64,'+png.toString('base64'));
  assert.equal(bots.Sam,'data:image/png;base64,'+png.toString('base64'));
  assert.match(bots.Ivy,/^data:image\/webp;base64,/);
  assert.equal(bots.Lass,bots.Ivy);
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

// Each introduction must depict the actual opponent and three members of its deck.
const {entrance, leagueLineups} = await import('../public/entrance.js');
const {eliteDecks} = await import('../public/kanto.js');
const featuredBattles = route.filter(r=>r.badge || r.featured || r.name==='Champion Gary');
assert.equal(featuredBattles.length,13);
const portraits = new Set();
for (const scene of [...route,...expeditions]) {
  const art = entrance(scene);
  if (!featuredBattles.includes(scene)) {
    assert.equal(art,undefined);
    continue;
  }
  const list = eliteDecks[scene.deck] || DECKS[scene.deck].list;
  assert.equal(new Set(art.cards).size,3);
  for (const card of art.cards) {
    assert.equal(card.kind,'pokemon');
    assert.ok(list[card.id]>0,scene.name+' / '+card.name);
  }
  assert.equal(art.background,environment(scene));
  assert.ok(art.fans.length >= 3);
  assert.equal(new Set(art.fans.map(f=>f.role)).size,art.fans.length);
  for (const {url} of art.fans) {
    assert.ok(!portraits.has(url),url);
    portraits.add(url);
    await access('public/'+url);
  }
  await access('public/'+art.trainer);
}
assert.equal(portraits.size,46);
assert.equal(entrance(),undefined);
console.log('All 13 league introductions have valid deck members and layers');

const pool = entrance(route.find(r=>r.name==='Misty'));
assert.deepEqual(new Set(ceruleanCast.map(c=>c.id)),new Set(pool.cards.map(c=>c.id)));
for (const src of brockSources(pool.cards,ceruleanPaintings,ceruleanCast)) await access("public/"+src.url);
const scans = pool.cards.map(({id})=>({id,imgLarge:'/card-art/'+id+'.png'}));
assert.deepEqual(brockSources(scans, {'entrances-gym1-53':'custom.webp'}, ceruleanCast), [
  {url:'/card-art/gym1-56.png',painting:false},
  {url:'custom.webp',painting:true},
  {url:'/card-art/gym1-10.png',painting:false}
]);
const pewter = entrance(route.find(r=>r.name==='Brock'));
assert.deepEqual(new Set(cast.map(c=>c.id)),new Set(pewter.cards.map(c=>c.id)));
for (const src of brockSources(pewter.cards,pewterPaintings)) {
  assert.ok(src.painting);
  await access('public/'+src.url);
}
await access('public/art/entrances/pewter-rock.webp');
const electric = entrance(route.find(r=>r.name==='Lt. Surge'));
assert.deepEqual(new Set(vermilionCast.map(c=>c.id)),new Set(electric.cards.map(c=>c.id)));
for (const src of brockSources(electric.cards,vermilionPaintings,vermilionCast)) await access("public/"+src.url);
const garden = entrance(route.find(r=>r.name==='Erika'));
assert.deepEqual(new Set(celadonCast.map(c=>c.id)),new Set(garden.cards.map(c=>c.id)));
for (const src of brockSources(garden.cards,celadonPaintings,celadonCast)) await access("public/"+src.url);

const expectedTeams = {
  'Koga': ['gym2-9', 'gym2-47', 'gym2-50'],
  'Sabrina': ['gym2-55', 'gym2-58', 'gym2-16'],
  'Blaine': ['gym2-32', 'gym2-31', 'gym2-1'],
  'Giovanni': ['gym2-42', 'gym2-44', 'gym2-45'],
  'Lorelei': ['base3-2', 'base1-25', 'base3-10'],
  'Bruno': ['base1-7', 'base3-7', 'base1-8'],
  'Agatha': ['base3-34', 'base3-6', 'base3-5'],
  'Lance': ['base1-6', 'base1-18', 'base3-4'],
  'Champion Gary': ['base4-19', 'base4-63', 'base4-46'],
};
assert.equal(leagueLineups.size, Object.keys(expectedTeams).length);
for (const [name,[,,accent,approved]] of leagueLineups) {
  const scene=route.find(s=>s.name===name);
  assert.ok(entrance(scene).cards.length);
  assert.deepEqual(approved.map(([id]) => id), expectedTeams[name], name);
  assert.deepEqual(approved.map(([,role]) => role), ['rear','middle','front'], name);
  for (const [id] of approved) {
    assert.ok(entrance(scene).cards.some(card => card.id === id));
    await access('public/art/entrances/' + id + '.webp');
  }
  assert.match(accent,/^#[a-f0-9]{6}$/i);
}
