import {targets,fitFeature} from "./projection.mjs";
import {expressions, orbits, eyeGeometry, irisWeight, normalize, contactPairs, registration} from "./expression.mjs";
import {paintLayer} from "./layer-paint.mjs";
import {pigment} from "./colors.mjs";
import {applyMask} from "./effects.mjs";

function canvas(w=1254,h=w) {
  const c=document.createElement("canvas");
  c.width=w;
  c.height=h;
  return c.getContext("2d",{willReadFrequently:true});
}

export async function loadFace(base) {
  if(base.template?.sha256!==registration) throw Error("Incompatible facial registration");
  const sheet=new Image();
  sheet.src="/expression.png";
  await sheet.decode();
  if(sheet.width!==1254||sheet.height!==1254) throw Error("Expression sheet changed");
  return sheet;
}

function decal(sheet,box,color,iris) {
  const [x,y,w,h]=box;
  const ctx=canvas(w,h);
  ctx.drawImage(sheet,-x,-y);
  const image=ctx.getImageData(0,0,w,h),p=image.data;
  const mask=new Uint8ClampedArray(p.length);
  for(let i=0;i<p.length;i+=4) {
    const weight=iris?irisWeight(p[i],p[i+1],p[i+2]):1;
    mask.fill(255,i,i+3);
    mask[i+3]=255*weight;
    // Warm the pale painted skin immediately above the lash.
    if(iris && p[i+1]>110 && p[i]-p[i+1]>22 && i/4/w<h*.46 && p[i+2]<188)
      p[i+3]*=.45;
  }
  if(color) applyMask(p,mask,{color},iris?95:135);
  ctx.putImageData(image,0,0);
  return ctx.canvas;
}

function eye(ctx,sheet,o,state,color) {
  const {center,angle,scale,opening}=eyeGeometry(o,state);
  ctx.translate(...center);
  ctx.rotate(angle);
  ctx.scale(o.scale[0]*scale,o.scale[1]*scale*opening);
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(decal(sheet,o.crop,color,true),o.crop[0]-o.pupil[0],o.crop[1]-o.pupil[1]);
  ctx.resetTransform();
}

function wash(ctx,[x,y],[w,h],ink,alpha) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,ink);g.addColorStop(1,ink+"00");
  ctx.globalAlpha=alpha;
  ctx.fillStyle=g;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

function planes(ctx,state,ids,pins) {
  const e=expressions[state.expression];
  ctx.globalCompositeOperation="source-atop";
  for(const o of orbits) {
    if(!ids.has("eye-"+o.side)) continue;
    const g=pins?{cheek:pins[o.side+"cheek"]}:eyeGeometry(o,state);
    const center=pins?pins[o.side+"pupil"]:o.center;
    wash(ctx,g.cheek,o.radius,"#c34836",e.flush);
    wash(ctx,[g.cheek[0],g.cheek[1]-11],[o.radius[0]*.66,10],"#ffde9e",e.flush*.8);
    wash(ctx,[center[0],center[1]-26],o.radius,"#783925",.18);
  }
  if(ids.has("mouth")){
    const [x,y,w,h]=pins?[pins.llip[0],pins.lip[1],pins.rlip[0]-pins.llip[0],
      pins[state.expression==="laugh"?"open":"closed"][1]-pins.lip[1]]:e.mouth;
    wash(ctx,[x+w*.46,y+h+8],[27,8],"#833821",.38);
    wash(ctx,[x+w-6,y+4],[18,12],"#a84928",e.flush);
    wash(ctx,[x+4,y+10],[15,12],"#a84928",e.flush);
    wash(ctx,[x+w*.44,y+h-3],[24,5],"#ffbd88",.26);
  }
  ctx.globalCompositeOperation="source-over";
}

// Bend the free lock around the binding. A rotation varying only by
// radius has an exact inverse. Restrict it to the tail side of the tie.
function settle(ctx,light) {
  const ox=light?780:812,oy=light?1038:990;
  const image=ctx.getImageData(0,0,1254,1254);
  const src=image.data.slice(),dst=image.data;
  for(let y=oy-95;y<1254;y++)for(let x=ox-110;x<1254;x++){
    const dx=x-ox,dy=y-oy,r=Math.hypot(dx,dy);
    if(r<52||dx<0&&dy<0||dy<-.49*dx)continue;
    const t=Math.min(1,(r-52)/190);
    const turn=.72*t*t*(3-2*t);
    const u=ox+dx*Math.cos(turn)+dy*Math.sin(turn);
    const v=oy-dx*Math.sin(turn)+dy*Math.cos(turn);
    const i=(1254*y+x)*4;
    if(u<0||u>=1253||v<oy-.49*(u-ox)||v>=1253)dst.fill(0,i,i+4);
    else {
      const fx=u%1,fy=v%1;
      let j=(Math.floor(v)*1254+Math.floor(u))*4;
      for(let k=0;k<4;k++,j++)dst[i+k]=
        (1-fy)*((1-fx)*src[j]+fx*src[j+4])+fy*((1-fx)*src[j+5016]+fx*src[j+5020]);
    }
  }
  ctx.putImageData(image,0,0);
}

const finish = {
  glasses:[260,248,540,310,.86],right:[690,436,124,186,.9],left:[290,480,100,180,.9],
  chain:[411,674,450,440,.9],fringe:[490,53,202,307,.9],crown:[150,0,910,550,.38],
  plum:[0,600,1254,654,.32],pine:[0,700,1254,554,.36],ivory:[0,650,1254,604,.27]
};

