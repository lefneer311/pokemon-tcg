// Inspect the files actually indexed for the pose, independently of the preview.
const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await b.newPage({offline:true});
 fs.mkdirSync('reports',{recursive:true});
 const plates=Object.values(require('../../trainers/woodland/alternatives.json')).flatMap(group=>Object.entries(group));
 const inputs=plates.map(([key,path])=>[key,'data:image/png;base64,'+fs.readFileSync('trainers/woodland/'+path).toString('base64')]);
 const sheets=await page.evaluate(async inputs=>{
   const colors=['#111','#fff','#23c8bc'];
   const sheets=colors.map(color=>{
     const canvas=document.createElement('canvas');
     canvas.width=1250;canvas.height=1400;
     const c=canvas.getContext('2d');c.imageSmoothingQuality='high';
     c.fillStyle=color;c.fillRect(0,0,1250,1400);c.font='13px sans-serif';
     c.fillStyle=color==='#111'?'white':'black';return c
   });
   const native=document.createElement('canvas');native.width=native.height=1024;
   const stage=native.getContext('2d',{willReadFrequently:true});
   for(const [i,[name,url]] of inputs.entries()){
     const im=new Image();im.src=url;await im.decode();
     stage.clearRect(0,0,1024,1024);stage.drawImage(im,0,0);
     const d=stage.getImageData(0,0,1024,1024).data;
     let x=1024,y=1024,r=0,b=0;
     for(let j=0;j<1024*1024;j++)if(d[4*j+3]>8){
       x=Math.min(x,j%1024);r=Math.max(r,j%1024);
       y=Math.min(y,j>>10);b=Math.max(b,j>>10)
     }
     const w=r-x+1,h=b-y+1,s=Math.min(222/w,107/h,2);
     for(const c of sheets){
       const u=i%5*250,v=Math.floor(i/5)*140;
       c.drawImage(im,x,y,w,h,u+125-w*s/2,v+56-h*s/2,w*s,h*s);
       c.fillText(name,u+12,v+130)
     }
   }
   return sheets.map(c=>c.canvas.toDataURL('image/webp',.95))
 },inputs);
 sheets.forEach((url,i)=>fs.writeFileSync('reports/plates-'+i+'.webp',Buffer.from(url.split(',')[1],'base64')))
 }finally{await b.close()}
})();
