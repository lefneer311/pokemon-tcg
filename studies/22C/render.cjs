// Run from repository root. No other pose or historical kit is loaded.
const fs=require('node:fs'),{chromium}=require('playwright');
const root='trainers/woodland/',dir='studies/22C/';
const map=require('../../trainers/woodland/landmarks.json'),body=require('../../trainers/woodland/foundation/anatomy.json');
if(map.pose!==body.pose||require("./collar.json").pose!==map.pose)throw Error('pose mismatch');
const paths={previous:dir+"narrow.png",turned:dir+"turned.png",base:dir+'source.png',wardrobe:root+'foundation/uncovered.png',master:root+'master/portrait.webp',scene:'avatars/backgrounds/woodland.webp'};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 const result=await p.evaluate(async({images,points,inferred,collar})=>{
   for(const [key,url] of Object.entries(images)){
     const im=new Image();im.src=url;await im.decode();images[key]=im;
   }
   function surface(){
     const c=document.createElement('canvas');c.width=c.height=1024;
     const g=c.getContext('2d');g.imageSmoothingQuality='high';return g
   }
   const base=surface(),front=surface(),rear=surface();
   base.drawImage(images.base,0,0,1024,1024);

   // Keep the original head registration. Blend only on the clear neck.
   const lower=surface();
   lower.drawImage(images.turned,6,4,1024,1024);
   // Bring the neck edges into register above the collar. The full shoulder
   // painting is unchanged below the neck and includes both clavicle shadows.
   const joint=surface();
   joint.drawImage(lower.canvas,0,0);
   joint.clearRect(0,622,1024,60);
   for(let y=622;y<682;y++){
     const t=Math.max(0,(682-y)/60);
     const ease=t*t*(3-2*t);
     const shift=9*ease;
     const scale=1-shift/188;
     joint.drawImage(lower.canvas,0,y,1024,1,628*(1-scale)+2.5*ease,y,1024*scale,1);
   }
   // Register the V separately from the sternum. Only sample inside the
   // undershirt opening and taper to zero at both fixed armholes.
   const [target,tipY]=points['Neckline apex'];
   const sourceX=710;
   const pixels=lower.getImageData(0,0,1024,1024).data;
   const patch=joint.getImageData(420,880,360,144);
   for(let y=880;y<1024;y++){
     const t=Math.min(1,(y-880)/(tipY-880));
     const offset=(sourceX-target)*t*t*(3-2*t);
     for(let x=420;x<780;x++){
       const weight=Math.min(1,(x-420)/220,(780-x)/75);
       const u=x+offset*weight,lo=Math.floor(u),frac=u-lo;
       const i=4*(1024*y+lo),j=4*((y-880)*360+x-420);
       for(let c=0;c<4;c++)patch.data[j+c]=pixels[i+c]*(1-frac)+pixels[i+c+4]*frac;
     }
   }
   joint.putImageData(patch,420,880);
   const old=base.getImageData(0,622,1024,402),next=joint.getImageData(0,622,1024,402);
   for(let i=0;i<old.data.length;i++){
     const t=Math.min(1,(i>>12)/12);
     old.data[i]=old.data[i]*(1-t)+next.data[i]*t
   }
   base.putImageData(old,0,622);
   // Each collar wing has its own seat and depth switch.
   const {left,right}=collar;
   const [lx,ly]=left.seat,[rx,ry]=right.seat;
   const opening=`M452 568L452 609L${lx} ${ly}C467 651 527 687 548 711C570 735 559 785 572 802Q625 831 661 815C647 781 672 754 644 720Q620 693 ${rx} ${ry}L631 586Z`;
   const wings=new Path2D();
   for(const side of [left,right]){
     const [x,y]=side.seat,[edge,top,bottom]=side.back,[nx,ny]=points[side.neck];
     const wing=new Path2D(`M${nx} ${ny-23}L${x} ${y}L${edge} ${bottom}V${top}Z`);
     wings.addPath(wing);
     rear.save();
     // Underlap at each seat to avoid an antialiased seam.
     rear.clip(new Path2D(`M${nx} ${ny-23}L${side===left?453:x} ${y+12}L${edge} ${bottom+2}V${top}Z`));
     if(side===right){
       // Stretch only the dark lining under the neck. Keep the rim fixed.
       rear.drawImage(images.wardrobe,634,575,18,103,621,575,31,103);
       rear.drawImage(images.wardrobe,652,575,90,119,652,575,90,119)
     }else rear.drawImage(images.wardrobe,0,0);
     rear.restore()
   }
   front.clip(new Path2D('M0 568H1024V1024H0Z '+opening),'evenodd');
   const visible=new Path2D();visible.rect(0,0,1024,1024);visible.addPath(wings);
   front.clip(visible,'evenodd');
   front.drawImage(images.wardrobe,0,0);
   const detail=surface();detail.canvas.width=790;detail.canvas.height=496;
   for(const layer of [rear,base,front])detail.drawImage(layer.canvas,361,558,395,248,0,0,790,496);
   const render=(layers,guide=false)=>{
     const g=surface();g.drawImage(images.scene,0,0,1024,1024);
     for(const layer of layers)g.drawImage(layer.canvas||layer,0,0);
     if(guide){
       for(const line of [['Shoulder L','Shoulder R'],['Sternum upper','Sternum mid','Sternum lower'],['Armhole L','Armhole R'],['Lower plane L','Lower plane L end'],['Lower plane R','Lower plane R end']]){
         g.save();g.beginPath();g.setLineDash([7,5]);
         for(const name of line)g.lineTo(...points[name]);
         g.lineWidth=2;g.strokeStyle=line[0]==='Sternum upper'?'#99502a':'#116374';g.stroke();g.restore()
       }
     }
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
   const bust=surface();
   for(const layer of [rear,base,front])bust.drawImage(layer.canvas,0,0);
   for(const [x,y] of [left.seat,right.seat]){
     const sample=bust.getImageData(x-12,y-10,24,22).data;
     check(sample.every((v,i)=>i%4!==3||v>235),'collar gap '+[x,y])
   }
   const row=base.getImageData(0,760,1024,1).data;
   for(const [start,end] of [[270,430],[700,790]]){
     let width=0;
     for(let i=start*4;i<end*4;i+=4)if(row[i+2]>row[i]&&row[i+3]>240)width++;
     check(width>5&&width<45,'strap width '+width)
   }
   const v=base.getImageData(points["Sternum lower"][0],935,1,1).data;
   check(v[0]>v[2]&&v[3]>240,'base neckline too high');
   // Locate the deepest remaining skin between the two slate fabric edges.
   function fitsNeckline(ctx){
     const [cx,cy]=points['Neckline apex'];
     const data=ctx.getImageData(500,cy-12,260,1).data;
     const skin=[];
     for(let x=0;x<260;x++)if(data[4*x]>data[4*x+2]+40)skin.push(x+500);
     return skin.length>0&&Math.abs((skin[0]+skin.at(-1))/2-cx)<16
   }
   const previous=surface();previous.drawImage(images.previous,0,0,1024,1024);
   check(!fitsNeckline(previous)&&!fitsNeckline(lower)&&fitsNeckline(base),'neckline misses its independent anchor');
   const clean=render([base]),dressed=render([rear,base,front]);
   check(clean!==dressed&&render([base])===clean,'outfit removal');
   return {'04-foundation':clean,detail:detail.canvas.toDataURL(),anatomy:base.canvas.toDataURL(),front:front.canvas.toDataURL(),rear:rear.canvas.toDataURL(),
     '01-master':render([images.master]),'02-landmarks':render([base],true),'03-outfit':dressed}
 },{images:Object.fromEntries(Object.entries(paths).map(([k,v])=>[k,'data:image/'+v.split('.').pop()+';base64,'+fs.readFileSync(v,'base64')])),points:{...map.points,...body.points},inferred:body.inferred,collar:require("./collar.json")});
 for(const [name,url] of Object.entries(result))fs.writeFileSync((name==='anatomy'?root+'foundation/':dir)+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
