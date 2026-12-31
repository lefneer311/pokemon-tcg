// A decoded loop stays on the audio clock, including when the UI thread is busy.
// The original tracks are 64 beats long. Carry a quiet beat-aligned reflection
// across the splice without trimming a beat or moving the downbeat.
export function smoothLoop(buffer, beats = 64) {
  const beat = Math.round(buffer.length / beats);
  const span = Math.floor(beat * .45);
  const ramp = Math.min(span, Math.round(buffer.sampleRate * .004));
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = -span; i < span; i++) {
      const j = i < 0 ? data.length + i : i;
      const distance = i < 0 ? -1-i : i;
      const gain = distance >= ramp ? 1 : .5 - .5*Math.cos(Math.PI*distance/ramp);
      // Samples for the reflection are outside both modified regions.
      const tail = data[data.length-beat+i] * (.5 + .5*Math.cos(Math.PI*i/span));
      data[j] = data[j]*gain + tail*.18;
    }
  }
  return buffer;
}

const buffers = new Map();
async function decode(ctx, id) {
  if (buffers.has(id)) return buffers.get(id);
  const response = await fetch('audio/'+id+'.mp3');
  if (!response.ok) throw Error('Audio HTTP '+response.status);
  const buffer = smoothLoop(await ctx.decodeAudioData(await response.arrayBuffer()), id==='starlit'?72:64);
  // Only retain a menu and a battle sized pair, even on long shuffle sessions.
  if (buffers.size >= 2) buffers.delete(buffers.keys().next().value);
  buffers.set(id,buffer);
  return buffer;
}

let context;
export function musicTrack(id, ended, plays=Infinity) {
  let source, fallback, start, offset=0, generation=0, completed=0, paused=true;
  const volume = id==='table' ? .28 : .22;
  function finish() {
    paused=true;
    source=null;
    offset=0;
    ended();
  }
  return {
    get paused() { return fallback ? fallback.paused : paused; },
    resume() {
      if (!fallback && context && context.state!=='running') context.resume().catch(()=>{});
    },
    async play() {
      if (fallback) {
        if (fallback.error) fallback.load();
        return fallback.play();
      }
      const version=++generation;
      paused=false;
      try {
        context ??= new AudioContext();
        this.resume();
        const buffer=await decode(context,id);
        if (version!==generation) return;
        source=context.createBufferSource();
        source.buffer=buffer;
        source.loop=true;
        const level=context.createGain();
        level.gain.value=volume;
        source.connect(level).connect(context.destination);
        source.onended=finish;
        start=context.currentTime-offset;
        // Schedule the whole run on the audio clock so intermediate joins are gapless.
        source.start(0,offset % buffer.duration);
        if (Number.isFinite(plays)) source.stop(start + buffer.duration * plays);
      } catch {
        if (version!==generation) return;
        // Local app schemes and older browsers may only support media elements.
        fallback=new Audio('audio/'+id+'.mp3');
        fallback.volume=volume;
        fallback.loop=plays===Infinity;
        fallback.onended=()=>{
          if (++completed >= plays) {
            completed=0;
            finish();
          } else {
            fallback.currentTime=0;
            fallback.play().catch(()=>{});
          }
        };
        return fallback.play();
      }
    },
    pause() {
      generation++;
      if (fallback) return fallback.pause();
      paused=true;
      if (source) {
        offset=context.currentTime-start;
        source.onended=null;
        source.stop();
        source.disconnect();
        source=null;
      }
    }
  };
}
