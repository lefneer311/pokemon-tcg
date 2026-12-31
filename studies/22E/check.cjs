const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),run=require('node:child_process').execFileSync;
const dir='studies/22E/',root='trainers/woodland/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await browser.newPage({offline:true});
 await p.setContent(fs.readFileSync('previews/woodland-22DE.html','utf8'));
 const shots=await p.evaluate(async()=>{
   await ready;
   const result={},capture=()=>canvas.toDataURL();
   result.reconstructed=capture();
   $('#bare').click();result.foundation=capture();
   if(compose().some((v,i)=>v!==assets.anatomy[i]))throw Error('foundation');
   $('#reset').click();
   for(const [name,box] of Object.entries(controls)){
     if(name==='braid'||name==='rear-hair'||name==='collar')continue;
     box.click();if(capture()===result.reconstructed)throw Error('no effect '+name);box.click()
   }
   for(const part of ['braid','rear-hair','sweep'])controls[part].checked=false;
   render();result.face=capture();
   $('#reset').click();controls.jacket.click();result.casual=capture();
   $('#reset').click();$('#mirror').click();result.mirror=capture();
   $('#reset').click();
   for(const key of order){
     if(key!=='anatomy'){
       $('#solo').value='omit:'+key;render();
       if(capture()===result.reconstructed)throw Error('no contribution '+key)
     }
     $('#solo').value=key;render();
     if(!compose().some((v,i)=>i%4===3&&v))throw Error('empty '+key)
   }
   $('#reset').click();if(capture()!==result.reconstructed)throw Error('reset mismatch');
   $('#forest').click();
   const bytes=compose();let str='';
   for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
   result.raw=btoa(str);return result
 });
 const download=p.waitForEvent('download');
 await p.locator('a').click();
 await (await download).saveAs(dir+'transparent.png');
 const actual=Buffer.from(shots.raw,'base64');delete shots.raw;
 for(const [key,url] of Object.entries(shots))fs.writeFileSync(dir+key+'.png',Buffer.from(url.split(',')[1],'base64'));
 const master=run('convert',[root+'master/portrait.webp','-depth','8','rgba:-'],{maxBuffer:6e6});
 const saved=run('convert',[dir+'transparent.png','-depth','8','rgba:-'],{maxBuffer:6e6});
 assert(saved.equals(actual),'transparent export altered RGBA');
 const decoded=path=>run('convert',[path,'-depth','8','rgba:-'],{maxBuffer:6e6});
 assert(decoded(dir+'foundation.png').equals(decoded('studies/22C/04-foundation.png')),'22C changed');
 assert.equal(actual.length,master.length);
 const diff=Buffer.alloc(actual.length);let count=0;
 for(let i=0;i<actual.length;i+=4){
   if(master[i+3]!==actual[i+3]||master[i+3]&&master.readUInt32LE(i)!==actual.readUInt32LE(i)){
     count++;diff.writeUInt32LE(0xff2222ff,i)
   }
 }
 console.log({count});
 run('convert',['-size','1024x1024','-depth','8','rgba:-',dir+'difference.png'],{input:diff});
 assert.equal(count,0)
 }finally{await browser.close()}
})();
