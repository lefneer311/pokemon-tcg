// Noa only. Source rectangles and local pivots are in native sheet pixels.
import {applyMask} from "./effects.mjs";
export function paintOption(ctx,sheets,role,s,colors,skin){
  const side=role.endsWith("-r")||role==="right"?1:0;
  function stamp(sheet,rect,pivot,target,scale,channel,angle=0,vertical=scale){
    const [x,y,w,h]=rect, tile=document.createElement("canvas");
    tile.width=w;tile.height=h;
    const g=tile.getContext("2d");
    g.drawImage(sheets[sheet],-x,-y);
    const pixels=g.getImageData(0,0,w,h),a=pixels.data,mask=new Uint8ClampedArray(a.length);
    for(let i=0;i<a.length;i+=4){
      if(a[i+3]<50)a[i+3]=0;
      const [r,b,c]=[a[i],a[i+1],a[i+2]];
      if(channel===2 && !(b>r+4&&b>c&&b>38))continue;
      if(channel===3 && !(r>b*1.45&&r>100))continue;
      mask.fill(255,i,i+4);
    }
    if(colors[channel])applyMask(a,mask,{color:colors[channel]},[68,63,94,130,150,0,0,0,150][channel]);
    g.putImageData(pixels,0,0);
    ctx.save();ctx.translate(...target);ctx.rotate(angle*Math.PI/180);
    ctx.scale(scale,vertical);ctx.drawImage(tile,x-pivot[0],y-pivot[1]);ctx.restore();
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
