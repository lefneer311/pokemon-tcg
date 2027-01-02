import {createRequire} from "node:module";
// Lark, Stage 03. Local axes point right, down and anterior. Units are native pixels.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const {rings}=JSON.parse(readFileSync(new URL('assets/three-quarter/lark-r3/projection.json',import.meta.url)));
const {sin,cos,PI,sqrt}=Math;
const series=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(2*i/n-1));
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
const unit=a=>a.map(x=>x/Math.hypot(...a));
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const rotate=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
const angles=[-9,-42,6];
export function project([x,y,z]){
  const [a,b,c]=angles.map(v=>v*PI/180);
  [y,z]=rotate(-y,z,a);
  [z,x]=rotate(z,x,b);
  [x,y]=rotate(x,y,c);
  return [598+x,340-y,z];
}

// Both optical axes terminate at this point in head space.
const target=[-60,120,3000];
function socket(side){
  const center=[side*106,78,145],radius=88;
  const axis=unit(add(target,center,-1));
  const horizontal=unit(cross([0,1,0],axis)),vertical=cross(axis,horizontal);
  function disk(r){
    const origin=add(center,axis,sqrt(radius**2-r**2));
    return series(t=>add(add(origin,horizontal,r*cos(t*PI)),vertical,r*sin(t*PI)));
  }
  // Lids follow the globe independently of the iris normal.
  function lid(h){
    return series(t=>{
      const y=5-6*t+h*(1-t*t), longitude=side*(side===1 ? .22+.91*t : .06+.73*t);
      const r=sqrt(radius**2-y*y);
      return add(center,[r*sin(longitude),y,r*cos(longitude)]);
    });
  }
  const ridge=series(t=>[side*(110+65*t),15-21*(1-t*t)-5*t,263-36*(1+t)**1.7/2]);
  return {side,center,radius,axis,pole:add(center,axis,radius),iris:disk(28),
    pupil:disk(12),upper:lid(-34),lower:lid(24),ridge};
}
const archRadius=148;
function arch(t,y,relief=0){
  const a=.64*t,r=archRadius+relief;
  return [r*sin(a),y,122+r*cos(a)];
}
function lips(gap){
  return series(t=>arch(t,234-9*t*t+gap*(1-t*t),6*(1-t*t)));
}
const nose={bridge:[[0,76,250],[0,115,268],[0,151,309],[0,170,301],[0,182,281]],
  wings:series(t=>[36*t,182-12*Math.abs(t),281+16*sin(PI*Math.abs(t))-17*t*t])};
const sections=rings.map(([y,w,z,r])=>series(t=>[w*sin(t*1.44),y,z-r*(1-cos(t*1.44))]));
export const model={angles,pivot:[598,340],target,eyes:[socket(-1),socket(1)],nose,
  sections,midline:sections.map(s=>s[40]),ear:[260,48,42],chin:[0,364,260],
  archRadius,teeth:series(t=>arch(t,237)),upper:lips(1),lower:lips(10),open:lips(57)};

const ink='#292638',teal='#006963',gold='#a84b24',paper='#fff5df';
const path=(points,view)=>points.map(p=>view(p).slice(0,2).map(v=>v.toFixed(2)).join(',')).join(' ');
const line=(pts,v,color=ink,width=2,opacity=1,fill='none')=>
  `<polyline points="${path(pts,v)}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" fill="${fill}"/>`;