function cast(ctx,source,{caster,offset,blur,opacity}) {
  // Draw only the displaced shadow, clipped to this receiver's alpha.
  ctx.save();
  ctx.globalCompositeOperation="source-atop";
  ctx.shadowColor="rgba(56,23,23,"+opacity+")";
  ctx.shadowBlur=blur;
  ctx.shadowOffsetX=1254+offset;
  ctx.shadowOffsetY=offset*1.55;
  const [x,y,w,h]=finish[caster]??[500,210,754,1044];
  ctx.drawImage(source,x,y,w,h,x-1254,y,w,h);
  ctx.restore();
}

// The base project is immutable. Cache only this pose's latest visible stack.
// Shadows consume alpha only. Dyes preserve alpha, so a color change on a
// caster never invalidates unrelated receivers.
const cache = new WeakMap();
export function renderFinish(target,base,ordered,palette,state,sheet) {
  const expression=expressions[state.expression];
  const pins=base.projection && targets(base.projection,state);
  const stack=new Map(), keys=new Map(), changed=new Set();
  const previous=cache.get(base);
  const role=l=>l===base.doll?"skin":l.name.split(".")[2];
  const ids=new Set(ordered.map(role));
  const contacts=state.shadows?contactPairs(ids):[];
  for(const l of ordered) {
    const key=role(l);
    const signature=JSON.stringify([
      palette.masks.filter(m=>m.name===l.name).map(m=>pigment(palette,m)),
      state.materials, contacts.filter(p=>p.receiver===key).map(p=>p.caster),
      key.startsWith("eye-")?[state.size,state.tilt]:null,
      /^(skin|eye-|mouth|brow-)/.test(key)?state.expression:null
    ]);
    keys.set(key,signature);
    if(previous?.keys.get(key)===signature) {
      stack.set(key,previous.stack.get(key));
      continue;
    }
    changed.add(key);
    const ctx=canvas();
    const tint=()=>pigment(palette,palette.masks.find(m=>m.name===l.name));
    if(key.startsWith("eye-")) {
      const orbit=orbits[key==="eye-l"?0:1];
      if(pins)fitFeature(ctx,key,state,pins,decal(sheet,orbit.crop,tint(),true),orbit.crop);
      else eye(ctx,sheet,orbit,state,tint());
    } else if(key==="mouth"&&state.expression==="smile"){
      const box=[323,870,548,212];
      const lips=decal(sheet,box,tint(),false);
      if(pins)fitFeature(ctx,key,state,pins,lips,box);
      else ctx.drawImage(lips,...expression.mouth);
    } else {
      const src=canvas();
      paintLayer(src,l,base.doll,new Set(),palette);
      if(key==="left") ctx.translate(9,-5);
      if(key==="fringe") ctx.globalAlpha=.78;
      if(key.startsWith("brow"))ctx.translate(0,expression.brow);
      if(key==="mouth")ctx.setTransform(.95,0,0,.93,22,39);
      if(pins && ["nose","brow-l","brow-r","mouth","glasses"].includes(key)){
        if(key==="glasses"){
          src.globalCompositeOperation="destination-out";
          wash(src,[416,434],[19,23],"#000000",.94);
        }
        ctx.resetTransform();
        fitFeature(ctx,key,state,pins,src.canvas);
      } else if(key==="glasses") {
        // Keep the bridge centered. Extend the near rim and shorten the temple
        // to end just beneath the lock of hair above the ear.
        src.globalCompositeOperation="destination-out";
        wash(src,[416,434],[19,23],"#000000",.94);
        ctx.drawImage(src.canvas,290,250,135,290,296,250,129,290);
        ctx.drawImage(src.canvas,425,250,193,290,425,250,238,290);
        ctx.drawImage(src.canvas,618,250,165,290,663,250,128,290);
      } else ctx.drawImage(src.canvas,0,0);
      ctx.resetTransform();
      ctx.globalAlpha=1;
      if(key.startsWith("braid"))settle(ctx,key.endsWith("light"));
    }
    const treatment=finish[key]??(key.startsWith("bow")||key.startsWith("braid")?[500,215,754,1039,.57]:null);
    if(treatment&&state.materials) {
      const [x,y,w,h,k]=treatment;
      const tile=ctx.getImageData(x,y,w,h);
      normalize(tile.data,w,x,y,k);
      ctx.putImageData(tile,x,y);
    }
    stack.set(key,ctx);
  }
  // The far earring must disappear behind the cheek, even after fitting.
  const far=stack.get("left");
  if(far && changed.has("left")) {
    far.globalCompositeOperation="destination-out";
    far.drawImage(stack.get("skin").canvas,0,0);
    far.globalCompositeOperation="source-over";
  }
  if(changed.has("skin"))planes(stack.get("skin"),state,ids,pins);
  for(const pair of contacts)if(changed.has(pair.receiver))
    cast(stack.get(pair.receiver),stack.get(pair.caster).canvas,pair);
  cache.set(base,{keys,stack});
  for(const ctx of stack.values())target.drawImage(ctx.canvas,0,0);

}

export function drawMap(ctx,state) {
  ctx.save();
  ctx.lineWidth=2;
  for(const o of orbits){
    const g=eyeGeometry(o,state);
    ctx.strokeStyle="#54fff1";
    ctx.beginPath();
    ctx.moveTo(...g.corners[0]);
    ctx.quadraticCurveTo(...g.arch,...g.corners[1]);
    ctx.quadraticCurveTo(...g.lid,...g.corners[0]);
    ctx.stroke();
    ctx.strokeStyle="#fff4ae";
    for(const [pt,r] of [[g.center,[5,5]],[g.cheek,o.radius],[o.brow,[29,8]]]) {
      ctx.beginPath();
      ctx.ellipse(...pt,...r,0,0,2*Math.PI);
      ctx.stroke();
    }
  }
  ctx.strokeRect(...expressions[state.expression].mouth);
  ctx.restore();
}
