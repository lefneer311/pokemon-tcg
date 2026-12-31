// Capture the existing face-only experiment without changing its renderer.
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const page=await browser.newPage({offline:true});
 await page.setContent(fs.readFileSync('previews/woodland.html','utf8'));
 const points=JSON.parse(fs.readFileSync("trainers/woodland/landmarks.json")).points;
 const archive='studies/17/';
 for(const dir of ['validation','calibration','layers'])fs.mkdirSync(archive+dir,{recursive:true});
 const result=await page.evaluate(async(points)=>{
  await ready;
  const proof={'validation/assembly':$('portrait').toDataURL()};
  $('master').click();
  if(proof['validation/assembly']!==$('portrait').toDataURL())throw Error('Master differs');
  $('bare').click();
  proof['validation/clear']=$('portrait').toDataURL();
  proof['validation/partial-base']=figure.canvas.toDataURL();
  for(const f of features){
    const id=f.label.toLowerCase().replace(' ','-');
    proof['layers/'+id]=f.layer.canvas.toDataURL();
    $('assembled').click(); f.visible=false; render();
    if(proof['validation/assembly']===$('portrait').toDataURL())throw Error(id);
    proof['removal-'+id]=$('portrait').toDataURL();
  }
  $('assembled').click();$('flip').checked=true;render();
  proof['validation/mirror']=$('portrait').toDataURL();
  $('flip').checked=false;$('Skin').value='#ff7900';$('Hair').value='#47229a';$('Tie').value='#00ffff';render();
  proof['validation/stress']=$('portrait').toDataURL();
  const sheet=document.createElement('canvas');sheet.width=1200;sheet.height=1200;
  const g=sheet.getContext('2d');
  for(const [i,key] of ['validation/assembly','validation/clear','validation/stress',...Object.keys(proof).filter(k=>k.startsWith('removal-'))].entries()){
    const img=new Image();img.src=proof[key];await img.decode();g.drawImage(img,i%3*400,Math.floor(i/3)*400,400,400);
    if(key.startsWith('removal-'))delete proof[key];
  }
  proof['validation/removals']=sheet.toDataURL();const overlay=surface();overlay.drawImage(source.canvas,0,0);for(const [x,y] of Object.values(points)){overlay.beginPath();overlay.arc(x,y,4,0,Math.PI*2);overlay.fillStyle="cyan";overlay.fill();overlay.stroke()}proof["calibration/overlay"]=overlay.canvas.toDataURL();return proof;
 },points);
 for(const [name,url] of Object.entries(result))fs.writeFileSync(archive+name+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await browser.close()}
})();