const dot=([x,y],r=4,color=gold)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="white"/>`;
const label=(x,y,s,size=20)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${ink}">${s}</text>`;
const wrap=(body,w=1254,h=1254)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="DejaVu Sans" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`);
function contours(v,guide,open=false){
  let out='';
  if(guide){
    for(const s of sections.slice(1)){
      const start=s.findIndex(p=>v(p)[0]===Math.min(...s.map(q=>v(q)[0])));
      out+=line(s.slice(start),v,teal,1,.44);
    }
    out+=line(model.midline.slice(1),v,paper,2);
    for(const p of [model.ear,model.chin])out+=dot(v(p));
  }
  for(const e of model.eyes){
    const id='eye'+e.side;
    const rim=[...e.upper,...e.lower.slice().reverse(),e.upper[0]];
    if(guide)out+=dot(v(e.center),e.radius,'#ffffff33')+line(e.iris,v,teal,1.5);
    out+=line(rim,v,ink,2,1,paper)+`<clipPath id="${id}"><polygon points="${path(rim,v)}"/></clipPath><g clip-path="url(#${id})">`;
    out+=line(e.iris,v,ink,2,1,'#649e96')+line(e.pupil,v,ink,1,1,ink)+'</g>';
    out+=line(e.upper,v,ink,4)+line(e.ridge,v,ink,4);
    if(guide)out+=line([e.center,e.pole],v,gold,2)+dot(v(e.pole));
  }
  out+=line(nose.bridge,v)+line(nose.wings,v);
  if(guide)out+=line(model.open,v,gold)+line(model.teeth,v,teal);
  return out+line(model.upper,v,ink,3)+line(open?model.open:model.lower,v);
}

function sheet(){
  const plan=([x,,z])=>[305+x,540-z];
  const mouth=([x,,z])=>[920+2*x,410-2*(z-220)];
  const all=([x,,z])=>[660+x*.18,1130-z*.18];
  let out='<rect width="100%" height="100%" fill="#f8f5ed"/>';
  out+=label(46,58,'LARK    /    03     •     Depth and fixation',30);
  out+=label(46,126,'01    Sockets from above')+label(677,126,'02    Dental arch from above');
  for(const e of model.eyes){
    out+=dot(plan(e.center),e.radius,'#e1eae7')+line(e.upper,plan,ink,3)+line(e.lower,plan,teal);
    out+=line(e.iris,plan,teal,4)+line([e.center,add(e.center,e.axis,220)],plan,gold);
    out+=dot(plan(e.center))+dot(plan(e.pole));
    out+=line([e.center,target],all,teal,2)+dot(all(e.center));
  }
  out+=line(nose.bridge,plan)+line(nose.wings,plan);
  out+=line(model.teeth,mouth,teal,4)+line(model.upper,mouth,ink,3);
  for(const i of [0,40,80])out+=dot(mouth(model.upper[i]));
  out+=label(678,475,'Teeth in teal   /   lip envelope in ink',17);
  out+=label(46,576,'03    Shared target')+dot(all(target),6)+label(671,598,'T',17);
  const profile=([,y,z])=>[1220-1.33*z,662+y*1.33];
  out+=label(844,576,'04    Profile');
  for(const p of [model.midline.slice(5),nose.bridge,nose.wings,model.upper,model.lower,model.eyes[1].ridge])out+=line(p,profile);
  out+=line(model.open,profile,gold)+line(model.teeth,profile,teal,3);
  const e=model.eyes[1];
  out+=dot(profile(e.center),e.radius*1.33,'#00696318')+line(e.iris,profile,teal,3);
  out+=label(46,1180,'Head space   /   positive depth points up in plan and left in profile.',18);
  return wrap(out);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const sharp=createRequire(import.meta.url)('sharp');
  const dest=process.argv[2];
  mkdirSync(dest,{recursive:true});
  writeFileSync(dest+'/geometry.json',JSON.stringify(model)+'\n');
  for(const name of ['construction','contour','opening']){
    // Composite only marked pixels. Re-encoding premultiplied skin can alter edge RGB.
    const {PNG}=createRequire(import.meta.url)("pngjs");
    const frame=PNG.sync.read(readFileSync("assets/three-quarter/lark/doll.png"));
    const overlay=await sharp(wrap(contours(project,name==="construction",name==="opening"))).raw().toBuffer();
    for(let i=0;i<overlay.length;i+=4){
      const a=overlay[i+3]/255;
      if(!a)continue;
      const b=(1-a)*frame.data[i+3]/255;
      for(let j=i;j<i+3;j++)frame.data[j]=Math.round((a*overlay[j]+b*frame.data[j])/(a+b));
      frame.data[i+3]=Math.round(255*(a+b));
    }
    writeFileSync(dest+"/"+name+".png",PNG.sync.write(frame));
  }
  await sharp(sheet()).png().toFile(dest+'/depth.png');
}
