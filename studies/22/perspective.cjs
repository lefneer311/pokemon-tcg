const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 await p.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-22.html','utf8'));
 const result=await p.evaluate(async()=>{
   await ready;
   const patch=(...r)=>g.getImageData(...r).data.join();
   const hidden=[];
   for(const Nose of ['Original','Button']){
     preset({...bald,Nose});
     const pad=patch(406,312,7,20);
     for(const Frames of ['Brass','Wire']){
       preset({...bald,Nose,Frames});
       hidden.push(pad===patch(406,312,7,20));
     }
   }
   preset({...bald,Nose:'None',Frames:'Brass'});
   const bare=patch(406,312,7,20);
   preset({...bald,Nose:'None'});
   const restored=bare!==patch(406,312,7,20);
   preset({...bald,Hat:'Cap'});render(true);
   const alpha=(x,y)=>g.getImageData(x,y,1,1).data[3];
   const cap=[alpha(660,214),alpha(256,224)];
   preset({hair:'#1d6ad0'});
   const blues={};
   const braid=plate('back-hair',['hair','accessory','skin']);
   for(const name of ['Braid',...options.Hair.slice(1,-1),...options.Back.slice(1,-1)]){
     const tile=name==='Braid'?braid:sprite(name,'hair',87);
     const d=tile.getContext('2d').getImageData(0,0,tile.width,tile.height).data;
     const samples=[];
     for(let i=0;i<d.length;i+=16)if(d[i+3]>230)samples.push(d[i+2]);
     blues[name]=samples.sort((a,b)=>a-b)[samples.length>>1]
   }
   preset({...bald,Outfit:'Varsity'});
   const shared=patch(490,680,80,25);
   preset({...bald,Outfit:'Coast'});
   return {hidden,restored,cap,blues,shared:shared===patch(490,680,80,25)}
 });
 console.log(result);
 assert(result.hidden.every(Boolean)&&result.restored,'far pad occlusion');
 assert(result.cap[0]===0&&result.cap[1]>220,'cap crown or bill');
 assert(Object.values(result.blues).every(n=>Math.abs(n-result.blues.Braid)<16),'hair midtones');
 assert(result.shared,'Coast and Varsity neck mismatch')
 }finally{await browser.close()}
})();
