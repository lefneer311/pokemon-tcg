// Reproduce with the prior workshop exported from af75d51.
const fs=require('node:fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true});
 const shots=[];
 for(const file of [process.argv[2], 'previews/woodland-22.html']){
   await p.setContent(fs.readFileSync(file,'utf8'));
   shots.push(await p.evaluate(async depth=>{
     await ready;
     return (depth?[
       ["Brass · bridge",{...bald,Frames:"Brass"},[303,216,271,203]],
       ["Wire · bridge",{...bald,Frames:"Wire"},[303,216,271,203]],
       ["Cap · temple",{Hair:"Curls",Hat:"Cap"},[185,0,600,391]],
       ["Curls · braid",{Hair:"Curls",hair:"#1d6ad0"},[155,0,788,1024]],
       ["Crop · braid",{Hair:"Crop",hair:"#9c3738"},[155,0,788,1024]],
       ["Coast · opening",{...bald,Outfit:"Coast"},[346,510,412,402]]
     ]:[
       ['Plum coat · uncovered',{...bald,Outfit:'Plum coat'},[279,473,485,536]],
       ['Varsity · mirrored',{Hair:'Crop',Back:'None',Outfit:'Varsity',flip:true},[256,438,512,566]],
       ['Spruce · curls and waves',{Hair:'Curls',Hat:'Spruce',Back:'Waves'},[45,0,890,825]],
       ['Cap · wisp and ponytail',{Hair:'Wisp',Hat:'Cap',Back:'Ponytail'},[102,0,915,825]],
       ['Wire · hoops and ear studs',{...bald,Frames:'Wire',Earrings:'Hoops',Accents:'Piercings'},[295,158,467,428]],
       ['Artist · tousled and waves',{Hair:'Tousled',Hat:'Artist',Back:'Waves',flip:true},[37,0,950,840]]
     ]).map(([title,v,rect])=>{
       preset(v);$('mirror').checked=!!v.flip;render();
       const c=surface();c.canvas.width=rect[2];c.canvas.height=rect[3];
       c.drawImage(out.canvas,...rect,0,0,rect[2],rect[3]);
       return [title,c.canvas.toDataURL()]
     })
   },process.argv.includes('--depth')));
   await p.goto('about:blank')
 }
 const data=await p.evaluate(async shots=>{
   const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=1320;
   const g=canvas.getContext('2d');g.fillStyle='#172e2b';g.fillRect(0,0,1440,1320);
   g.imageSmoothingQuality='high';
   for(const [j,group] of shots.entries())for(const [i,[title,url]] of group.entries()){
     const x=i%2*720+j*352+10,y=Math.floor(i/2)*440;
     const im=new Image();im.src=url;await im.decode();
     const scale=Math.min(348/im.width,354/im.height);
     g.drawImage(im,x+(348-im.width*scale)/2,y+38+(354-im.height*scale)/2,im.width*scale,im.height*scale);
     g.fillStyle=j?'#89e2bc':'#d5cebf';g.font='16px system-ui';g.fillText(j?'Revised':'Previous',x+10,y+415);
     if(!j){g.fillStyle='#ffe5b2';g.font='20px system-ui';g.fillText(title,x+10,y+29)}
   }
   return canvas.toDataURL('image/webp',.96)
 },shots);
 fs.writeFileSync(process.argv.includes('--depth')?'studies/22/depth.webp':'studies/22/comparison.webp',Buffer.from(data.split(',')[1],'base64'))
 }finally{await b.close()}
})();
