// Native landmarks measured on the approved shirt, viewer coordinates.
export function inspectVest(rgba) {
  const size=1254;
  if(rgba.length!==size*size*4)throw Error('Expected native vest plane');
  const covered=(x,y)=>rgba[4*(y*size+x)+3]>=128;
  const issues=new Set();
  // The brass button and surrounding placket must remain fully inside the V.
  for(let y=1159;y<=1193;y++)for(let x=833;x<=867;x++){
    if((x-850)**2+(y-1176)**2<=17**2 && covered(x,y))issues.add('button');
  }
  // Project the shirt's slanted closure through the last visible button.
  // Keep the central run of open fabric aligned until the two ribs meet.
  let tip;
  for(let y=1100;y<size;y++){
    const center=Math.round(850+0.32*(y-1176));
    if(covered(center,y)){
      tip=y;
      break;
    }
    let left=center,right=center;
    while(left>500 && !covered(left,y))left--;
    while(right<1050 && !covered(right,y))right++;
    if(!covered(left,y)||!covered(right,y)||Math.abs((left+right)/2-center)>10)
      issues.add('placket');
  }
  if(!tip || tip<1215 || tip>1248)issues.add('apex');
  // Follow the shirt's far arm seam rather than sampling only the shoulder.
  const seam=[[1020,1003],[1080,1026],[1120,1041],[1170,1055],[1253,1063]];
  for(let i=1;i<seam.length;i++){
    const [a,x]=seam[i-1], [b,z]=seam[i];
    for(let y=a;y<=b;y++){
      const edge=Math.round(x+(z-x)*(y-a)/(b-a));
      for(let col=edge-12;col<=edge;col++)if(!covered(col,y))issues.add('chest');
    }
  }
  return [...issues];
}
