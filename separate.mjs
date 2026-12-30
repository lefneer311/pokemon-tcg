// Registration of the approved 1024 cel. Cut ownership masks at native resolution.
// Each visible sample is copied exactly once. Only covered areas need underpaint.
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const dir='avatars/poses/forward/laboratory';
mkdirSync(dir,{recursive:true});
const convert=(args,input)=>execFileSync('convert',args,{input,maxBuffer:12e6});
const source=convert(['studies/lab-10/figure.webp','-depth','8','rgba:-']);
const hidden=convert(['studies/lab-11/base.png','-channel','A','-level','2%,98%','+channel','-resize','1024x1024','-depth','8','rgba:-']);
const names=['coat','skin','nape','eyes','brows','nose','smile','sweep','wire','hoops','piercings'];
const parts=Object.fromEntries(names.map(k=>[k,Buffer.alloc(source.length)]));
// Rasterize trace polygons at pixel centers without softening any original marks.
function region(...points){
 const mask=new Uint8Array(1024*1024);
 for(let y=0;y<1024;y++){
   const cuts=[];
   for(let i=0;i<points.length;i+=2){
     const j=(i+2)%points.length;
     if((points[i+1]>y)!==(points[j+1]>y))
       cuts.push(points[i]+(y-points[i+1])*(points[j]-points[i])/(points[j+1]-points[i+1]));
   }
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2)mask.fill(1,y*1024+Math.ceil(cuts[i]),y*1024+Math.ceil(cuts[i+1]));
 }
 return mask;
}
const skin=region(337,441,340,429,367,413,382,426,385,398,380,367,398,341,421,322,432,307,492,247,511,210,552,202,606,201,647,220,684,270,701,341,706,390,714,383,735,360,760,355,790,421,740,482,707,497,700,494,692,524,671,561,667,621,662,708,662,732,674,761,654,812,658,877,640,951,575,879,552,851,541,802,465,728,452,704,452,627,442,576,431,554,417,540,411,521,393,522,368,505,342,478);
// The hair covers the left ear and a wedge of shadow on the forehead.
const hairline=region(0,0,1024,0,1024,379,762,375,745,358,729,359,709,394,703,442,698,360,681,307,646,239,621,221,554,223,523,229,501,304,466,316,419,315,389,366,386,418,405,465,409,521,0,521);
const jaw=region(400,477,698,477,700,494,694,514,688,531,682,545,673,558,669,570,665,621,454,621,449,575,440,566,429,554,420,537,413,519,409,505);
const swing=region(0,380,384,380,395,431,408,469,411,498,415,521,0,521);
const leftEye=region(386,373,413,353,435,345,473,346,499,359,504,388,483,406,410,407);
const rightEye=region(576,386,578,352,600,334,646,329,689,345,677,384,620,397);
const lobeL=region(377,508,388,498,398,498,401,508,394,518,413,517,413,555,405,562,389,559,376,548);
const lobeR=region(700,492,717,489,715,475,723,469,734,485,738,523,712,535,702,521);
const arm=region(691,343,707,342,729,362,723,367,708,356,695,360);
function stroke(radius,...p){
 const mask=new Uint8Array(1024*1024);
 for(let i=2;i<p.length;i+=2){
   const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
   for(let t=0;t<=1;t+=.02){
     for(let j=-radius;j<=radius;j++)for(let k=-radius;k<=radius;k++)
       if(j*j+k*k<=radius*radius)mask[Math.round(y+t*dy+j)*1024+Math.round(x+t*dx+k)]=1;
   }
 }
 return mask;
}
const rim=stroke(6,384,376,388,364,397,354,414,346,434,341,452,340,478,342,494,348,506,357,514,370,517,389,512,409,503,425,489,438,469,447,450,451,430,450,414,445,398,432,389,417,384,396,384,376);
const rimR=stroke(5,564,368,569,353,581,340,602,331,629,326,650,325,667,328,681,334,691,346,694,361,693,382,688,400,678,415,661,427,647,433,626,435,609,432,592,426,580,415,570,397,564,382,564,368);
const jacket=region(0,598,400,598,450,611,455,615,457,704,489,742,547,793,567,818,575,879,640,951,658,877,654,812,674,761,662,732,662,708,669,618,1024,618,1024,1024,0,1024);
const browEnd=region(392,337,403,325,415,318,428,315,443,315,465,318,474,332,450,330,430,329,414,330);
const copy=(dst,i,src,j=i)=>{dst.writeUInt32LE(src.readUInt32LE(j),i)};
for(let n=0;n<1024*1024;n++){
 const x=n%1024,y=n>>10,i=n*4;
 const [r,g,b,a]=source.subarray(i,i+4);
 const box=(l,t,w,h)=>x>=l&&x<w&&y>=t&&y<h;
 const flesh=r>155&&r-g>42&&g-b>16;
 const strand=box(447,294,490,320)&&y<314||box(400,312,430,350)&&x<420-(y-314)*.75;
 const nearEar=box(337,410,411,521)||box(700,357,789,495);
 const frame=rim[n]||rimR[n]||box(502,381,523,408)||box(557,377,581,407)||box(512,357,567,380)||arm[n]||box(363,373,385,389);
 let key;
 if(jacket[n]||y>610&&!skin[n])key='coat';
 else if(lobeL[n]||lobeR[n])key='hoops';
 else if(box(755,388,779,431)||box(729,468,748,484))key='piercings';
 else if(frame)key='wire';
 else if(box(557,286,689,341)&&!(x>=681&&y<304)||box(405,310,516,348)&&x>420-(y-314)*.75&&y>312+(x-425)*.05)key='brows';
 else if(leftEye[n]||rightEye[n]||box(410,346,518,401)||box(572,330,686,386))key='eyes';
 else if(box(521,406,581,485))key='nose';
 else if(box(498,494,630,556))key='smile';
 else if(hairline[n]||swing[n]||box(392,225,555,317)||box(402,312,445,341)||box(625,194,708,320)||box(696,325,713,429)||nearEar&&x>=700&&y<387||strand)key='sweep';
 else if(y>=487&&y<=615&&!jaw[n]&&(x<416||y>493)&&!flesh)key='nape';
 else key='skin';
 if((x<402&&y<370||x>681&&y<305)&&key==='eyes')key='sweep';
 if(box(385,380,398,413)&&key==='eyes')key='sweep';
 if(box(391,353,397,371)&&key==='eyes')key='sweep';
 if(y>491&&y<577&&x>407&&x<704){
    // Retain ink just outside the cheek contour on each scanline.
    if(x<490||x>640){
      if(x<451&&y>=520&&x>409||x>665&&x<703&&y>495){
        let d=x<490?4:-4;
        for(let j=0;j<4;j++)if(source[i+d*j]>144)key='skin';
      }
    }
 }
 if(y>578&&y<611&&(x<453-(610-y)*.12||x>666+(610-y)*.1))key='nape';
 if(key==="skin"&&box(380,280,684,420)&&r<232)key="sweep";
 if(key==="skin"&&box(690,285,714,440))key="sweep";
 if(key==="eyes"&&y<355&&x>492&&x<532)key="sweep";
 if(key==="brows"&&x>583&&y>=333&&x<665)key="eyes";
 if(key==="sweep"&&box(389,370,403,383)&&!flesh)key="eyes";
 // Occluded tips of the left brow continue under the fringe. The exposed
 // portion ends where the overlying lock or shadow starts.
 if(key==='brows'&&x<477&&(y<315||y>329&&x<456||x<425&&y>325||y<318&&x>449))key='sweep';
 if(key==='eyes'&&x<402&&y>378&&r>100)key='sweep';
 if(key==='eyes'&&box(387,369,405,382)&&r>100)key='sweep';
 if(key==='sweep'&&box(390,360,411,385)&&r<90)key='eyes';
 if(key==='eyes'&&x<400&&y<371)key='sweep';
 if(key==='eyes'&&x>590&&y<335)key='sweep';
 if(key==='skin'&&y>=559&&y<609&&x>665&&r<85&&x>668+(590-y)*.12)key='nape';
 if(key==='eyes'&&x<407&&y<368)key='sweep';
 if(key==='brows'&&x>450&&x<505&&y<318)key='sweep';
 if(key==='brows'&&x<423&&y<318)key='sweep';
 if(key==='brows'&&x>551&&x<573&&y>338)key='sweep';

 if(key==='eyes'&&x>487&&x<524&&y<359)key='sweep';

 if(y>497&&y<=521&&x>367&&x<414&&key==='sweep')key='nape';
 if(x>=730&&x<773&&y>360&&y<494&&key==='sweep'&&flesh)key='skin';
 if(x>=724&&x<=760&&y<390&&y>359&&key==='sweep'&&
    ((x-742)/19)**2+((y-388)/28)**2<=1)key='skin';
 // Assign original ring interiors to the hair behind the hoop. With a
 // different hairstyle the hole should show the new background instead.
 if(key==='hoops'&&x<415&&((x-397)/7)**2+((y-530)/12)**2<1&&r<85)key='nape';
 if(key==='hoops'&&x>708&&x<722&&y>490&&y<526&&r<74&&g<67)key='nape';
 if(a)copy(parts[key],i,source);
 if(key==='skin'||a!==255)continue;
 // Rebuild occluded scalp and temples. Preserve the master's grain under small
 // facial strokes with clean neighboring samples from the same skin plane.
 const clean=((238+(y%48))*1024+536+(x%96))*4;
 if(key==='sweep'&&browEnd[n]){
   const j=((y-19)*1024+1078-x)*4;
   copy(parts.brows,i,source,source[j]<119?j:(322*1024+440+x%10)*4);
 }
 if(key==='wire'){
   if(x<382&&y<411){
     // Follow the strand behind the left hinge, using the adjacent ink
     // and the grain from the dark root of the curl.
     const lock=((y-158)*1024+x-74)*4;
     copy(parts.sweep,i,source,lock);
     for(let c=0;c<3;c++)parts.sweep[i+c]=Math.min(parts.sweep[i+c],source[(305*1024+314+x%8)*4+c]+5);
   }
   if(x>=699&&y<369)copy(parts.sweep,i,source,i-22*4096+8*4);
 }
 if(key==='sweep'||key==='nape'||key==='wire'&&(x<383||x>=700)){
   if(y<525)copy(parts.skin,i,hidden,i-4096*(x<420&&y>330?8:6));
 }else if(key==='piercings'||key==='hoops'){
   const j=i-4096*(x<520?8:6);
   if(hidden[j+3]>80&&y<=(x<520?521:494))copy(parts.skin,i,hidden,j);
   else if(x<415&&x>369+(y-517)*.82||x<713&&x>690&&y<509)
     copy(parts.nape,i,source,((y-332)*1024+x-12-(x>690?325:0))*4);
 }else if(key!=='coat')copy(parts.skin,i,source,clean);
}
// The knit opening is narrower than the linen V. Continue the neck
// behind the ribbing using the clean underpainting and the original edges.
parts.knitNeck=Buffer.from(parts.skin);
for(let y=696;y<900;y++)for(let x=440;x<=680;x++){
 const i=(y*1024+x)*4;
 const edge=x<462||x>654;
 copy(parts.knitNeck,i,edge?parts.skin:hidden,edge?
   ((685+(y%10))*1024+x)*4:((y-448)*1024+x)*4);
 if(!edge){
   const w=Math.min(1,(y-696)/28);
   for(let c=0;c<3;c++)parts.knitNeck[i+c]=Math.round(parts.knitNeck[i+c]*w+parts.skin[((682+y%12)*1024+x)*4+c]*(1-w));
 }
}
names.push('knitNeck');
// At the lobe the original hoop extends beyond the silhouette. When the
// hoop is absent use the unobscured lock from the upper sweep to bridge
// the missing texture. Keep this separate from the exact default edge.
parts.uncovered=Buffer.from(parts.nape);
for(let y=489;y<564;y++){
 for(let x=376;x<735;x++){
   const i=(y*1024+x)*4;
   if(x<414&&y>=510&&x<411+(y-520)*.34){
     const edge=375+34*Math.sin((y-510)*Math.PI/108);
     if(x<edge){parts.uncovered[i+3]=0;continue}
     if(parts.skin[i+3]>128&&y<522)continue;
     const j=((y-350)*1024+x-71)*4;
     copy(parts.uncovered,i,source,j);
     for(let c=0;c<3;c++)parts.uncovered[i+c]=Math.min(parts.uncovered[i+c],source[(302*1024+322+x%10)*4+c]+4);
     parts.uncovered[i+3]=Math.round(255*Math.min(1,x-edge));
   }
   if(x>=698&&y>=494&&y<545){
     const edge=705+11*(1-Math.cos((y-494)*Math.PI/50))/2;
     const j=((y-298)*1024+x-393)*4;
     copy(parts.uncovered,i,source,j);
     parts.uncovered[i+3]=Math.round(255*Math.max(0,Math.min(1,edge-x)));
   }
 }
}
names.push('uncovered');
for(const [key,data] of Object.entries(parts)){
 convert(['-size','1024x1024','-depth','8','rgba:-','-define','webp:lossless=true',dir+'/'+key+'.webp'],data);
}
writeFileSync(dir+'/parts.json',JSON.stringify(names,null,2)+'\n');
