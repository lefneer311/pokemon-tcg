const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true});
 await p.setContent(fs.readFileSync('previews/woodland-22.html','utf8'));
 const sheets=await p.evaluate(async()=>{
   await ready;
   const results={};
   function sheet(id,rows,cols,size,crop=[0,0,1024,1024]){
     const c=surface(),h=Math.round(size*crop[3]/crop[2]);
     c.canvas.width=size*cols;c.canvas.height=(h+25)*Math.ceil(rows.length/cols);
     c.imageSmoothingQuality='high';c.fillStyle='#21382f';c.fillRect(0,0,c.canvas.width,c.canvas.height);
     c.fillStyle='#ffefd1';c.font='14px sans-serif';
     rows.forEach(([label,v],i)=>{
       preset(v);
       if(v.flip){$('mirror').checked=true;render()}
       const x=i%cols*size,y=Math.floor(i/cols)*(h+25);
       c.drawImage(out.canvas,...crop,x,y,size,h);c.fillText(label,x+8,y+h+17)
     });
     results[id]=c.canvas.toDataURL('image/webp',.95)
   }
   sheet('coats',options.Outfit.flatMap(Outfit=>['None','Braid'].map(Back=>[Outfit+' / '+Back,{Outfit,Back,flip:Back==='Braid'}])),4,270,[0,448,1024,576]);
   sheet('locks',options.Hair.flatMap((Hair,i)=>[0,1].map(j=>{
     const Back=options.Back[(i+j)%6],Hat=j?i%2?'Artist':'Cap':'None';
     return [[Hair,Back,Hat].join(' / '),{Hair,Back,Hat,flip:!!j}]
   })),5,222,[0,0,1024,822]);
   sheet('details',options.Eyes.flatMap((Eyes,i)=>[0,1,2].map(j=>{
     const Brows=options.Brows[(i+j)%6],Frames=options.Frames[j],Earrings=options.Earrings[(i+j)%5];
     return [[Eyes,Brows,Frames,Earrings].join(' / '),{...bald,Eyes,Brows,Frames,Earrings,Accents:'Piercings',Nose:j===0?'Original':'Button',Mouth:j===1?'Smirk':'Original'}]
   })),3,350,[290,175,455,360]);
   return results
 });
 for(const [id,url] of Object.entries(sheets))fs.writeFileSync('studies/22/'+id+'.webp',Buffer.from(url.split(',')[1],'base64'));
 }finally{await b.close()}
})();
