const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 await p.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-22.html','utf8'));
 const result=await p.evaluate(async()=>{
   await ready;
   const pixel=(x,y)=>g.getImageData(x,y,1,1).data;
   const cuts=[];
   for(const [Hair,Back,Hat] of [['Curls','Waves','Spruce'],['Wisp','Ponytail','Cap'],['Tousled','Waves','Artist']]){
     preset({Hair,Back,Hat});
     // Scan along the previous diagonal shears outside the band.
     let cut=0;
     for(let x=0;x<1024;x++){
       if(x>275&&x<761)continue;
       const y=Math.round(x<275?340-x*109/314:220+(x-716)*85/308);
       if(pixel(x,y-2)[3]===0&&pixel(x,y+2)[3]>200)cut++
     }
     cuts.push(cut)
   }
   preset({...bald,Outfit:'Plum coat'});
   const variation=Math.abs(pixel(592,767)[1]-pixel(545,767)[1]);
   const neck=g.getImageData(515,628,48,8).data;
   const averages=Array.from({length:8},(_,i)=>neck.slice(192*i,192*(i+1)).filter((v,j)=>j%4===1).reduce((s,v)=>s+v,0)/48);
   const seam=Math.max(...averages)-Math.min(...averages);
   preset({...bald,Earrings:'Hoops'});
   const stud=pixel(662,445).join();
   preset(bald);
   return {cuts,variation,seam,contact:stud!==pixel(662,445).join()}
 });
 console.log(result);
 assert(result.cuts.every(n=>n<15),"rear hair sheared along brim");
 assert(result.variation>45,"missing painted clavicle");
 assert(result.seam<6,"neck pigment seam");
 assert(result.contact,"hoop detached from lobe");
 }finally{await browser.close()}
})();
