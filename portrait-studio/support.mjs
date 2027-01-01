import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("./assets/front/relaxed/", import.meta.url));
const folder = root + "support-r1/";
const guide = JSON.parse(readFileSync(folder + "guide.json"));
const size = 1254;
const convert = (...args) => execFileSync("convert", args, {maxBuffer: 8e6});
function alpha(name) {
  const file = root + name + ".png";
  if (convert(file, "-format", "%wx%h", "info:").toString() !== "1254x1254")
    throw Error("Expected native canvas for " + file);
  return convert(file, "-alpha", "extract", "-depth", "8", "gray:-");
}

export function measure() {
  const braid = alpha("chestnut-r5/braid");
  const bases = ["doll-r1/doll","shirt-r1/assembly","vest-r4/assembly","coat-r1/assembly"].map(alpha);
  return guide.stations.map(([y,name]) => {
    const row = y*size;
    const xs = [];
    for (let x=0;x<size;x++) if (braid[row+x]>128) xs.push(x);
    if (!xs.length) throw Error("Empty braid at " + name);
    // Use every painted pixel, excluding transparent gaps between locks.
    const coverage = bases.map(a => Math.round(100*xs.filter(x => a[row+x]>128).length/xs.length));
    return {name,y,left:xs[0],right:xs.at(-1),
      mean:Math.round(xs.reduce((a,b)=>a+b)/xs.length),
      overlap:Object.fromEntries(["bare","shirt","vest","coat"].map((k,i)=>[k,coverage[i]]))};
  });
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rows = measure();
  writeFileSync(folder+"sections.json",JSON.stringify(rows,null,2)+"\n");
  for (const [view,file] of Object.entries({anatomy:"doll-r1/doll",bare:"chestnut-r5/neck",coat:"chestnut-r5/plait"})) {
    const args = [root+file+".png","-background","#f6eddf","-alpha","remove","-font","DejaVu-Sans"];
    const ink="#142333", teal="#58ffe2", gold="#ffca54";
    function path(shape,color) {
      for (const [stroke,width] of [[ink,6],[color,3]])
        args.push("-stroke",stroke,"-strokewidth",String(width),"-fill","none","-draw",shape);
    }
    function dot(x,y,color) {
      args.push("-stroke",ink,"-strokewidth","2","-fill",color,"-draw",`circle ${x},${y} ${x+6},${y}`);
    }
    function label(x,y,text,pt=20) {
      args.push("-stroke","none","-fill",ink,"-pointsize",String(pt),"-annotate",`+${x}+${y}`,text);
    }
    args.push("-fill","#fffaf1","-stroke","#cdbfab","-strokewidth","1","-draw","roundrectangle 12,14 365,550 16,16");
    label(32,56,"R5   /   "+view.toUpperCase(),28);
    label(32,94,"Surface study   ·   viewer right");
    path("line 34,136 82,136",teal);
    label(98,143,"Doll surface");
    path("path 'M 729,870 Q 730,914 759,945 Q 845,1029 956,1052'",teal);
    const [start,control,end] = guide.clavicleExtension;
    path(`path 'M 706,1069 Q 730,1046 ${start} Q ${control} ${end}'`,teal);
    if (view==="anatomy") {
      Object.entries(guide.surface).forEach(([name,[x,y]],i)=>{
        dot(x,y,teal);
        label(32,196+i*34,(i+1)+"   "+name);
        const dx=i===3?-34:12;
        args.push("-fill",ink,"-stroke","none","-draw",`circle ${x+dx+9},${y-13} ${x+dx+22},${y-13}`,
          "-fill","white","-pointsize","16","-annotate",`+${x+dx+4}+${y-7}`,String(i+1));
      });
    } else {
      path("line 34,180 82,180",gold);
      label(98,187,"R5 painted span");
      label(32,239,"Silhouette overlap",23);
      for (const [i,r] of rows.entries()) {
        path(`line ${r.left},${r.y} ${r.right},${r.y}`,gold);
        dot(r.mean,r.y,gold);
        label(32,280+i*34,String(r.y));
        label(103,280+i*34,r.name,17);
        label(294,280+i*34,r.overlap[view]+"%",17);
      }
    }
    convert(...args,folder+view+".png");
  }
}
