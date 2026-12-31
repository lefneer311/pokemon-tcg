import {readFileSync,writeFileSync} from 'node:fs';
import {catalog,defaults} from './catalog.mjs';
// Measured in the source sheet's 540-unit coordinate frame, always before mirroring.
// Crown, chin, lobes, ear roots, pupils, brow peaks, bridge, nose, lip seam,
// neck sides, temples, hairline and shoulders. Occluded ears are guides only.
const readings={
 Bluff:[147,9,187,176,98,123,215,115,88,81,218,84,166,86,205,90,159,66,207,75,194,91,209,112,177,131,90,186,179,186,109,85,217,76,168,46,57,278,249,263],
 Academy:[391,11,393,186,340,145,444,141,325,104,454,102,366,103,417,100,361,84,421,81,392,100,392,129,392,146,359,194,425,194,330,98,452,97,390,49,283,279,495,283],
 Woodland:[135,274,98,439,67,389,177,404,60,351,190,363,80,359,124,351,76,339,126,330,94,357,82,380,101,399,104,457,170,457,63,354,175,351,113,308,34,518,240,539],
 Ridge:[396,276,362,443,328,391,443,393,325,358,454,350,341,364,390,356,341,345,396,335,357,363,345,387,364,404,354,461,444,461,325,344,433,350,372,314,283,537,507,551],
 Harbor:[137,13,184,177,99,142,208,121,87,103,211,87,151,99,194,105,146,81,195,87,181,103,194,124,175,140,109,192,173,192,105,96,210,103,156,53,32,289,242,277],
 Meadow:[400,10,402,190,346,145,455,144,335,105,466,104,374,102,427,100,370,83,431,81,400,103,401,128,401,144,359,195,438,195,339,104,461,102,401,46,288,267,512,282],
 Coast:[144,281,187,447,105,408,214,399,93,368,212,368,157,362,200,369,152,343,201,353,187,366,202,391,179,410,108,451,170,451,109,361,214,360,164,315,32,532,242,521],
 Pass:[393,281,356,449,331,395,436,405,324,361,449,366,344,369,388,364,343,352,393,344,358,371,345,393,364,410,358,461,437,461,326,358,428,363,370,319,277,529,505,540]
};
const names='Crown|Chin|Lobe L|Lobe R|Ear top L|Ear top R|Pupil L|Pupil R|Brow L|Brow R|Bridge|Nose tip|Mouth|Neck L|Neck R|Temple L|Temple R|Hairline|Shoulder L|Shoulder R'.split('|');
const anatomy={
 // scale, crown center x, crown height, mouth width, eye widths, skin midtone
 Bluff:[3.03,515,107,145,104,55,'#ec9857'],
 Academy:[3.05,517,99,113,95,96,'#e09761'],
 Woodland:[3.02,496,109,111,57,100,'#ffc18e'],
 Ridge:[3.24,496,93,112,66,105,'#975230'],
 Harbor:[3.05,521,115,94,99,53,'#ffc28e'],
 Meadow:[2.98,519,97,155,92,92,'#eda26d'],
 Coast:[3.06,510,110,124,99,54,'#d4824c'],
 Pass:[3.11,493,97,110,62,102,'#eea164']
};
const original=JSON.parse(readFileSync('avatars/poses/forward/laboratory/landmarks.json'));
const colors=['332a32','46302c','aa4f28','30252b','302834','51362e','','39232b','eab063'];
const result={};
const kit=JSON.parse(readFileSync("avatars/kit/index.json"));
for(const [scene,d] of Object.entries(defaults)){
 const id=Object.keys(result).length+(scene==='Coast'||scene==='Pass'?2:1);
 const pose=[1,5,8].includes(id)?'Right':[2,6].includes(id)?'Forward':'Left';
 const a=readings[scene], [scale,cx,cy,w,left,right,Skin]=anatomy[scene];
 const point=(x,y)=>[Math.round(cx+(x-a[0])*scale),Math.round(cy+(y-a[1])*scale)];
 const p=Object.fromEntries(names.map((name,i)=>[name,point(a[i*2],a[i*2+1])]));
 for(const [side,width,sign] of [['L',left,-1],['R',right,1]]){
   const [x,y]=p['Pupil '+side];
   p['Outer '+side]=[x+sign*Math.round(width*.5),y-6];
   p['Inner '+side]=[x-sign*Math.round(width*.5),y+3];
   p['Lid '+side]=[x,y-16];
   p['Jaw '+side]=[Math.round((p['Lobe '+side][0]+p.Chin[0])*.5),p.Chin[1]-65];
   p['Lip '+side]=[p.Mouth[0]+sign*Math.round(w/2),p.Mouth[1]+Math.round(sign*(p['Pupil R'][1]-p['Pupil L'][1])*.37)];
 }
 p.Clavicle=[Math.round((p['Neck L'][0]+p['Neck R'][0])/2),768];
 p.Bow=[cx+(pose==='Right'?-145:145),cy+42];
 const ear=p['Ear top '+(pose==='Right'?'L':'R')];
 p.Helix=[ear[0]+(pose==='Right'?-21:21),ear[1]+32];
 const [hair,length,eyes,brows,nose,mouth,jacket,glasses='None',headwear='None']=d;
 const factor=scale*540/1254;
 const [l,t]=kit["face"+id].box;
 const origin=[cx+l*factor-a[0]*scale,cy+t*factor-a[1]*scale];
 result[scene]={scene,id,origin,factor,base:[1,4,6,9].includes(id)?'Boy':'Girl',pose,profile:'studio15/'+scene,visible:pose==='Right'?'L':pose==='Left'?'R':'LR',points:p,scale,bindings:{...original.bindings,piercings:['Helix',pose==='Right'?'Lobe L':'Lobe R']},limits:original.limits,
 choices:Object.fromEntries(Object.entries(catalog).map(([k,[, ...values]])=>[k,values])),
 defaults:{hair,length,eyes,brows,nose,mouth,jacket,glasses,headwear,earrings:'None',piercings:'None'},
 colors:{Skin,Hair:'#'+colors[id-1],Iris:'#563222',Frames:'#c79652',Primary:'#4d6079',Secondary:'#e9be89',Hat:'#39394a',Tie:'#a34e2e'}};
}
writeFileSync('avatars/ensemble.json',JSON.stringify(result,null,2)+'\n');
