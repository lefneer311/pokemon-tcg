const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 await page.setContent(fs.readFileSync('previews/woodland-22.html','utf8'));
 const url=await page.evaluate(async()=>{
   await ready;
   const sheet=surface();sheet.canvas.width=1536;sheet.canvas.height=512;
   sheet.imageSmoothingQuality='high';
   for(const [i,look] of [looks.Trail,looks.Optics,{...looks.Optics,...bald}].entries()){
     preset(look);
     $('anchors').checked=i===2;$('mirror').checked=i===2;render();
     for(const id of ['art','guides'])sheet.drawImage($(id),512*i,0,512,512)
   }
   return sheet.canvas.toDataURL('image/webp',.96)
 });
 fs.writeFileSync('studies/22/fit.webp',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
