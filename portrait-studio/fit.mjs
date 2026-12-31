// Native RGBA probes for a registered pose. Keep material-specific thresholds
// separate from geometry so a different garment can use its own palette.
export function inspectFit(view, torso, sleeve, profile) {
  const {width, neck, trap, fold, arm, minimumRed}=profile;
  const bytes=width*profile.height*4;
  for(const image of [view,torso,sleeve]){
    if(image.length!==bytes)throw Error('Unexpected canvas size');
  }
  const failures=new Map();
  const pixel=(x,y)=>4*(y*width+x);
  function check(ok,issue,x,y){
    if(!ok && !failures.has(issue))failures.set(issue,{x,y});
  }
  function right(image,y){
    let x=width-1;
    while(x>=0 && image[pixel(x,y)+3]<240)x--;
    if(x<0)throw Error('Missing reference edge at row '+y);
    return x;
  }
  function matches(ref,i,tolerance){
    for(let c=0;c<4;c++)if(Math.abs(view[i+c]-ref[i+c])>tolerance)return false;
    return true;
  }
  for(let y=neck.start;y<=neck.end;y++){
    for(let x=neck.left;x<=neck.right;x++){
      const i=pixel(x,y);
      check(Math.abs(view[i+3]-torso[i+3])<=3,'rim',x,y);
    }
  }
  for(let y=trap.start;y<=trap.end;y++){
    const edge=right(torso,y);
    for(let x=edge-14;x<=edge-2;x++){
      const i=pixel(x,y);
      // The backing can contribute up to the unoccupied alpha at an ink edge.
      check(matches(torso,i,255-torso[i+3]+1),'trapezius',x,y);
    }
  }
  for(let y=fold.start;y<=fold.end;y++){
    const x=right(torso,y)+4,i=pixel(x,y);
    check(view[i+3]>=240 && view[i]>=minimumRed,'lining',x,y);
  }
  // Check the interior band as well as the silhouette. Two stacked cuffs
  // can share the same exterior alpha while showing an extra painted edge.
  for(let y=arm.start;y<=arm.end;y++){
    const edge=right(sleeve,y);
    for(let x=edge-arm.band;x<=edge;x++){
      check(matches(sleeve,pixel(x,y),3),'duplicate sleeve',x,y);
    }
    check(right(view,y)===edge,'arm contour',edge,y);
  }
  return Object.fromEntries(failures);
}

export const miraShirt={
  width:1254,height:1254,
  neck:{start:685,end:734,left:730,right:800},
  trap:{start:780,end:830},fold:{start:845,end:879},minimumRed:140,
  arm:{start:1045,end:1253,band:30}
};
