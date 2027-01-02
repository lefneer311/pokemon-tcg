import { route } from "../public/kanto.js";
import { expeditions } from "../public/exchanges.js";
import { musicTrack, smoothLoop } from '../public/music-player.js';
import assert from 'node:assert/strict';
import { tunes, battleTheme, playlist, advance } from '../public/soundtrack.js';

const all = Object.keys(tunes);
assert.equal(all.length, 36);
assert.equal(playlist().mode, 'default');
assert.deepEqual(playlist({songs:['unknown']}).songs, all);
const allowed = ['story','summit','grove','relay'];
const list = playlist({mode:'shuffle',songs:[...allowed,'story','missing']});
let previous;
for (let round=0; round<50; round++) {
  const seen = new Set();
  for (const _ of allowed) {
    const next = advance(list);
    assert.notEqual(next, previous);
    seen.add(next);
    previous = next;
  }
  assert.deepEqual(seen,new Set(allowed));
}
const one = playlist({mode:'shuffle',songs:['drift']});
assert.equal(advance(one),'drift');
assert.equal(advance(one),'drift');
console.log('Soundtrack selection and shuffle passed');

// Model two channels with a hard discontinuity at the wrap.
for (const beats of [64,72]) {
  const length=beats*1000;
  const channels=[1,-1].map(sign=>Float32Array.from({length},(_,i)=>sign*(i/length-.5)));
  const buffer={length,sampleRate:8000,numberOfChannels:2,getChannelData:i=>channels[i]};
  const middle=channels[0].slice(500,-500);
  smoothLoop(buffer,beats);
  for(const x of channels) {
    assert.ok(Math.abs(x[0]-x.at(-1))<.001);
    assert.ok(Math.abs(x[0])>.01);
    assert.ok(x.every(Number.isFinite));
  }
  assert.deepEqual(channels[0].slice(500,-500),middle);
}

// Without Web Audio, a paused or interrupted media element must be reusable.
let element;
globalThis.Audio=class {
  constructor(url) { element=this; this.url=url; }
  async play() { this.paused=false; }
  pause() { this.paused=true; }
  load() { this.error=null; }
};
let ended=false;
const track=musicTrack('ferry',()=>{ ended=true; });
await track.play();
assert.equal(element.url,'audio/ferry.mp3');
assert.equal(element.loop,true);
track.pause();
assert.ok(track.paused);
element.error=true;

await track.play();
assert.equal(element.error,null);
assert.equal(track.paused,false);
const shuffle=musicTrack('iron',()=>{ ended=true; },3);
await shuffle.play();
assert.equal(element.loop,false);
for(let i=0;i<2;i++) {
  element.onended();
  assert.equal(ended,false);
  assert.equal(element.currentTime,0);
}
element.onended();
assert.ok(ended);
delete globalThis.Audio;
console.log('Loop boundary and fallback playback passed');

const leaders = route.filter(scene => scene.badge || scene.featured || scene.name==="Champion Gary");
const themes = [...leaders, ...expeditions].map(battleTheme);
assert.equal(new Set(themes).size, 17);
assert.ok(themes.every(id => id !== 'table' && all.includes(id)));
assert.deepEqual(expeditions.map(battleTheme), ['thunderhead','whiteout','sunfall','singularity']);
assert.equal(battleTheme(), 'table');
for (const scene of route.filter(scene => !leaders.includes(scene))) assert.equal(battleTheme(scene), 'table');

// A pause during pass two must preserve both elapsed passes and the position.
let clock, source;
globalThis.fetch = async () => ({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
globalThis.AudioContext = class {
  constructor() { clock=this; this.currentTime=10; this.state='running'; }
  decodeAudioData() { return {numberOfChannels:0,length:64000,sampleRate:8000,duration:8}; }
  createGain() { return {gain:{},connect(){}}; }
  createBufferSource() {
    source={connect:node=>node,start(_,offset){this.offset=offset;},stop(time){this.until=time;},disconnect(){}};
    return source;
  }
};
const run=musicTrack('willow',()=>{},3);
await run.play();
assert.equal(source.loop,true);
assert.equal(source.until,34);
clock.currentTime=21;
run.pause();
clock.currentTime=50;
await run.play();
assert.equal(source.offset,3);
assert.equal(source.until,63);
console.log('Shuffle plays three times across pauses');

const {access} = await import('node:fs/promises');
const {hitSound} = await import('../public/attack-sounds.js');
for (const [type,name,move,n,sound] of [
  ['Fighting',"Brock's Onix",'Bind',20,'rock'], ['Fighting','Machop','Punch',20,'whap'],
  ['Fighting','Machamp','Punch',80,'thud'], ['Lightning','Pikachu','Spark',10,'sizzle'],
  ['Lightning','Pikachu','Thunderbolt',60,'jolt'], ['Grass','','',20,'leaves'],
  ['Water','','Surf',30,'splash'], ['Water','','Bubble',10,'bubbles'],
  ['Psychic','','',10,'psyche'], ['Darkness','','',30,'shadow'], ['Fire','','',30,'blaze'],
  ['Dragon','','',40,'roar'], ['Metal','','',20,'metal'], ['Colorless','','Gust',20,'gust'],
  ['Colorless','','',10,'hit'], ['Water','','',0,'guard'],
]) {
  assert.equal(hitSound({n,notes:[]}, type,name,move),sound);
  await access('public/audio/'+sound+'.mp3');
}
assert.equal(hitSound({n:0,notes:['miss']},'Fire'),'miss');
await access('public/audio/miss.mp3');
for (const scene of leaders) {
  await access('public/audio/'+battleTheme(scene)+'-intro.mp3');
  await access('public/audio/'+battleTheme(scene)+'-crowd.mp3');
  await access('public/audio/'+battleTheme(scene)+'-venue.mp3');
}
const introTrack=musicTrack('petals',()=>{});
await introTrack.play({theme:'petals',seconds:10});
const openingSource=source;
introTrack.pause();
await introTrack.play();
assert.equal(source.offset,0);
assert.notEqual(openingSource,source);
console.log('Gym cues and type-specific combat sounds passed');

const {attachmentSound}=await import('../public/attack-sounds.js');
const {CARDS,DECKS,loadDeck}=await import('../public/cards.js');
for(const id of Object.keys(DECKS)) await loadDeck(id);
const attachments=new Set();
for(const card of Object.values(CARDS).filter(c=>c.kind==='energy')) {
  const sound='energy-'+(card.energyType.includes('|')?'multi':card.energyType.toLowerCase());
  assert.equal(attachmentSound(card,CARDS),sound);
  assert.equal(attachmentSound({id:card.id,uid:1},CARDS),sound);
  attachments.add(sound);
}
assert.equal(attachments.size,10);
for(const sound of attachments) await access('public/audio/'+sound+'.mp3');
assert.equal(attachmentSound({id:'base1-21',buzz:'Water'},CARDS),'energy-water');
assert.equal(attachmentSound({id:'base1-80'},CARDS),'card');
console.log('Energy attachment sounds passed for local and network card references');
