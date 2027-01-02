import {solOption,solMap} from "./sol.mjs";
// Native source rectangles and local pivots for the two independent catalogs.
import {applyMask} from "./effects.mjs";
export function paintOption(ctx,sheets,role,s,colors,skin,paint,sol=false){
  const side=role.endsWith("-r")||role==="right"?1:0;
  function stamp(sheet,rect,pivot,target,scale,channel,angle=0,vertical=scale,cut=null){
    const [x,y,w,h]=rect, tile=document.createElement("canvas");
    tile.width=w;tile.height=h;
    const g=tile.getContext("2d");
    g.drawImage(sheets[sheet],-x,-y);
    const pixels=g.getImageData(0,0,w,h),a=pixels.data,mask=new Uint8ClampedArray(a.length);
    for(let i=0;i<a.length;i+=4){
      if(cut?.(x+i/4%w,y+Math.floor(i/4/w))||(sheet!==6&&a[i+3]<50))a[i+3]=0;
      if(sol&&channel===4)a[i+3]*=Math.min(1,Math.max(0,(Math.floor(i/4/w)-25)/70));
      if(sol&&sheet===12&&y===683){
        const dx=Math.abs(i/4%w-318),v=Math.floor(i/4/w);
        a[i+3]*=Math.max(0,Math.min(1,(dx-160)/18,(v-204)/30,(346-v)/12));
      }
      const [r,b,c]=[a[i],a[i+1],a[i+2]];
      if(sheet===8&&y===836){
        const dx=Math.abs(i/4%w-300),v=Math.floor(i/4/w);
        const nativeX=target[0]+(x+i/4%w-pivot[0])*scale;
        const earLimit=nativeX<606?402:391;
        const helix=earLimit+Math.max(0,250-Math.abs(nativeX-606))*.44;
        a[i+3]*=Math.max(0,Math.min(1,(helix-target[1]-v*vertical)/6));
        a[i+3]*=Math.max(0,Math.min(1,(349-v-0.21*(dx-208))/8,(dx-151)/34,(v-94)/28));
      }
      if(channel===2 && !(b>r+4&&b>c&&b>38))continue;
      if(!paint && channel===3 && !(r>b*1.45&&r>100))continue;
      mask.fill(255,i,i+4);
    }
    if(colors[channel])applyMask(a,mask,{color:colors[channel]},[68,63,94,130,150,0,0,0,150,98,130,150][channel]);
    g.putImageData(pixels,0,0);
    if((sheet===8&&y===836)||(sheet===12&&y===683)){
      g.globalCompositeOperation="destination-in";
      g.setTransform(1/scale,0,0,1/vertical,pivot[0]-x-target[0]/scale,pivot[1]-y-target[1]/vertical);
      g.drawImage(skin,0,0);
    }
    ctx.save();ctx.translate(...target);ctx.rotate(angle*Math.PI/180);
    ctx.scale(scale,vertical);ctx.drawImage(tile,x-pivot[0],y-pivot[1]);ctx.restore();
  }
  if(paint){
    if(sol&&solOption(ctx,role,s,side,stamp))return true;
    const pupil=renPupils[side];
    const sign=side?-1:1;
    const zoom=s.size/100;
    // Sheet 6 is the approved native overlay. Preserve the original texels
    // at neutral settings and pivot the two eyes about their own pupils.
    if(role.startsWith("eye-")){
      if(!s.eyes){
        stamp(6,[side?631:390,415,side?189:198,84],[pupil,459],[pupil,459],zoom,2,sign*s.tilt);
      }else{
        const [left,right,y,scale]=[[137,302,495,.86],[545,712,494,.94],[954,1132,497,.94]][s.eyes-1];
        const x=side?right:left;
        const start=[[15,223],[435,637],[852,1055]][s.eyes-1][side];
        stamp(3,[start,420,196,140],[x,y],[pupil,459],scale*zoom,2,sign*s.tilt);
      }
    }else if(role.startsWith("brow-")){
      const lift=([69,64,75,67][s.eyes]*zoom)+s.tilt*.32;
      const angle=sign*s.tilt*.62;
      const width=1+(zoom-1)*.45;
      if(!s.brows){
        stamp(6,[side?608:390,355,side?212:218,59],[pupil,390],[pupil,459-lift],width,1,angle,1);
      }else{
        const x=[[121,325],[537,727],[949,1146]][s.brows-1][side];
        stamp(3,[x-96,172,192,91],[x,217],[pupil-sign*5,459-lift],
          width*[.88,1,.91][s.brows-1],1,angle,[.83,1,.71][s.brows-1]);
      }
    }else if(role==="nose"){
      if(!s.nose)stamp(6,[562,475,92,124],[608,583],[608,583],1,4,0,1,(x,y)=>y<500&&(x<590||x>626));
      else{
        const x=[1017,622,231][s.nose-1];
        stamp(3,[x-68,671,136,190],[x,s.nose===1?839:831],[608,584],[.86,.81,.96][s.nose-1],4,0,[.67,.8,.68][s.nose-1]);
      }
    }else if(role==="mouth"||role==="laugh"){
      if(!s.lips)stamp(6,[490,610,240,80],[608,638],[608,638],1,3);
      else{
        const x=[187,494,792,1082][s.lips-1];
        stamp(3,[x-135,982,270,184],[x,[1046,1057,1060,1026][s.lips-1]],[608,638],[.78,.77,.76,.84][s.lips-1],3);
      }
    }else if(role==="crown"||role==="crest"){
      // Shared taper inside the doll silhouette, beneath every front.
      stamp(8,[322,836,600,414],[623,836],[606,38],1.07,0,0,1.14);
      stamp(8,[322,836,600,414],[623,836],[606,38],1.27,0,0,1.14);
      if(!s.front)stamp(6,[180,0,870,424],[608,0],[608,0],1,0,0,1,(x,y)=>y>=355&&x>=390&&x<820);
      if(s.front===1)stamp(9,[90,0,840,551],[510,0],[607,12],1.02,0,0,.79);
      if(s.front===2)stamp(4,[673,0,581,509],[946,62],[607,22],1.25,0,0,1.02);
    }else if(role==="back"){
      if(s.back===3)stamp(9,[0,580,1024,956],[512,620],[607,155],.98,0,0,1.03);
      else stamp(4,[0,543,633,688],[319,580],[606,142],1.22,0,0,1.05);
    }else if(role==="tail"){
      stamp(4,[635,630,619,624],[811,754],[803,394],.88,0,-11);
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
      if(sol&&s.jewel===0)stamp(13,[100,630,470,600],[330,704],[600,1086],.155,8);
      else stamp(7,[x-140,523,280,401],[x,558],[600,1086],.19,s.jewel===2?9:8);
      ctx.restore();
    }else if(role==="glasses"){
      frames(ctx,s,paint,stamp,sol);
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
function frames(ctx,s,paint,stamp,sol){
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
      const root=sol?solMap.roots[side<0?0:1]:[side<0?350:864,side<0?400:398];
      const span=Math.abs(root[0]-hinge);
      ctx.save();ctx.translate(hinge,462);ctx.scale(side,1);
      const rise=462-root[1];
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
    const edges=[0,22,229,261],targets=[0,22,229+Math.round((scale-1)*136),sol?249:261];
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
