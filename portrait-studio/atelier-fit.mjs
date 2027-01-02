// Native source rectangles and local pivots for the two independent catalogs.
import {applyMask} from "./effects.mjs";
export function paintOption(ctx,sheets,role,s,colors,skin,paint){
  const side=role.endsWith("-r")||role==="right"?1:0;
  function stamp(sheet,rect,pivot,target,scale,channel,angle=0,vertical=scale,cut=null){
    const [x,y,w,h]=rect, tile=document.createElement("canvas");
    tile.width=w;tile.height=h;
    const g=tile.getContext("2d");
    g.drawImage(sheets[sheet],-x,-y);
    const pixels=g.getImageData(0,0,w,h),a=pixels.data,mask=new Uint8ClampedArray(a.length);
    for(let i=0;i<a.length;i+=4){
      if(cut?.(x+i/4%w,y+Math.floor(i/4/w))||a[i+3]<50)a[i+3]=0;
      const [r,b,c]=[a[i],a[i+1],a[i+2]];
      if(sheet===8&&y===836){
        const dx=Math.abs(i/4%w-300),v=Math.floor(i/4/w);
        const nativeX=target[0]+(x+i/4%w-pivot[0])*scale;
        const earLimit=nativeX<606?402:391;
        const helix=earLimit+Math.max(0,250-Math.abs(nativeX-606))*.44;
        a[i+3]*=Math.max(0,Math.min(1,(helix-target[1]-v*vertical)/6));
        a[i+3]*=Math.max(0,Math.min(1,(349-v-0.21*(dx-208))/8,(dx-151)/34,(v-94)/28));
      }
      if(sheet===6){
        const dx=x+i/4%w-pivot[0],dy=y+Math.floor(i/4/w)-pivot[1];
        // Retain the painted lids and whites. Feather the orbital wash into Ren's warm skin.
        const edge=Math.min(i/4%w,w-1-i/4%w);
        const fade=Math.max(0,Math.min(1,Math.max((Math.abs(dy)-23)/16,(Math.abs(dx)-54)/18),(r-c)/48));
        a[i+3]*=Math.min(1,edge/17)*Math.max(0,Math.min(1,(82-Math.abs(dy))/31));
        a[i+3]*=1-fade*Math.min(1,Math.max(0,(b-103)/70));
        a[i+1]-=13*fade;a[i+2]-=32*fade;
        if(Math.hypot(dx,dy)>33||b<c+6||b<r-15)continue;
        a[i+1]+=16;
      }
      if(sheet===7&&channel===4){
        const u=Math.abs(x+i/4%w-pivot[0]),v=y+Math.floor(i/4/w);
        a[i+3]*=Math.min(1,v/145)*Math.min(1,Math.max(0,(v+80-u*1.9)/80));
      }
      if(sheet!==6 && channel===2 && !(b>r+4&&b>c&&b>38))continue;
      if(channel===3 && !(r>b*1.45&&r>100))continue;
      mask.fill(255,i,i+4);
    }
    if(colors[channel])applyMask(a,mask,{color:colors[channel]},[68,63,94,130,150,0,0,0,150,98,130,150][channel]);
    g.putImageData(pixels,0,0);
    if(sheet===8&&y===836){
      g.globalCompositeOperation="destination-in";
      g.setTransform(1/scale,0,0,1/vertical,pivot[0]-x-target[0]/scale,-target[1]/vertical);
      g.drawImage(skin,0,0);
    }
    ctx.save();ctx.translate(...target);ctx.rotate(angle*Math.PI/180);
    ctx.scale(scale,vertical);ctx.drawImage(tile,x-pivot[0],y-pivot[1]);ctx.restore();
  }
  if(paint){
    const pupil=renPupils[side];
    const sign=side?-1:1;
    const zoom=s.size/100;
    if(role.startsWith("eye-")){
      const [left,right,y,scale]=[[573,761,270,.83],[141,320,270,.76],[135,325,685,.85],[573,762,685,.87]][s.eyes];
      const x=side?right:left;
      const start=(left>400?444:0)+(side?223:0);
      stamp(6,[start,y-105,220,185],[x,y],[pupil,459],scale*zoom,2,sign*s.tilt);
    }else if(role.startsWith("brow-")){
      const x=[[112,338],[112,338],[534,737],[930,1147]][s.brows][side];
      // Track upper lid height and outer corner rise while keeping the inner brow stable.
      const lift=([68,63,69,65][s.eyes]*zoom)+s.tilt*.32-(s.brows===2?7:0);
      const arc=s.brows===3;
      const width=[.78,.89,.9,.82][s.brows]*(1+(zoom-1)*.45);
      stamp(3,[x-102,107,204,130],[x,arc?168:184],[pupil-sign*5,459-lift],
        width,1,sign*(s.tilt*.62+(s.brows===1?6:0)),[.59,.79,.72,.55][s.brows]);
    }else if(role==="nose"){
      const x=[190,493,785,1089][s.nose];
      stamp(7,[x-135,0,270,320],[x,298],[608,589],[.52,.51,.5,.44][s.nose],4,0,.47);
    }else if(role==="mouth"||role==="laugh"){
      const x=[143,396,635,873,1112][s.lips];
      stamp(7,[x-118,355,236,156],[x,[421,406,430,424,394][s.lips]],[608,638],.78,3);
    }else if(role==="crown"||role==="crest"){
      const [top,h,mid,width]=[[0,405,621,1.21],[405,429,619,1.09],[824,430,623,1.23]][s.front];
      // A cropped undercut is shared across cuts. Keep it inside the painted
      // head, fading towards each ear rather than covering the upper helix.
      stamp(8,[322,836,600,414],[623,836],[606,38],1.07,0,0,1.14);
      stamp(8,[322,836,600,414],[623,836],[606,38],1.27,0,0,1.14);
      ctx.save();contact(ctx);
      stamp(8,[252,top,746,h],[mid,top],[608,15],width,0,0,1,
        (u,v)=>s.front===1?v>823&&u>500&&u<752:s.front===2&&v<835&&(u<500||u>752));
      ctx.restore();
    }else if(role==="back"&&s.back===3){
      stamp(4,[670,0,584,635],[939,27],[605,104],1.31,0,0,1.51);
    }else if(role==="left"||role==="right"){
      const [x,y,w,h]=[[164,1076,190,202],[447,1076,129,170],[748,1076,124,142],[1076,1007,210,222]][s.ear];
      const scale=[.15,.17,.17,.23][s.ear];
      ctx.save();contact(ctx);
      stamp(7,[x-Math.floor(w/2),s.ear===3?965:y-h/2,w,h],[x,y],side?[833,569]:[388,578],scale,8);
      ctx.restore();
    }else if(role==="chain"){
      ctx.save();ctx.beginPath();ctx.rect(0,0,1254,1096);ctx.clip();paint();ctx.restore();
      const x=[276,627,952][s.jewel];
      ctx.save();contact(ctx);
      stamp(7,[x-140,523,280,401],[x,558],[600,1086],.19,s.jewel===2?9:8);
      ctx.restore();
    }else if(role==="glasses"){
      frames(ctx,s,paint,stamp);
    }else return false;
    return true;
  }
  if(role.startsWith("eye-")&&s.eyes){
    const [x,y]=[[[136,492],[305,492]],[[547,484],[710,484]],[[952,487],[1125,487]]][s.eyes-1][side];
    stamp(0,[x-(side?68:105),405,173,145],[x,y],[side?724:527,427],.88*s.size/100,2,side?-s.tilt:s.tilt);
  }else if(role.startsWith("brow-")&&s.brows){
    const x=[[120,320],[530,723],[937,1140]][s.brows-1][side];
    stamp(0,[x-85,145,170,106],[x,204],[side?742:509,347],.85,1);
  }else if(role==="nose"&&s.nose){
    const x=[239,626,1030][s.nose-1];
    stamp(0,[x-70,680,140,170],[x,813],[626,532],[.8,.69,.72][s.nose-1],4);
  }else if(role==="mouth"&&s.lips){
    const x=[222,630,1029][s.lips-1];
    stamp(0,[x-166,965,332,200],[x,[1026,1039,1009][s.lips-1]],[627,573],.51,3,-1);
  }else if(role==="crown"&&s.front){
    const bob=s.front===2;
    stamp(1,[bob?645:0,0,600,460],[bob?932:330,bob?62:50],[625,26],1.27,0,0,1.05);
  }else if(role==="back"&&s.back){
    const bob=s.back===1;
    stamp(1,bob?[630,495,620,616]:[0,465,600,789],[bob?930:310,bob?557:494],[625,128],bob?1.26:1.42,0,0,bob?1.31:1.44);
  }else if((role==="left"||role==="right")&&s.ear){
    const x=[112,260,401][s.ear-1];
    stamp(2,[x-73,890,146,322],[x,s.ear===2?1006:944],[side?807:443,537],s.ear===2?.24:.28,8);
  }else if(role==="clip"&&s.pin){
    const x=[642,874,1114][s.pin-1];
    stamp(2,[x-116,920,232,290],[x,1025],[804,242],.35,8,23);
  }else if(role==="chain"&&s.jewel){
    const moon=s.jewel===2, center=moon?938:323;
    const layer=document.createElement("canvas");layer.width=layer.height=1254;
    const g=layer.getContext("2d");
    // Follow the unequal neck heights to the pendant bail. Keep the drop rigid.
    for(let y=738;y<1024;y++){
      const k=Math.min(1,(y-738)/198),mid=610+85*k*k*(3-2*k);
      const scale=.47-.17*k;
      for(const dir of [-1,1]){
        const t=(y-(dir>0?763:738))/(dir>0?173:198);
        if(t<0)continue;
        const width=Math.round(285*scale);
        g.drawImage(sheets[2],center+(dir>0?0:-285),42+470*Math.min(1,t)+Math.max(0,y-936)/.30,285,3,Math.round(mid)+(dir>0?0:-width),y,width,1);
      }
    }
    if(colors[8]){
      const pixels=g.getImageData(430,730,380,300),a=pixels.data;
      const mask=new Uint8ClampedArray(a.length);
      for(let i=0;i<a.length;i+=4)if(a[i]>a[i+2])mask.fill(255,i,i+4);
      applyMask(a,mask,{color:colors[8]},150);g.putImageData(pixels,430,730);
    }
    g.globalCompositeOperation="destination-in";g.drawImage(skin,0,0);
    ctx.save();ctx.shadowColor="#44140799";ctx.shadowOffsetY=3;ctx.shadowBlur=3;
    ctx.drawImage(layer,0,0);ctx.restore();
  }else return false;
  return true;
}

