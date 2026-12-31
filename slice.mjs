// Split source sheets by transparent gutters. Preserve native sampling and true alpha.
// The manifest supplies registration on the 1024 canvas rather than storing empty margins.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
const root='avatars/kit/';
mkdirSync(root,{recursive:true});
const index={};
function sheet(name,cells){
 const path='studies/15/'+name+'.webp';
 if(!existsSync(path))throw Error('Missing source sheet '+path);
 const [w,h]=execFileSync('identify',['-format','%w %h',path]).toString().split(' ').map(Number);
 const raw=execFileSync('convert',[path,'-depth','8','rgba:-'],{maxBuffer:16e6});
 const s=Math.max(w,h)/540;
 for(const [key,x,y,X,Y] of cells){
  const l=Math.round(x*s),t=Math.round(y*s),r=Math.min(w,Math.round(X*s)),b=Math.min(h,Math.round(Y*s));
  let left=r,top=b,right=l,bottom=t;
  const seen=new Uint8Array(w*h);
  // Reject isolated pixels and debris from neighbouring cells.
  for(let j=t;j<b;j++)for(let i=l;i<r;i++){
    const start=j*w+i;
    if(seen[start]||raw[4*start+3]<30)continue;
    const cluster=[start];seen[start]=1;
    for(let n=0;n<cluster.length;n++){
      const u=cluster[n];
      for(const p of [u-1,u+1,u-w,u+w]){
        if(p%w<l||p%w>=r||p<t*w||p>=b*w||seen[p]||raw[4*p+3]<15)continue;
        seen[p]=1;cluster.push(p);
      }
    }
    if(cluster.length<Math.min(1000,(r-l)*(b-t)*.002))continue;
    for(const p of cluster){
      seen[p]=2;
      left=Math.min(left,p%w);right=Math.max(right,p%w);
      top=Math.min(top,p/w|0);bottom=Math.max(bottom,p/w|0);
    }
  }
  const width=right-left+1,height=bottom-top+1;
  if(width<2||height<2)throw Error(key);
  const out=Buffer.alloc(width*height*4);
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const p=j*w+i;if(seen[p]!==2)continue;
   const o=4*((j-top)*width+i-left);
   out.writeUInt32LE(raw.readUInt32LE(p*4),o);
   if(out[o+3]>230)out[o+3]=255;
  }
  execFileSync('convert',['-size',width+'x'+height,'-depth','8','rgba:-','-define','webp:lossless=true',root+key+'.webp'],{input:out});
  index[key]={source:name,box:[left,top,width,height]};
  console.log(key,[left,top,right,bottom].map(n=>Math.round(n/s)).join(' '));
 }
}
sheet('coatsA',[
 ['Bluff',0,0,270,180],['Academy',270,0,540,180],
 ['Woodland',0,180,261,360],['Ranger',261,180,540,360]]);
// sheets
sheet('braid',[['Braid',0,0,260,283],['Ponytail',260,0,540,255],['Short',0,271,259,540],['Waves',259,255,540,540]]);
sheet('hats',[['Spruce',0,0,270,250],['Artist',270,0,540,250],['Cap',0,250,270,540],['Brass',270,250,540,540]]);
const rows=[0,76,152,218,287,360];
sheet('turns',['Attentive','Gentle','Focus','Poised','Extra'].flatMap((style,i)=>{
 const y=rows[i],end=rows[i+1];
 return [[style+'L',12,y,81,end],[style+'R',82,y,173,end],
 ['Soft','Arched','Lifted','Bold','ExtraB'].map((k,j)=>[k+'L',182,y,269,end])[i],
 [['Soft','Arched','Lifted','Bold','ExtraB'][i]+'R',270,y,379,end],
 [['Quiet smile','Laugh','Grin','Calm','Smirk'][i],405,y,511,end]];
}).filter(([k])=>!k.startsWith('Extra')));
sheet('baseA',[
 ['face1',0,0,270,262],['face2',270,0,540,262],['face3',0,263,270,540],['face4',270,263,540,540]]);
sheet('baseB',[
 ['face5',0,0,270,267],['face6',270,0,540,267],['face8',0,267,270,540],['face9',270,267,540,540]]);
sheet('coatsB',[
 ['Harbor',0,0,270,136],['Meadow',270,0,540,136],['Coast',0,136,270,270],['Pass',270,136,540,270]]);
sheet('hair',[
 ['Breeze',0,0,180,178],['Curls',180,0,360,178],['Part',360,0,540,178],
 ['Crop',0,179,164,349],['Fringe',164,179,360,349],['Tousled',360,179,540,349],
 ['Undercut',0,349,170,540],['Wisp',170,349,368,540],['Feather',368,349,540,540]]);
for(const [name,src,crop] of [['Sculpted','pass','69x69+424+339'],['Button','woodland','62x49+364+343']]){
 const key='nose'+name;
 execFileSync('convert',['avatars/poses/left/'+src+'/nose.webp','-crop',crop,'+repage','-define','webp:lossless=true',root+key+'.webp']);
 index[key]={source:src};
}
writeFileSync(root+'index.json',JSON.stringify(index,null,2)+'\n');
