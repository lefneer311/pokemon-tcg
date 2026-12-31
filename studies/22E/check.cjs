const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),run=require('node:child_process').execFileSync;
const dir='studies/22E/';
const decoded=path=>run('convert',[path,'-depth','8','rgba:-'],{maxBuffer:6e6});
(async()=>{
 const {slots,protectedAreas,validate}=await import('../22D/contract.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 await p.setContent(fs.readFileSync(process.argv[2]||'previews/woodland-22DE.html','utf8'));
 const shots=await p.evaluate(async({slots,protectedAreas})=>{
   await ready;
   const result={},capture=()=>canvas.toDataURL();
   const same=(a,b,label)=>{
     const x=new Uint32Array(a.buffer),y=new Uint32Array(b.buffer);
     if(x.length!==y.length)throw Error(label);
     for(let i=0;i<x.length;i++)if(x[i]!==y[i])throw Error(label+' at '+[i%1024,i>>10]);
   };
   $('#bare').click();
   const base=compose();
   same(base,assets.anatomy,'Bare anatomy');
   result.foundation=capture();
   // Also runs against the rejected workshop with its default finish enabled.
   if(controls.finish)controls.finish.checked=true;
   for(const key of ['sweep','rear-hair','braid','wrap']){
     if(!controls[key])continue;
     controls[key].checked=true;
     const after=compose();
     for(const [x,y,r,b] of protectedAreas)for(let j=y;j<b;j++){
       same(base.slice(4096*j+x*4,4096*j+r*4),after.slice(4096*j+x*4,4096*j+r*4),'Hair changed protected pixels in row '+j);
     }
     controls[key].checked=false;
   }
   const expected=Object.keys(slots).filter(k=>slots[k]);
   if(String(expected)!==String(order)||String(expected)!==String(Object.keys(assets)))throw Error('Unexpected plates');
   const boxes=[...new Set(Object.values(controls))];
   if(boxes.length!==expected.length-2||controls.jacket!==controls.collar)throw Error('Missing independent switch');
   // Independently reference each stack using integer alpha weights.
   const reference=omit=>{
     const out=new Uint8Array(base.length);
     for(const id of expected){
       if(id===omit||id!=='anatomy'&&!controls[id].checked)continue;
       const src=assets[id];
       for(let i=0;i<src.length;i+=4){
         const top=src[i+3]*255;
         if(!top)continue;
         const bottom=(255-src[i+3])*out[i+3],total=top+bottom;
         for(let j=i;j<i+3;j++)out[j]=Math.round((top*src[j]+bottom*out[j])/total);
         out[i+3]=Math.round(total/255);
       }
     }
     return out;
   };
   for(let mask=0;mask<2**boxes.length;mask++){
     boxes.forEach((box,i)=>box.checked=!!(mask&(1<<i)));
     same(compose(),reference(),'Combination '+mask);
   }
   $('#reset').click();result.active=capture();
   const full=compose();
   for(const key of order){
     $('#solo').value=key;
     same(compose(),assets[key],'Solo '+key);
     if(key==='anatomy')continue;
     $('#solo').value='omit:'+key;
     const omitted=compose();
     same(omitted,reference(key),'Omission '+key);
     if(!omitted.some((v,i)=>v!==full[i]))throw Error('Invisible '+key);
   }
   $('#reset').click();controls.jacket.click();result.casual=capture();
   $('#reset').click();$('#mirror').click();result.mirror=capture();
   $('#reset').click();if(capture()!==result.active)throw Error('Reset mismatch');
   $('#forest').click();
   let str='';
   for(let i=0;i<full.length;i+=16384)str+=String.fromCharCode(...full.subarray(i,i+16384));
   result.raw=btoa(str);
   return result;
 },{slots,protectedAreas});
 for(const [id,path] of Object.entries(slots)){
   if(!path)continue;
   const raw=decoded(path);
   validate(id,raw);
   assert.equal(await p.evaluate(id=>{let s='';for(let i=0;i<assets[id].length;i+=16384)s+=String.fromCharCode(...assets[id].subarray(i,i+16384));return btoa(s)},id)===raw.toString('base64'),true,id);
 }
 const download=p.waitForEvent('download');
 await p.locator('a').click();
 await (await download).saveAs(dir+'transparent.png');
 const actual=Buffer.from(shots.raw,'base64');delete shots.raw;
 for(const [key,url] of Object.entries(shots))fs.writeFileSync(dir+key+'.png',Buffer.from(url.split(',')[1],'base64'));
 assert(decoded(dir+'transparent.png').equals(actual),'transparent export altered RGBA');
 assert(decoded(dir+'foundation.png').equals(decoded('studies/22C/04-foundation.png')),'22C changed');
 console.log('Active combinations passed. Withheld:',Object.keys(slots).filter(k=>!slots[k]));
 }finally{await browser.close()}
})();
