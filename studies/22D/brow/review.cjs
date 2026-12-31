const fs=require('fs'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1000,height:690}});
 await p.setContent(fs.readFileSync(__dirname+'/../../../previews/woodland-22DE.html','utf8'));
 const data=await p.evaluate(async()=>{
  await ready;
  const key='near-brow',brow=assets[key],box=controls[key];
  const sheet=document.createElement('canvas');sheet.width=1000;sheet.height=690;
  const g=sheet.getContext('2d');g.fillStyle='#f4ebd9';g.fillRect(0,0,1000,690);
  function label(t,x,y){g.fillStyle='#214337';g.font='20px Georgia';g.fillText(t,x,y)}
  label('WOODLAND    /    Near eyebrow                                 22D    •    Independent layer study',24,36);
  const snap=()=>{render();return canvas.toDataURL()};
  const active=snap();g.drawImage(canvas,22,56,464,464);
  function detail(name,y){render();label(name,508,y);g.drawImage(canvas,395,195,190,150,508,y+10,456,360)}
  detail('Eye and brow at 2.4×',77);
  box.checked=false;const prior=compose();
  const off=snap();box.checked=true;const on=compose();
  let count=0;
  for(let i=0;i<on.length;i+=4){
    if(on.slice(i,i+4).some((v,j)=>v!==prior[i+j])){
      if(!brow[i+3])throw Error('Leak');
      count++;
    }
  }
  box.checked=false;if(snap()!==off||compose().some((v,i)=>v!==prior[i]))throw Error('Removal');
  $('#bare').click();box.checked=true;const alone=snap();
  label('Brow alone',22,550);g.drawImage(canvas,389,195,200,100,22,560,200,100);
  $('#reset').click();box.checked=false;render();label('Removed',248,550);g.drawImage(canvas,389,195,200,100,248,560,200,100);
  $('#solo').value=key;$('#forest').checked=false;render();
  label('Transparent edges',508,478);
  for(const [i,c] of ['#fff','#151515','#72d5cc'].entries()){
   g.fillStyle=c;g.fillRect(508,490+60*i,456,60);g.drawImage(canvas,418,215,140,56,668,492+60*i,140,56);
  }
  for(const [x,y] of [[432,263],[469,241],[507,229]]){
   if(!brow[4*(y*1024+x)+3])throw Error('Missed anchor '+x);
  }
  return {count,alone,off,sheet:sheet.toDataURL()};
 });
 console.log('Changed inside brow only',data.count);delete data.count;
 for(const [k,url] of Object.entries(data))fs.writeFileSync(__dirname+'/'+k+'.png',Buffer.from(url.split(',')[1],'base64'));
 }finally{await b.close()}
})();
