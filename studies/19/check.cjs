const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true});
 await p.setContent(fs.readFileSync('previews/woodland-19.html','utf8'));
 const data=await p.evaluate(async()=>{
 await ready;
 const shot=()=>$('art').toDataURL(),a=shot();$('compare').click();if(a!==shot())throw Error('master');
 const c=document.createElement('canvas');c.width=1800;c.height=1440;const ctx=c.getContext('2d');
 const res={};
 for(const [i,Hair] of options.Hair.entries())for(const [j,v] of [{Back:'None'},{Back:'Braid'},{Hat:'Spruce'},{Brows:'None',hair:'#352063',skin:'#e19061'}].entries()){
 preset({Hair,...v});ctx.drawImage($('art'),360*i,360*j,360,360);

 if(i===4&&j===1)res.braid=shot()
 }
 res.proof=c.toDataURL();
 const crop=(x,y,w,h)=>out.getImageData(x,y,w,h).data.join();
 const brows=document.createElement('canvas');brows.width=1200;brows.height=540;
 const detail=brows.getContext('2d');
 for(const [i,Brows] of options.Brows.entries()){
   for(const [j,Back] of options.Back.entries()){
     preset({Brows,Back});
     detail.drawImage($('art'),300,169,300,135,i*300,j*270,300,135);
     $('mirror').checked=true;render();
     detail.drawImage($('art'),424,169,300,135,i*300,j*270+135,300,135);
   }
 }
 res.brows=brows.toDataURL();
 for(const Hair of options.Hair.filter(h=>h!=='Side sweep')){
   preset({Hair,Back:'None'});const neck=crop(470,564,145,60);
   preset({Hair,Back:'Braid'});if(neck!==crop(470,564,145,60))throw Error('neck '+Hair);
   const tie=crop(790,897,63,51);$('accessory').value='#008394';render();
   if(tie===crop(790,897,63,51))throw Error('tie '+Hair)
 }
 preset({Brows:'None'});const blank=crop(324,250,50,40);
 preset();if(blank===crop(324,250,50,40))throw Error('far brow');
 adj['far-brow'][2]=true;render();if(blank!==crop(324,250,50,40))throw Error('hide far brow');
 preset();if(shot()!==a)throw Error('reset');
 return res
 });
 for(const [k,v] of Object.entries(data))fs.writeFileSync('studies/19/'+k+'.png',Buffer.from(v.split(',')[1],'base64'))
 }finally{await b.close()}
})();
