import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const result=await page.evaluate(async()=>{
   const capture=()=>output.getImageData(0,0,1024,1024).data;
   const diff=(a,b)=>a.some((v,i)=>v!==b[i]);
   let count=0;
   for(const key of [...Object.keys(roster),'painted']){
     view.value=key;mirror.checked=false;await switchBase(key,true);
     const baseline=capture(),fields=guide.scene?variants:picks;
     const check=(ok,msg)=>{if(!ok)throw Error(key+' '+msg)};
     const fit=JSON.stringify(data);
     data.points['Pupil L'][0]+=18;
     await render();check(diff(capture(),baseline),'unmapped pupil');
     loadFit(fit);await render();
     mirror.checked=true;await render();check(diff(capture(),baseline),'mirror did nothing');
     mirror.checked=false;await render();check(!diff(capture(),baseline),'mirror changed source');
     blankHead=true;await render();
     const bare=capture();
     // Sample the uncomposited head. A background would conceal holes in the skin.
     for(const name of ['Pupil L','Pupil R','Mouth','Nose tip','Brow L','Brow R']){
       const [x,y]=guide.points[name];
       const alpha=subject.getContext('2d').getImageData(x-3,y-3,7,7).data;
       check(alpha.every((v,i)=>i%4!==3||v===255),'missing underpaint at '+name);
     }
     check(diff(bare,baseline),'blank head');
     controls.Hair.value='#00bbff';await render();
     check(!diff(bare,capture()),'hair pigment leaked into bare skin');
     blankHead=false;
     for(const [k,[,...options]] of Object.entries(options11)){
       const select=fields[k],initial=select.value;
       check(JSON.stringify([...select.options].map(o=>o.value))===JSON.stringify(options),'options for '+k);
       for(const value of options){
         select.value=value;
         await render();count++;
         mirror.checked=true;
         await render();
         mirror.checked=false;
         if(k==='length'&&value==='Braid'){
           await render();const before=capture();
           controls.Tie.value='#33ff22';await render();
           check(diff(before,capture()),'tie missing');
         }
       }
       select.value=initial;
     }
     await render();
     const skinBefore=capture();
     controls.Skin.value='#ff7a00';await render();
     check(diff(skinBefore,capture()),'skin pigment unchanged');
   }
   return count;
 });
 if(errors.length)throw Error(errors.join('\n'));
 console.log(result+' choices rendered, nine bases verified');
}finally{await browser.close()}
