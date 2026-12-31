const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 const png=await page.evaluate(async source=>{
   const art=new Image();art.src='data:image/png;base64,'+source;await art.decode();
   const c=document.createElement('canvas');c.width=c.height=1024;
   const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
   // Map inner tuft, arch and outer tip to the approved left pose.
   ctx.setTransform(.075,-.008,0,.09,406,217.5);
   ctx.drawImage(art,0,0);
   return c.toDataURL();
 },fs.readFileSync(__dirname+'/source.png','base64'));
 fs.writeFileSync(__dirname+'/../layers/near-brow.png',Buffer.from(png.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
