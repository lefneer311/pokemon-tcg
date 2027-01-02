// Native, frontal Sol registration. Separate pivots keep gaze fixed during tilt.
export const solMap = {
  pupils:[[504,459],[712,459]], lobes:[[383,558],[836,555]],
  roots:[[359,414],[856,414]], bridge:[608,462], nose:[608,582], mouth:[608,638],
  neck:[[438,829],[796,805]], clavicle:[[276,1044],[595,1080],[950,992]]
};
export function solOption(ctx,role,s,side,stamp){
  const sign=side?-1:1, [x,y]=solMap.pupils[side], zoom=s.size/100;
  if(role.startsWith("eye-")){
    const [l,r,v,w,h]=[[446,612,174,.95,1],[449,605,485,.94,.89],
      [448,607,795,.94,1],[447,610,1106,.99,.94]][s.eyes];
    stamp(11,[side?528:354,v-76,172,149],[side?r:l,v],[x,y],w*zoom,2,sign*s.tilt,h*zoom);
  }else if(role.startsWith("brow-")){
    const v=[168,443,782,1078][s.brows];
    const lift=[33,39,32,40][s.eyes]*zoom+[53,57,54,46][s.brows];
    stamp(11,[side?180:0,v-53,177,106],[side?264:95,v],[x,y-lift],1.02,1,sign*s.tilt*.55,.66);
  }else if(role==="nose"){
    const v=[218,526,835,1145][s.nose];
    stamp(11,[718,v-140,197,184],[820,v],solMap.nose,[.54,.47,.62,.58][s.nose],4,0,[.63,.69,.56,.76][s.nose],
      (_,row)=>row<v-115);
  }else if(role==="mouth"||role==="laugh"){
    const v=[165,441,793,1078][s.lips];
    stamp(11,[956,v-58,298,202],[1103,v],solMap.mouth,[.72,.75,.64,.72][s.lips],3,0,[.57,.72,.6,.66][s.lips]);
  }else if(role==="crown"||role==="crest"){
    const [cx,top,w,h]=[[324,65,1.19,.98],[917,63,1.18,.94],
      [318,693,1.29,1.14],[917,646,1.13,.97]][s.front];
    const bottom=s.front>=2;
    if(s.front!==2)stamp(12,[0,683,610,440],[318,693],[608,27],1.34,0,0,1.14);
    stamp(12,[s.front%2?610:0,bottom?600:0,s.front%2?644:610,600],
      [cx,top],[608,s.front===2?27:12],w,0,0,h);
  }else if(role==="back"){
    const long=s.back===2;
    stamp(13,[long?625:0,0,625,618],[long?930:321,65],[608,87],1.32,0,0,long?1.62:1.25);
  }else if(role==="tail"){
    // Long locks already include the nape.
  }else if(role==="left"||role==="right"){
    if(!s.ear)stamp(13,[700,630,500,600],[932,741],solMap.lobes[side],.157,8);
    else stamp(7,[s.ear===1?68:972,s.ear===1?975:965,200,225],
      s.ear===1?[164,1076]:[1076,1007],solMap.lobes[side],s.ear===1?.15:.22,8);
  }else return false;
  return true;
}
