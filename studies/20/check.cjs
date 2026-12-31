const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true});
 await p.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-20.html','utf8'));
 const data=await p.evaluate(async()=>{
 await ready;
 const shot=()=>$('art').toDataURL(),a=shot();$('compare').click();if(a!==shot())throw Error('master');
 const issues=[];
 const pixels=(x,y,w,h)=>g.getImageData(x,y,w,h).data;
 const check=(ok,label)=>{if(!ok)issues.push(label)};
 for(const Brows of options.Brows){
   preset({...bald,Brows,Eyes:'None'});
   const corridor=()=>[pixels(330,248,65,49),pixels(350,297,14,4),pixels(452,211,111,51)].join();
   const baseline=corridor();
   for(const Eyes of ['Focus','Gentle']){
     preset({...bald,Brows,Eyes});
     check(corridor()===baseline, Eyes+' leaks into '+Brows);
     for(const x of [364,486]){
       const y=x===364?328:300;
       check(pixels(x,y,1,1)[0]<145,Eyes+' pupil '+x);
     }
   }
 }
 for(const Hat of options.Hat){
   preset({Hair:'Crop',Back:'None',Hat});
   check(pixels(692,340,31,55).every((v,i)=>i%4!==3||v===255),'Crop ear '+Hat);
 }
 for(const Eyes of ['Focus','Gentle','Original']){
   preset({...bald,Eyes});
   const before=pixels(0,0,1024,450);
   $('Frames').value='Brass';render();
   const after=pixels(0,0,1024,450);
   const delta=(x,y,w,h)=>{
     let count=0;
     for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
       const k=(j*1024+i)*4;
       if(Math.abs(before[k]-after[k])>12)count++;
     }
     return count
   };
   check(delta(670,330,14,10)>20,'ear contact '+Eyes);
   check(delta(548,255,9,9)>30,'hinge '+Eyes);
   check(!delta(348,313,30,21),'far eye obstruction '+Eyes);
   const original=out.getImageData(675,332,1,1).data;
   $('mirror').checked=true;render();
   check(original.join()===out.getImageData(348,332,1,1).data.join(),'mirror '+Eyes)
 }
 if(issues.length)throw Error(issues.join(', '));
 const c=document.createElement('canvas');c.width=1500;c.height=990;const ctx=c.getContext('2d');
 for(const [i,Eyes] of ['Original','Focus','Gentle'].entries())
 for(const [j,v] of [{Brows:'None'},{Hair:'Crop',Brows:'Soft'},{Frames:'Brass',Brows:'Arched'}].entries()){
 preset({...bald,Eyes,...v});ctx.drawImage($('art'),268,139,500,330,i*500,j*330,500,330);
 }
 return c.toDataURL()
 });
 fs.writeFileSync(process.argv[3]||'studies/20/proof.png',Buffer.from(data.split(',')[1],'base64'))
 }finally{await b.close()}
})();
