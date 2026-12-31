const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 for(const file of ['previews/woodland-21.html',process.argv[2]||'previews/woodland-22.html']){
   await page.setContent(fs.readFileSync(file,'utf8'));
   const result=await page.evaluate(async()=>{
     await ready;
     preset({...bald,Brows:'None'});
     const sample=()=>g.getImageData(511,222,15,22).data;
     const bare=sample();
     preset(bald);
     const tail=sample().filter((v,i)=>i%4===0&&bare[i]-v>60).length;
     preset({Back:'None'});
     const stub=g.getImageData(680,515,28,11).data.filter((v,i)=>i%4===3&&v>0).length;
     preset({Hair:'Curls',Back:'None'});
     const hole=g.getImageData(312,224,24,16).data.filter((v,i)=>i%4===3&&v===0).length;
     return {tail,stub,hole}
   });
   console.log(file,result);
   if(file.includes('woodland-21'))assert(result.tail===0&&result.stub>100);
   else assert(result.tail>30&&result.stub===0&&result.hole===0);
   await page.goto('about:blank')
 }
 }finally{await browser.close()}
})();
