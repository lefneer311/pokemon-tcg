// Authoring controls are native ink contacts, not destination rectangles.
// Eye and closed-mouth coordinates refer to the retained R2 source sheet.
const controls = {
  "eye-l": {louter:[223,491], ltop:[271,469], lpupil:[271,522], lbottom:[277,591], linner:[416,577]},
  "eye-r": {rinner:[661,578], rtop:[798,432], rpupil:[795,497], rbottom:[803,585], router:[1043,481]},
  "brow-l": {lbrowOut:[321,363], lbrowPeak:[352,345], lbrowIn:[401,367]},
  "brow-r": {rbrowIn:[461,346], rbrowPeak:[540,300], rbrowOut:[623,331]},
  nose: {root:[422,432], tip:[384,494], nostril:[412,505], base:[400,512]},
  laugh: {llip:[396,565], lip:[447,556], rlip:[530,553], open:[443,626]},
  smile: {llip:[354,956], lip:[543,980], rlip:[832,905], closed:[560,1050]},
  glasses: {lhigh:[363,350],llow:[363,486],rhigh:[515,331],rlow:[515,482],lhinge:[317,410],lrimIn:[403,399],bridge:[423,386],
            rrimIn:[444,396],rhinge:[596,382],ear:[771,363]}
};

export function targets(model,state) {
  const pins=Object.fromEntries(Object.entries(model.image).map(([k,p])=>[k,p.slice(0,2)]));
  for(const s of ["l","r"]){
    const [x,y]=pins[s+"pupil"];
    const angle=(s==="l"?1:-1)*state.tilt*Math.PI/180;
    const scale=state.size/100, laugh=state.expression==="laugh";
    for(const name of ["inner","outer","top","bottom"]){
      const point=pins[s+name];
      const u=(point[0]-x)*scale;
      const v=(point[1]-y)*scale*(laugh?.87:1);
      point[0]=x+u*Math.cos(angle)-v*Math.sin(angle);
      point[1]=y+u*Math.sin(angle)+v*Math.cos(angle);
    }
    for(const key of ["browIn","browOut","browPeak"])pins[s+key][1]+=laugh?-4:3;
    pins[s+"cheek"][1]-=laugh?5:1;
    if(!laugh)pins[s+"lip"][1]-=4;
  }
  return pins;
}

// Inverse thin plate spline. Solve both source axes with one pivoted
// elimination. Normalization keeps the affine constraints well scaled.
const radial = r2=>r2===0?0:r2*Math.log(r2);
export function inverse(control,pins){
  const keys=Object.keys(control), n=keys.length;
  const points=keys.map(key=>pins[key].map(v=>v/100));
  const rows=points.map(([x,y],i)=>[
    ...points.map(([u,v])=>radial((x-u)**2+(y-v)**2)),
    1,x,y,...control[keys[i]]
  ]);
  for(let j=n;j<n+3;j++)rows.push([...rows.slice(0,n).map(r=>r[j]),0,0,0,0,0]);
  for(let k=0;k<rows.length;k++){
    let p=k;
    for(let i=k+1;i<rows.length;i++)if(Math.abs(rows[i][k])>Math.abs(rows[p][k]))p=i;
    [rows[k],rows[p]]=[rows[p],rows[k]];
    const pivot=rows[k][k];
    if(!Number.isFinite(pivot)||Math.abs(pivot)<1e-10)throw Error("Degenerate facial registration");
    for(let j=k;j<n+5;j++)rows[k][j]/=pivot;
    for(let i=0;i<n+3;i++)if(i!==k){
      const f=rows[i][k];
      for(let j=k;j<n+5;j++)rows[i][j]-=f*rows[k][j];
    }
  }
  return (px,py)=>{
    const x=px/100,y=py/100;
    let u=rows[n][n+3]+x*rows[n+1][n+3]+y*rows[n+2][n+3];
    let v=rows[n][n+4]+x*rows[n+1][n+4]+y*rows[n+2][n+4];
    for(let i=0;i<n;i++){
      const w=radial((x-points[i][0])**2+(y-points[i][1])**2);
      u+=rows[i][n+3]*w;
      v+=rows[i][n+4]*w;
    }
    return [u,v];
  };
}

export function registrationFor(role,state,pins) {
  const source=controls[role==="mouth"?state.expression:role];
  return {source, sample:inverse(source,pins)};
}

// Bilinear interpolation in premultiplied space prevents dark fringes.
export function fitFeature(ctx,role,state,pins,source,[left,top]=[0,0]){
  const {sample}=registrationFor(role,state,pins);
  const w=source.width,h=source.height;
  const src=source.getContext("2d").getImageData(0,0,w,h).data;
  const tile=ctx.createImageData(600,480), dest=tile.data;
  for(let y=0;y<480;y++)for(let x=0;x<600;x++){
    const uv=sample(x+240,y+210);
    const u=uv[0]-left,v=uv[1]-top;
    if(u<0||u>=w-1||v<0||v>=h-1)continue;
    const j=(Math.floor(v)*w+Math.floor(u))*4;
    const a=u%1,b=v%1;
    const q=(1-a)*(1-b)*src[j+3], r=a*(1-b)*src[j+7];
    const s=(1-a)*b*src[j+4*w+3],t=a*b*src[j+4*w+7];
    const alpha=q+r+s+t;
    if(alpha<.5)continue;
    const i=4*(600*y+x);
    for(let c=0;c<3;c++)dest[i+c]=(q*src[j+c]+r*src[j+c+4]+s*src[j+c+4*w]+t*src[j+c+4*w+4])/alpha;
    dest[i+3]=alpha;
  }
  ctx.putImageData(tile,240,210);
}

export function guides(ctx,model,state,cage=true){
  const p=targets(model,state);
  ctx.save();
  function line(points,color,width=2){
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.stroke();
  }
  if(cage){
    for(const row of model.wire)line(row,"#245377aa",1.5);
    for(let j=0;j<model.wire[0].length;j+=2)line(model.wire.map(row=>row[j]),j===6?"#ffed89":"#245377aa",j===6?3:1.5);
  }
  function chain(keys){line(keys.map(k=>p[k]),"#fff5b9");}
  for(const s of ["l","r"]){
    chain(["outer","top","inner","bottom","outer"].map(k=>s+k));
    chain(["browIn","browPeak","browOut"].map(k=>s+k));
    chain([s+"cheek",s+"lip"]);
  }
  chain(["root","tip","base","philtrum","lip","closed","open","chin"]);
  chain(["llip","lip","rlip",state.expression==="laugh"?"open":"closed","llip"]);
  chain(["lhinge","lrimIn","bridge","rrimIn","rhinge","ear","lobe"]);
  for(const [x,y] of Object.values(p)){
    ctx.beginPath();ctx.arc(x,y,4,0,2*Math.PI);
    ctx.fillStyle="#72fff1";ctx.fill();ctx.strokeStyle="#273046";ctx.stroke();
  }
  ctx.restore();
}
