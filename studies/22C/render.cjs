// Run from repository root. No other pose or historical kit is loaded.
const fs=require('node:fs'),{chromium}=require('playwright');
const root='trainers/woodland/',dir='studies/22C/';
const map=require('../../trainers/woodland/landmarks.json'),body=require('../../trainers/woodland/foundation/anatomy.json');
if(map.pose!==body.pose)throw Error('pose mismatch');
const paths={base:dir+'source.png',wardrobe:root+'foundation/uncovered.png',master:root+'master/portrait.webp',scene:'avatars/backgrounds/woodland.webp'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 const result=await p.evaluate(async({images,points,inferred})=>{
   for(const [key,url] of Object.entries(images)){
     const im=new Image();im.src=url;await im.decode();images[key]=im;
   }
   function surface(){
     const c=document.createElement('canvas');c.width=c.height=1024;
     const g=c.getContext('2d');g.imageSmoothingQuality='high';return g
   }
   const base=surface(),front=surface(),rear=surface();
   base.drawImage(images.base,0,0,1024,1024);
   // Trace the inner fabric edges once on the pose's original costume.
   // The two collar wings sit behind the upper neck.
   const opening='M453 568L451 631C472 655 527 687 548 711C570 735 559 785 572 802Q625 831 661 815C647 781 672 754 644 720Q619 697 625 647L629 586Z';
   const wings='M350 562H454L451 631L350 642Z M629 582L625 647L730 690V573Z';
   for(const g of [front,rear]){
     g.clip(new Path2D('M0 568H1024V1024H0Z '+opening),'evenodd');
     if(g===front)g.clip(new Path2D('M0 0H1024V1024H0Z '+wings),'evenodd');
     else g.clip(new Path2D('M347 562H454L451 634L347 645Z M629 582L625 650L733 694V573Z'));
     g.drawImage(images.wardrobe,0,0);
   }
   const render=(layers,guide=false)=>{
     const g=surface();g.drawImage(images.scene,0,0,1024,1024);
     for(const layer of layers)g.drawImage(layer.canvas||layer,0,0);
     if(guide)for(const [name,[x,y]] of Object.entries(points)){
       g.beginPath();g.arc(x,y,4.4,0,2*Math.PI);
       g.fillStyle=inferred.includes(name)?'#ffcf50':'#49ffef';g.fill();
       g.strokeStyle='#162637';g.lineWidth=1.6;g.stroke()
     }
     return g.canvas.toDataURL()
   };
   const check=(test,msg)=>{if(!test)throw Error(msg)};
   const alpha=(g,x,y)=>g.getImageData(x,y,1,1).data[3];
   for(const k of ['Chin','Neck L','Neck R','Clavicle','Crown','Shoulder L','Shoulder R','Upper arm L','Upper arm R']){
     const [x,y]=points[k];
     check(base.getImageData(x-10,y-10,21,21).data.some((v,i)=>i%4===3&&v>240),k)
   }
   for(const [x,y] of [[500,600],[550,700],[603,775],[612,810]]){
     check(alpha(base,x,y)>240&&!alpha(front,x,y)&&!alpha(rear,x,y),'covered skin '+[x,y])
   }
   const clean=render([base]),dressed=render([rear,base,front]);
   check(clean!==dressed&&render([base])===clean,'outfit removal');
   return {anatomy:base.canvas.toDataURL(),front:front.canvas.toDataURL(),rear:rear.canvas.toDataURL(),
     '01-master':render([images.master]),'02-landmarks':render([base],true),'03-outfit':dressed}
 },{images:Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,'data:image/'+v.split('.').pop()+';base64,'+fs.readFileSync(v,'base64')])),points:{...map.points,...body.points},inferred:body.inferred});
 for(const [name,url] of Object.entries(result))fs.writeFileSync((name==='anatomy'?root+'foundation/':dir)+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
