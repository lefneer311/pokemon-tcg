// Geometry belongs to this registration. All coordinates are in native pixels.
export const registration = "36e054de8af912cb3c2718a0875321066336e2ebdf981afeefdc835d6edbb30d";
export const expressions = {
  laugh: {opening: .87, lift: 5, flush:.23, brow:-4, mouth:[396,551,137,79]},
  smile: {opening: 1, lift: 1, flush:.12, brow:3, mouth:[395,558,127,38]}
};

export const orbits = [
  {side:"l", center:[361,419], pupil:[271,522], scale:[.302,.285],
   crop:[122,391,319,238], corners:[[335,406],[405,436]], arch:[351,381], lid:[363,451],
   brow:[358,347], cheek:[363,461], radius:[31,18]},
  {side:"r", center:[519,397], pupil:[795,497], scale:[.299,.288],
   crop:[620,335,547,304], corners:[[478,421],[594,389]], arch:[520,343], lid:[537,443],
   brow:[538,319], cheek:[567,449], radius:[78,34]}
];

export function eyeGeometry(o, state) {
  const {opening,lift} = expressions[state.expression];
  const [x,y] = o.center;
  const scale = state.size/100;
  const angle = state.tilt * (o.side==="l"?1:-1)*Math.PI/180;
  const cos = Math.cos(angle)*scale, sin = Math.sin(angle)*scale;
  const project = ([u,v]) => [x+(u-x)*cos-(v-y)*opening*sin,y+(u-x)*sin+(v-y)*opening*cos];
  return {angle,scale,opening,center:project(o.center), corners:o.corners.map(project),
    arch:project(o.arch), lid:project(o.lid), cheek:[o.cheek[0],o.cheek[1]-lift]};
}

// Preserve pigment in the dark lash line, the rim, the pupil and catchlights.
export function irisWeight(r,g,b) {
  return Math.max(0,Math.min(1,(g-r-2)/8,(g-b)/7,(g-36)/18));
}

export function contactPairs(ids) {
  const rules = [
    ["crown",["skin"],4,9,.25],["fringe",["skin","crown"],2,4,.21],
    ["glasses",["skin","crown"],3,5,.31],["right",["skin"],2,3,.25],
    ["chain",["skin"],2,3,.23],
    ["ivory",["skin"],3,6,.24],["pine",["ivory"],3,7,.36],
    ["plum",["ivory","pine","skin"],5,11,.36],
    ...["","-light"].flatMap(s=>[
      ["braid"+s,["skin","ivory","pine","plum"],7,12,.43],
      ["bow"+s,["braid"+s,"plum","pine","ivory"],3,6,.35]
    ])
  ];
  return rules.flatMap(([caster,targets,offset,blur,opacity]) =>
    ids.has(caster)?targets.filter(key=>ids.has(key)).map(receiver =>
      ({caster,receiver,offset,blur,opacity})):[]);
}

// Restrained material-specific treatment. No changes to silhouette or skin.
export function normalize(data,width,x0,y0,strength) {
  for(let i=0;i<data.length;i+=4) {
    if(!data[i+3]) continue;
    const x=x0+i/4%width, y=y0+Math.floor(i/4/width);
    const noise=((Math.imul(x+51,374761393)^Math.imul(y+7,668265263))>>>24)/255-.5;
    const l=.3*data[i]+.6*data[i+1]+.1*data[i+2];
    for(let c=0;c<3;c++) {
      const ink= data[i+c];
      const target=ink*.78+l*.12+10+[5,1,-3][c]+noise*13;
      data[i+c]=ink+(target-ink)*strength;
    }
  }
}
