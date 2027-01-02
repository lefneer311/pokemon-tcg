// Build a self-contained local review copy. No external URLs or CDN.
import {build} from "esbuild";
import {readFileSync as read,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const projects={ren:"ren/project",noa:"noa/project",pilot:"front/relaxed/dye-r3/custom",lark:"three-quarter/lark/project"};
const data={};
for(const [id,path] of Object.entries(projects))
  data[id+".json"]=JSON.parse(read("assets/"+path+".json"));
for(const id of ["sheet0","sheet1","sheet2","sheet3","sheet4","sheet5","sheet6","sheet7","sheet8","harbour","woodland"]){
  const dir=/^sheet[678]$/.test(id)?"ren3":/^sheet[345]$/.test(id)?"ren2":id.startsWith("sheet")?"atelier":"shared/scenes-r1";
  data[id+".png"]="data:image/png;base64,"+read("assets/"+dir+"/"+id+".png").toString("base64");
}
const bundle=await build({entryPoints:["atelier.mjs"],bundle:true,format:"iife",write:false,minify:true});
const page=read("atelier.html","utf8")
  .replace('<link rel="stylesheet" href="atelier.css">',()=>"<style>"+read("atelier.css","utf8")+"</style>")
  .replace('<script type="module" src="atelier.mjs"></script>',()=>
    "<script>window.packed="+JSON.stringify(data).replaceAll("<","\\u003c")+";"+bundle.outputFiles[0].text+"</script>");
writeFileSync("Trainer-Studio.html",page);
