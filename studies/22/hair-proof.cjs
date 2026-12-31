const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 await page.setContent(fs.readFileSync('previews/woodland-22.html','utf8'));
 const data=await page.evaluate(async()=>{
   await ready;
   const c=surface();
   c.canvas.width=1200;c.canvas.height=864;
   c.imageSmoothingQuality='high';
   c.fillStyle='#19372f';c.fillRect(0,0,1200,864);
   c.fillStyle='#fff6da';c.font='16px sans-serif';
   const looks=[
     ['Original',{}],['Side sweep alone',{Back:'None'}],['Braid alone',{Hair:'None'}],
     ['Crop + braid',{Hair:'Crop'}],['Curls + braid',{Hair:'Curls'}],
     ['Feather + braid · mirrored',{Hair:'Feather',hair:'#28448f',accessory:'#00ffff'}]
   ];
   looks.forEach(([label,v],i)=>{
     preset(v);
     if(i===5){$('mirror').checked=true;render()}
     const x=i%3*400,y=Math.floor(i/3)*432;
     c.drawImage(out.canvas,x,y,400,400);
     c.fillText(label,x+12,y+422)
   });
   return c.canvas.toDataURL('image/webp',.96)
 });
 fs.writeFileSync('studies/22/hair.webp',Buffer.from(data.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