export const renPupils=[503,714];

function contact(ctx){
  ctx.shadowColor="#33130799";
  ctx.shadowOffsetY=4;
  ctx.shadowBlur=4;
}

// Hold the bridge and ear contacts while the lenses expand around the pupils.
function frames(ctx,s,paint,stamp){
  const scale=s.frameSize/100;
  if(s.frame==="round"){
    // Discard the painted return arms that would lie behind the temples.
    const cut=(x,y)=>{
      const u=Math.min(x,639-x);
      if(u<82 || (u<110 && Math.hypot(u-183,y-160)>102))return true;
      return u<148 && Math.hypot(u-183,y-160)<94;
    };
    // Scale the lens pair about the bridge, stretching the outer bars back
    // to the same two ear roots. Remove only the occluded metal inside rims.
    const sx=.79*scale;
    stamp(5,[15,27,602,249],[319,159],[608,462],sx,11,0,sx,cut);
    for(const side of [-1,1]){
      const hinge=608+side*Math.round(234*sx);
      const span=Math.abs((side<0?350:864)-hinge);
      ctx.save();ctx.translate(hinge,462);ctx.scale(side,1);
      const rise=side<0?62:64;
      ctx.rotate(-Math.atan2(rise,span));
      stamp(5,[64,146,17,18],[65,155],[0,0],Math.hypot(span,rise)/16,11,0,.51);
      stamp(5,[64,146,17,18],[65,155],[0,0],1,11,0,.87);
      ctx.restore();
    }
    return;
  }
  const tile=document.createElement("canvas");
  tile.width=tile.height=1254;
  paint(tile.getContext("2d"));
  for(const side of [-1,1]){
    ctx.save();ctx.translate(608,462);ctx.scale(side,1);
    // Side coordinates are measured outwards from the bridge.
    const edges=[0,22,229,261],targets=[0,22,229+Math.round((scale-1)*136),261];
    for(let i=0;i<3;i++){
      const x=edges[i],w=edges[i+1]-x;
      ctx.save();ctx.translate(targets[i],0);ctx.scale(side,1);
      const width=targets[i+1]-targets[i];
      ctx.drawImage(tile,side>0?608+x:608-x-w,370,w,190,side>0?0:-width,-92*scale,width,190*scale);
      ctx.restore();
    }
    ctx.restore();
  }
}
