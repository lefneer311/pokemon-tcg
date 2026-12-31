import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true});
 page.on('pageerror',e=>console.error(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const results=await page.evaluate(async count=>{
   const sheets=Array.from({length:count},()=>{const s=canvas.cloneNode();s.width=s.height=1200;return s.getContext('2d')});
   for(const key of [...Object.keys(roster),'painted']){
     view.value=key;await switchBase(key,true);
     const id=guide.id||7,ui=guide.scene?variants:picks;
     for(const [i,g] of sheets.entries()){
       blankHead=i===1;
       if(i===2){controls.Skin.value='#fe7800';controls.Hair.value='#493691';controls.Tie.value='#00ffff';ui.length.value='Braid'}
       if(i>2){
         for(const [k,el] of Object.entries(ui))el.selectedIndex=(i-3+(k==='jacket'?id-1:0))%el.options.length;
         ui.headwear.value=['Cap','Artist','Spruce','Bow'][id%4];
         ui.earrings.value='Gold';ui.piercings.value='None';
         controls.Skin.value=guide.colors?.Skin||defaults11.Skin;
       }
       await render();
       g.drawImage(canvas,(id-1)%3*400,Math.floor((id-1)/3)*400,400,400);
     }
   }
   return sheets.map(s=>s.canvas.toDataURL('image/jpeg',.95));
 },Number(process.argv[2]||4));
 for(const [i,png] of results.entries())writeFileSync('studies/15/'+['portraits','bases','pigments','wardrobe'][i]+(i>3?i:'')+'.jpg',Buffer.from(png.split(',')[1],'base64'));
}finally{await browser.close()}
