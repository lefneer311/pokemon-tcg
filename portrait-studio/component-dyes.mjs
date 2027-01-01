// Extend dye-r1 without modifying any source pixels or existing masks.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {digest} from "./production.mjs";
const p = JSON.parse(readFileSync(new URL("./assets/front/relaxed/dye-r1/project.json",import.meta.url)));
const palette = p.palette;
for (const [key,title,pivot] of [["nose","Nose shadow",145],["mouth","Mouth",94]]) {
  const {name,width,height,src} = p.layers.find(l => l.name.endsWith("."+key+".png"));
  const channel = palette.names.push(title)-1;
  palette.colors.push(null);
  for (const preset of palette.presets) preset.colors.push(null);
  const input = Buffer.from(src.split(",")[1],"base64");
  const convert = (args,input) => execFileSync("convert",args,{input,maxBuffer:8e6});
  const rgba = convert(["png:-","-depth","8","rgba:-"],input);
  const mask = Buffer.alloc(width*height);
  for (let j=0;j<mask.length;j++) {
    const i=j*4;
    const v=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2];
    mask[j]=Math.round(255*Math.max(0,Math.min(1,(v-22)/36,(235-v)/40,rgba[i+3]/145)));
  }
  if (!mask.some(Boolean)) throw Error("Empty "+key);
  const bytes = convert(["-size",width+"x"+height,"-depth","8","gray:-","-strip","png:-"],mask);
  palette.masks.push({name,width,height,channel,pivot,owner:await digest(src),
    src:"data:image/png;base64,"+bytes.toString("base64")});
}
process.stdout.write(JSON.stringify(p));
