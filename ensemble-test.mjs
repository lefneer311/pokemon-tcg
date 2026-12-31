import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true});
 page.on('pageerror',e=>console.error(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const originals=Object.fromEntries(Object.values(JSON.parse(readFileSync('avatars/ensemble.json'))).map(({id,scene})=>[scene,'data:image/webp;base64,'+readFileSync('studies/ensemble/'+id+'.webp').toString('base64')]));
 const result=await page.evaluate(async originals=>{
   const grid=canvas.cloneNode(),paint=grid.getContext("2d");grid.width=grid.height=1536;
   await preset11();paint.drawImage(canvas,0,1024,512,512);
   const sheet=canvas.cloneNode(),g=sheet.getContext('2d');
   sheet.width=1280;sheet.height=2560;
   const capture=()=>output.getImageData(0,0,1024,1024).data;
   let y=0;
   for(const [key,url] of Object.entries(originals)){
     view.value=key;mirror.checked=false;await switchBase(key);
     const target=canvas.cloneNode(),t=target.getContext('2d');
     t.drawImage(await images['backgrounds'+key],0,0);t.drawImage(await load11(url),0,0);
     const pixels=t.getImageData(0,0,1024,1024).data;
     const baseline=capture();
     const errors=baseline.reduce((n,v,i)=>n+(v!==pixels[i]),0);
     if(errors)throw Error(key+' master mismatch '+errors);
     g.drawImage(canvas,0,y,320,320);
     const index=guide.id-1;paint.drawImage(canvas,index%3*512,Math.floor(index/3)*512,512,512);
     panel.open=true;overlay();
     g.drawImage(canvas,320,y,320,320);g.drawImage(marks,320,y,320,320);
     const fit=JSON.stringify(data);
     data.points['Pupil L'][0]+=15;
     await render();
     if(capture().every((v,i)=>v===baseline[i]))throw Error(key+' unmapped pupil');
     loadFit(fit);await render();
     mirror.checked=true;await render();g.drawImage(canvas,640,y,320,320);
     mirror.checked=false;await render();
     if(capture().some((v,i)=>v!==baseline[i]))throw Error(key+' mirror');
     for(const el of Object.values(variants))el.selectedIndex=1;
     controls.Hair.value='#733433';controls.Primary.value='#234348';
     await render();
     for(const name of ["Pupil L","Pupil R","Mouth"]){
       const [x,y]=guide.points[name];
       if(subject.getContext("2d").getImageData(x,y,1,1).data[3]!==255)throw Error(key+" hole at "+name);
     }
     await render();g.drawImage(canvas,960,y,320,320);
     await switchBase(key,true);y+=320;
   }
   view.value='painted';await switchBase('painted');
   if(guide!==labGuide)throw Error('lab');
   return [sheet,grid].map(c=>c.toDataURL('image/jpeg',.94));
 },originals);
 writeFileSync('studies/ensemble/review.jpg',Buffer.from(result[0].split(',')[1],'base64'));
 writeFileSync('studies/ensemble/nine.jpg',Buffer.from(result[1].split(',')[1],'base64'));
 console.log('All eight assemblies matched, calibration and mirror checks passed');
}finally{await browser.close()}
