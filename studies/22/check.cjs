const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 await p.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-22.html','utf8'));
 const result=await p.evaluate(async()=>{
   await ready;
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   const patch=(...r)=>g.getImageData(...r).data;
   const regions=()=>[patch(340,291,34,10),patch(475,254,42,10)].map(a=>a.join());
   preset({...bald,Brows:'None',Eyes:'None'});
   const baseline=regions();
   const leaks=()=>regions().map((s,i)=>s!==baseline[i]);
   for(const Eyes of ['Poised','Attentive']){
     preset({...bald,Brows:'None',Eyes});
     check(!leaks().some(Boolean),Eyes+' brow intrusion')
   }
   // Reproduce the source boundary failure in memory without editing a painting.
   const saved=['PoisedL','PoisedR'].map(n=>eyeFit[n][0]);
   eyeFit.PoisedL[0]=eyeFit.PoisedR[0]='M0 0H224';
   preset({...bald,Brows:'None',Eyes:'Poised'});
   const control=leaks();
   [eyeFit.PoisedL[0],eyeFit.PoisedR[0]]=saved;
   for(const Outfit of options.Outfit){
     preset({...bald,Outfit});
     const neck=patch(502,576,95,56);
     check(neck.every((v,i)=>i%4!==3||v===255),Outfit+' neck gap');
     const face=patch(342,282,215,179).join();
     preset({...bald,Outfit,primary:'#00ff66',secondary:'#ff00ff'});
     check(face===patch(342,282,215,179).join(),Outfit+' face spill');
   }
   for(const Earrings of options.Earrings.slice(1)){
     preset({...bald,Earrings,Accents:'Piercings'});
     const ear=patch(638,370,88,145);
     preset(bald);
     check(ear.join()!==patch(638,370,88,145).join(),Earrings+' missing');
   }
   return control
 });
 assert.deepEqual(result,[true,true],'unclipped eye negative control');
 console.log('Exposed brows, collar coverage, garment pigment boundaries and near ear checked')
 }finally{await browser.close()}
})();
