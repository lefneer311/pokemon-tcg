const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
   const page=await browser.newPage({offline:true});
   const outputs=[];
   for(const file of ['previews/woodland-20.html',process.argv[2]||'previews/woodland-21.html']){
     await page.setContent(fs.readFileSync(file,'utf8'));
     const result=await page.evaluate(async lab=>{
       await ready;
       const reference=new Image();reference.src=lab;await reference.decode();
       const sheet=surface();sheet.canvas.width=2048;
       sheet.drawImage(reference,0,0);sheet.drawImage(out.canvas,1024,0);
       const benchmark=sheet.canvas.toDataURL();
       const master=out.canvas.toDataURL();
       const review=surface();review.canvas.width=2048;review.canvas.height=2048;
       const full=surface();
       const sample=(x,y)=>Array.from(g.getImageData(x,y,1,1).data);
       const ear=()=>g.getImageData(674,370,15,10).data;
       const initial=ear();
       preset({hair:'#272642'});
       const spill=ear().reduce((sum,v,i)=>sum+(v!==initial[i]),0);
       preset({skin:'#5c3320',hair:'#272642',accessory:'#00ffff'});
       const rim=sample(434,252)[0],tie=sample(818,919);
       review.drawImage(out.canvas,0,0);
       preset({Outfit:'Coast'});
       const contact=sample(505,749)[0];
       review.drawImage(out.canvas,1024,0);
       preset({skin:'#ff8232',hair:'#613586',accessory:'#12baaf'});
       review.drawImage(out.canvas,0,1024);
       preset({Eyes:'Gentle',Brows:'Soft',Mouth:'Quiet smile',Hair:'Crop',Frames:'Brass',Back:'None'});
       $('mirror').checked=true;render();
       review.drawImage(out.canvas,1024,1024);
       preset();full.drawImage(out.canvas,0,0);
       const sizes=surface();sizes.canvas.width=864;sizes.canvas.height=512;
       for(const [x,n] of [[0,512],[512,256],[768,96]]){
         sizes.save();
         if(n===96){sizes.beginPath();sizes.arc(x+48,48,48,0,Math.PI*2);sizes.clip()}
         sizes.drawImage(full.canvas,x,0,n,n);sizes.restore()
       }
       return {spill,rim,contact,tie,master,benchmark,stress:review.canvas.toDataURL(),sizes:sizes.canvas.toDataURL()};
     },'data:image/png;base64,'+fs.readFileSync('references/approved-11/assembled.png').toString('base64'));
     outputs.push(result);
     console.log(file,result.spill,result.rim,result.contact,result.tie);
     await page.goto('about:blank');
   }
   const [old,next]=outputs;
   assert.equal(old.master===next.master,true,'default expression changed');
   assert(old.spill>0&&old.rim>175&&old.contact<100,'lost negative control');
   assert(next.spill===0&&next.rim<120&&next.contact>180,'ear, brow or shirt failed');
   assert(next.tie[1]>next.tie[0]&&next.tie[2]>next.tie[0]);
   const dir=process.argv[3]||'studies/21';
   for(const k of ['benchmark','stress','sizes'])fs.writeFileSync(dir+'/'+k+'.png',Buffer.from(next[k].split(',')[1],'base64'));
 }finally{await browser.close()}
})();
