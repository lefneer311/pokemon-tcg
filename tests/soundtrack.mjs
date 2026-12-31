import { route } from "../public/kanto.js";
import { expeditions } from "../public/exchanges.js";
import { musicTrack, smoothLoop } from '../public/music-player.js';
import assert from 'node:assert/strict';
import { tunes, battleTheme, playlist, advance } from '../public/soundtrack.js';

const all = Object.keys(tunes);
assert.equal(all.length, 31);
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
  play() { this.paused=false; }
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
track.loop=false;
await track.play();
assert.equal(element.error,null);
assert.equal(track.paused,false);
assert.equal(element.loop,false);
element.onended();
assert.ok(ended);
delete globalThis.Audio;
console.log('Loop boundary and fallback playback passed');

const leaders = route.filter(scene => scene.badge);
const themes = [...leaders, ...expeditions].map(battleTheme);
assert.equal(new Set(themes).size, 12);
assert.ok(themes.every(id => id !== 'table' && all.includes(id)));
assert.deepEqual(expeditions.map(battleTheme), ['thunderhead','whiteout','sunfall','singularity']);
assert.equal(battleTheme(), 'table');
for (const scene of route.filter(scene => !scene.badge)) assert.equal(battleTheme(scene), 'table');
