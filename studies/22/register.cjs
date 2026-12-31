const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root='trainers/woodland/';
(async()=>{
 const choices=await require('./catalog.cjs')();
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 await page.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-22.html','utf8'));
 const files=await page.evaluate(async choices=>{
   await ready;
   const files={},controls={hair:'Hair',length:'Back',eyes:'Eyes',brows:'Brows',nose:'Nose',mouth:'Mouth',glasses:'Frames',headwear:'Hat',earrings:'Earrings',piercings:'Accents'};
   const blank={...bald,Eyes:'None',Brows:'None',Nose:'None',Mouth:'None'};
   for(const [category,opts] of Object.entries(choices))for(const [name,value] of Object.entries(opts)){
     preset({...blank,[controls[category]]:value});
     render(true);
     if(category==='jacket')drawOutfit(value);
     // Resampling thin opaque paint can reduce peak coverage by 1–2
     // levels. Restore the opaque core without hardening translucent edges.
     const pixels=g.getImageData(0,0,1024,1024),d=pixels.data;
     let peak=0;
     for(let i=3;i<d.length;i+=4)peak=Math.max(peak,d[i]);
     if(peak<253)throw Error(name+' lacks opaque paint, peak '+peak);
     if(peak<255){
       for(let i=3;i<d.length;i+=4)if(d[i]===peak)d[i]=255;
       g.putImageData(pixels,0,0);
     }
     files['layers/22-'+name+'.png']=g.canvas.toDataURL();
   }
   files['masks/frames.png']=images.brassFit.toDataURL();
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   preset({Frames:'Brass'});
   const temple=()=>g.getImageData(670,330,14,10).data.join();
   const covered=temple();
   preset();check(covered===temple(),'temple over side sweep');
   preset({Frames:'Brass'});
   const before=g.getImageData(0,0,1024,1024).data;
   $('frames').value='#145599';render();
   const after=g.getImageData(0,0,1024,1024).data;
   let count=0;
   for(let i=0;i<after.length;i++)if(before[i]!==after[i]){
     check(masks.frames[i|3],'pigment outside frames');count++
   }
   check(count>100,'no pigment');
   const plain=out.canvas.toDataURL();
   $('anchors').checked=true;render();
   check(plain===out.canvas.toDataURL(),'guides leaked');
   for(const mirror of [false,true]){
     $('mirror').checked=mirror;render();
     const [x,y]=points['Pupil R'];
     check($('guides').getContext('2d').getImageData(mirror?1024-x:x,y,1,1).data[3],'missing guide')
   }
   adj.frames=[6,4,true];render();
   const hidden=g.canvas.toDataURL();preset();
   check(hidden===g.canvas.toDataURL(),'frame removal');
   return files;
 },choices);
 for(const [path,url] of Object.entries(files)){
   const bytes=Buffer.from(url.split(',')[1],'base64');
   if(process.argv.includes('--check'))assert(bytes.equals(fs.readFileSync(root+path)),path);
   else fs.writeFileSync(root+path,bytes)
 }
 for(const opts of Object.values(choices))for(const key in opts)opts[key]='layers/22-'+key+'.png';
 if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(fs.readFileSync(root+'alternatives.json')),choices);
 else fs.writeFileSync(root+'alternatives.json',JSON.stringify(choices,null,2)+'\n');
 }finally{await browser.close()}
})();
