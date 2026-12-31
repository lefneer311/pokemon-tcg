// Rasterize each registered surface independently, at two samples per axis.
import {existsSync} from 'node:fs';
// Shared paper coordinate field keeps the tooth stationary across swaps.
import {execFileSync} from 'node:child_process';
const N=2048;
let seed=42381;
function next(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296-.5;
}
function wash(span){
  const width=Math.ceil(N/span)+2;
  const field=Float32Array.from({length:width*width},next);
  return (x,y)=>{
    x/=span;y/=span;
    const u=x%1,v=y%1,k=Math.floor(x)+Math.floor(y)*width;
    return (1-v)*((1-u)*field[k]+u*field[k+1])+v*((1-u)*field[k+width]+u*field[k+width+1]);
  };
}
const tooth=[1,2,4,8,18,42,105].map(wash),dx=wash(10),dy=wash(9);
const paper=new Float32Array(N*N);
for(let i=0;i<paper.length;i++){
  for(const noise of tooth)paper[i]+=noise(i%N,Math.floor(i/N));
}
const strengths={head:5,body:5,coat:10,rear:8,sweep:8,cotton:7,eyes:4,brows:5,nose:4,mouth:4,contact:0};
const opts={maxBuffer:32*1024**2};
for(const name of Object.keys(strengths)){
  if(existsSync(name+".png"))throw Error("Use a fresh export directory to preserve registered artwork");
  if(!existsSync(name+".raw.png"))throw Error("Missing intermediate "+name);
}
for(const [name,strength] of Object.entries(strengths)){
  const bytes=execFileSync('convert',['-background','none',name+'.raw.png','-depth','8','rgba:-'],opts);
  if(bytes.length!==N*N*4)throw Error(name);
  const out=Buffer.alloc(bytes.length);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const i=y*N+x;
    const sx=x+Math.round(dx(x,y)*1.55),sy=y+Math.round(dy(x,y)*1.55);
    if(sx<0||sy<0||sx>=N||sy>=N)continue;
    const j=(sy*N+sx)*4;
    if(!bytes[j+3])continue;
    const value=paper[i]*strength;
    for(let c=0;c<3;c++)out[i*4+c]=Math.max(0,Math.min(255,Math.round(bytes[j+c]+value)));
    out[i*4+3]=bytes[j+3];
  }
  execFileSync('convert',['-size','2048x2048','-depth','8','rgba:-','-filter','Box','-resize','1024x1024','PNG32:'+name+'.png'],{input:out});
}
