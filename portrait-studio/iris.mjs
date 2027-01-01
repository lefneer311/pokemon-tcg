import {digest} from "./production.mjs";

// Source coordinates before eye size, tilt and translation. Only upgrade the
// two original relaxed-r1 selections. Leave custom masks and other poses alone.
const eyes = [
  {
    owner:"da13cb5c295779090816750a0268d93611503ae6a38a4027a62a34dcc26af4e9",
    mask:"078a510827cbc4eaafc84b44f78569c22e5432944de61cb24182a63cae14c1cf",
    lid:[[487,481],[495,474],[504,472],[516,473],[525,474],[535,477],[544,484]],
    pupil:[517,486,7], glint:[509,478,3.8], rim:[515.5,486,29,25]
  },
  {
    owner:"dc6f5265e2dab051d7fc63d973d242f314805e7864065f8735eefeabea7bab44",
    mask:"83332831a9e1331fa0bde7c8c477b6b2b75296bfc96cd0dfa70406a80bd8cfd4",
    lid:[[718,496],[725,489],[733,487],[744,486],[755,486],[764,488],[771,492]],
    pupil:[744,499,6.9], glint:[735,491,3.5], rim:[744,499,27,24]
  }
];

export async function irisGuide(m) {
  const eye = eyes.find(e => e.owner === m.owner);
  if (eye && await digest(m.src) === eye.mask) return eye;
}

export function trimIris(data,width,{lid,pupil,glint,rim}) {
  const [cx,cy,rx,ry] = rim;
  const clamp = n => Math.min(1,Math.max(0,n));
  for (let x=lid[0][0]; x<=lid.at(-1)[0]; x++) {
    const k = lid.findIndex(([u],i) => i>0 && u>=x);
    const [a,b] = lid[k-1], [c,d] = lid[k];
    const top = b+(x-a)*(d-b)/(c-a);
    for (let y=cy-30; y<=cy+30; y++) {
      const i = 4*(y*width+x);
      if (!data[i]) continue;
      const edge = (1-Math.hypot((x-cx)/rx,(y-cy)/ry))*ry;
      const outside = ([u,v,r]) => Math.hypot(x-u,y-v)-r;
      const strength = clamp(Math.min(y-top,edge,outside(pupil),outside(glint))/1.5);
      data[i] = data[i+1] = data[i+2] = Math.round(data[i]*strength);
    }
  }
}
