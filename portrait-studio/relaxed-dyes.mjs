// Build a reversible palette from the reviewed R6 desk project, in source space.
// node relaxed-dyes.mjs > /tmp/portrait.json
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {digest} from "./production.mjs";

const p = JSON.parse(readFileSync(new URL("./assets/front/relaxed/chestnut-r6/project.json",import.meta.url)));
const names = ["Hair","Brows","Iris","Shirt","Knit","Yarn highlights","Coat","Lining","Fasteners","Ribbon","Frames","Jewellery","Stones"];
const presets = {
  "Harbour": "243754 382739 228b8d cce8df 984f38 d99754 235578 19344d d79844 b33639 633735 e6ae5a 259baa",
  "Honey": "d79952 845132 428259 efd6ac 326462 79a997 884632 512638 e3aa51 297069 654129 b97a34 5b8951",
  "Pale": "e4dec8 b89881 85dce6 fff2ed d7e7ec fffae1 f9ddac c8a9af fff8dd ffe4ea e2d8ca eee7cc cddfff",
  "Midnight": "141121 211425 303152 344053 222038 524161 161931 201531 866b52 2b1948 221f29 595675 391d62",
  "Festival": "ae2844 70243b 21ac88 ffc856 1855a7 38a1cc 008477 15325d ffac16 d82566 502576 d4602c 5033bf"
};
const palette = p.palette = {names, presets:Object.entries(presets).map(([name,line]) =>
  ({name,colors:line.split(" ").map(v=>"#"+v)})), colors:names.map(()=>null), masks:[]};
const convert = (args,input) => execFileSync("convert",args,{input,maxBuffer:8e6});
const bytes = m => Buffer.from(m.src.split(",")[1],"base64");
const clamp = v => Math.max(0,Math.min(1,v));
// The doll interior is slightly translucent. Keep rear hair pigment changes
// outside the covered area and feather into the antialiased silhouette.
const dollAlpha = convert(["png:-","-alpha","extract","-depth","8","gray:-"],bytes(p.doll));
for(const l of p.layers){
  const key = l.name.split(".")[2];
  if(["nose","mouth"].includes(key)) continue;
  const data = convert(["png:-","-depth","8","rgba:-"],bytes(l));
  const iris = key.startsWith("eye-") && convert(["png:-","-depth","8","gray:-"],bytes(l.masks[1]));
  const buffers = new Map();
  const owner = await digest(l.src);
  for(let j=0;j<data.length/4;j++){
    const i=j*4, r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
    if(!a) continue;
    const x=j%l.width,y=Math.floor(j/l.width),v=.2126*r+.7152*g+.0722*b;
    // Protect linework, specular whites and translucent contact shadows.
    const textile = ["lining","plum","ivory","pine","returns"].includes(key);
    const strength=(textile ? clamp((v-8)/15) : clamp((v-19)/22)*clamp((254-v)/14))*clamp((a-65)/145);
    function select(name,pivot,weight=1){
      if(!buffers.has(name)) buffers.set(name,{pivot,mask:Buffer.alloc(l.width*l.height)});
      buffers.get(name).mask[j]=Math.round(255*strength*weight*(key==="back" ? clamp((240-dollAlpha[j])/70) : 1));
    }
    const cool = g>r && b>r;
    if(iris) {
      if(iris[j] && v<195 && r>b+20) select("Iris",104,iris[j]/255);
    } else if(key.startsWith("brow")) select("Brows",87);
    else if(key==="ivory") {
      if(Math.hypot(x-699,y-1215)<17) select("Fasteners",160);
      else select("Shirt",222);
    } else if(key==="pine" || key==="returns") {
      if(v>130 && r>b+45) select("Yarn highlights",168);
      else select("Knit",72);
    } else if(key==="lining") select("Lining",68);
    else if(key==="plum"){
      if(Math.hypot(x-296,y-1087)<16 || Math.hypot(x-1037,y-1160)<15) select("Fasteners",150);
      else select("Coat",81);
    } else if(key==="glasses") select("Frames",145);
    else if(["left","right","chain"].includes(key)) {
      if(cool) select("Stones",104);
      else select("Jewellery",150);
    } else if(key.startsWith("bow")){
      if(r>b+12) select("Fasteners",150);
      else select("Ribbon",72);
    } else if(key.startsWith("braid") && cool) select("Ribbon",72);
    else select("Hair",83);
  }
  for(const [name,{pivot,mask}] of buffers){
    if(!mask.some(Boolean)) throw Error(key+" empty "+name);
    const png=convert(["-size",l.width+"x"+l.height,"-depth","8","gray:-","-strip","png:-"],mask);
    palette.masks.push({name: l.name,owner,channel:names.indexOf(name),pivot,width:l.width,height:l.height,
      src:"data:image/png;base64,"+png.toString("base64")});
  }
}
process.stdout.write(JSON.stringify(p));
