const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const read=f=>fs.readFileSync(f,'utf8');
const embed=(html,script)=>html.replace('</script></html>',()=>script+'\n</script></html>');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
(async()=>{
 const {defects,zones}=await import('./contracts.mjs');
 const landmarks=JSON.parse(read('trainers/woodland/landmarks.json'));
 const old=embed(read('previews/woodland-20.html'),`
 window.loaded=ready.then(()=>window.syncFit=(values,offsets,flip)=>{
   preset(values);for(const k of keys)adj[k]=[...offsets[k]];
   $('mirror').checked=flip;render();return out.canvas
 });`);
 const candidate=read('reports/candidate.html');
 const studio=embed(candidate,`
 const previous='${Buffer.from(old).toString('base64')}',
 anchors=${JSON.stringify(landmarks.points)},regions=${JSON.stringify(zones(landmarks))};
 ${read('quality/inspect.js')}`);
 assert(studio.includes('function inspect()'));
 fs.writeFileSync('reports/inspect.html',studio);
 const audit=execFileSync(process.execPath,['production/validate.mjs','woodland'],{encoding:'utf8',env:{...process.env,MAGICK_THREAD_LIMIT:'1'}});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent(studio);
 await page.waitForFunction(()=>reference.contentWindow.syncFit&&images.original);
 const scenarios=require('./pairs.cjs')(await page.evaluate(()=>options));
 const panels=await page.evaluate(async scenarios=>{
   await ready;
   const pictures=[];
   const add=(name,canvas=out.canvas,w=320)=>{
     const t=document.createElement('canvas');t.width=w;t.height=w*canvas.height/canvas.width;
     t.getContext('2d').drawImage(canvas,0,0,w,t.height);
     pictures.push([name,t.toDataURL('image/webp',.94)])
   };
   preset();add('Assembly',out.canvas,1024);$('compare').click();add('Master',out.canvas,1024);
   preset();
   for(const m of modes){
     $('mode').value=m;sources();inspect();
     if(m==='Difference'&&$('note').textContent!=='0 different pixels')throw Error($('note').textContent);
     add(m,view,512)
   }
   $('mode').value=modes[0];$('foundation').click();add('Underpainting',out.canvas,1024);
   for(const k of [...keys,'front-hair','back-hair','head','outfit'])add(k,images[k]);
   preset();$('stress').click();add('Contrast');$('mirror').checked=true;render();add('Mirror stress');
   for(const n of [512,256,96]){preset();add(n+' px',out.canvas,n)}
   for(const [a,b] of [['Eyes','Brows'],['Hair','Back'],['Hair','Hat'],['Frames','Eyes'],['Outfit','Hair'],['Mouth','Nose'],['Earrings','Accents'],['Outfit','Back'],['Hat','Back'],['Frames','Brows'],['Earrings','Outfit']]){
     for(const x of options[a])for(const y of options[b]){
       preset({[a]:x,[b]:y});add(a+' '+x+' / '+b+' '+y)
     }
   }
   for(const settings of [{skin:'#5c3320',hair:'#272642',accessory:'#00ffff'},{Outfit:'Coast'},{skin:'#482919'},{Hair:'Crop',Back:'None'},{Eyes:'Gentle',Brows:'None'},{Eyes:'Focus',Brows:'None'},{...bald,Frames:'Brass'}]){
     preset(settings);$('mode').value=modes[8];inspect();add(JSON.stringify(settings)+' · 20 / 22',view,1024)
   }
   for(const [i,settings] of scenarios.entries()){
     preset(settings);
     $('mirror').checked=!!(i%2);render();
     add('Pairwise '+(i+1)+(i%2?' mirrored':'')+' · '+Object.values(settings).join(' / '));
   }
   return pictures
 },scenarios);
 fs.writeFileSync('reports/scenarios.json',JSON.stringify(scenarios,null,2));
 assert.deepEqual(errors,[]);
 const matrix=JSON.parse(read('reports/matrix.json'));
 const table=rows=>'<table>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</table>';
 const review=read('trainers/woodland/validation/review.md');
 fs.writeFileSync('reports/review.html',`<!doctype html><meta charset=utf-8><title>Woodland review</title>
 <style>body{font:16px system-ui;background:#f7f4ea;color:#183b34;margin:4%}pre{white-space:pre-wrap}section{display:flex;flex-wrap:wrap;gap:12px}figure{margin:0;max-width:100%;width:min-content}figcaption{min-width:96px}img{max-width:100%;display:block;background:#baa}td{padding:6px;border-bottom:1px solid #bbb}tr:first-child{font-weight:bold}</style>
 <h2>22D and E · Partial isolation study</h2><p>Withheld plates — ${escape(JSON.parse(read("studies/22D/stack.json")).pending.join(", "))}</p><img alt="Active isolation study" src="data:image/png;base64,${fs.readFileSync("studies/22E/active.png","base64")}">
 <h1>Woodland · workshop 22</h1><strong>Development evidence only · artistic scoring pending</strong>
 <pre>${escape(audit)}</pre><p>Laboratory control, Woodland regression and negative fixtures are logged separately by the regression command. Named pairs and pairwise workshop presets are rendered. Unlisted combinations, NPC pairing, versus screen and production fit remain unverified.</p>
 <details><summary>Existing trainer notes · not a decision on this build</summary><pre>${escape(review)}</pre></details>
 <h2>Defect register</h2>${table([['ID','Issue','Reproduce','Expected','Check','Control'],...defects])}
 <h2>${panels.length} renders</h2><section>${panels.map(([label,url])=>'<figure><img src="'+url+'"><figcaption>'+escape(label)+'</figcaption></figure>').join('')}</section>
 <h2>Legacy registration · independent fit unverified</h2>${table([Object.keys(matrix[0]),...matrix.map(Object.values)])}`);
 console.log(panels.length,'inspection and proof renders');
 }finally{await browser.close()}
})();
