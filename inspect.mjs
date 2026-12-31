import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true});
 page.on('pageerror',e=>console.error(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const results=await page.evaluate(async keys=>{
   const names=['Academy','Ridge','Coast','Woodland','Bluff','Pass','Harbor','Meadow','painted'];
   const groups=keys.map(k=>{const s=canvas.cloneNode();s.width=(options11[k].length-1)*180;s.height=names.length*180;return s.getContext('2d')});
   for(const [i,key] of names.entries()){
     view.value=key;await switchBase(key,true);
     const controlsHere=guide.scene?variants:picks;
     for(const [j,k] of keys.entries()){
       const g=groups[j];
       for(const [m,v] of options11[k].slice(1).entries()){
         controlsHere[k].value=v;
         if(controlsHere[k].value!==v)throw Error(key+' '+k+' '+v);
         await render();g.drawImage(canvas,m*180,i*180,180,180);
       }
       await switchBase(key,true);
     }
   }
   return groups.map(s=>s.canvas.toDataURL('image/jpeg',.95));
 },process.argv.slice(2));
 for(const [i,png] of results.entries())writeFileSync('/tmp/'+process.argv[i+2]+'.jpg',Buffer.from(png.split(',')[1],'base64'));
}finally{await browser.close()}
