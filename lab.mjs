import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try {
 const page=await browser.newPage({offline:true});
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const images=await page.evaluate(async()=>{
   const results={};
   for(const [name,opts] of Object.entries({laboratory:{},expression:{glasses:'None','hair-front':'None',earrings:'None'}})){
     await choose({...laboratory,...opts});
     results[name]=canvas.toDataURL().split(',')[1];
   }
   const sheet=document.createElement("canvas"); sheet.width=sheet.height=1024;
   for(const [i,faces] of Object.keys(fits).entries()){
     await choose({...laboratory,faces});
     sheet.getContext("2d").drawImage(canvas,i%2*512,Math.floor(i/2)*512,512,512);
   }
   results.fitting=sheet.toDataURL().split(",")[1];
   return results;
 });
 for(const [name,data] of Object.entries(images))writeFileSync('previews/'+name+'.png',Buffer.from(data,'base64'));
} finally {await browser.close()}

// Normalize pupil spacing to roughly 73 px in each 300 px crop.
import {execFileSync} from 'node:child_process';
execFileSync('convert', ['references/nine-portraits.png','-crop','300x300+76+856','+repage',
 ...['expression','laboratory'].flatMap(name=>['(','previews/'+name+'.png','-crop','720x720+152+157','+repage','-resize','300x300',')']),
 '+append','previews/comparison.png']);
