// Reproduce revision 10 from the actual offline studio and the approved reference.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir='studies/lab-10/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try {
  const page=await browser.newPage({offline:true});
  await page.setContent(readFileSync('previews/studio.html','utf8'));
  const sheets=await page.evaluate(async src=>{
    const ref=new Image();
    ref.src=src;
    await ref.decode();
    const result={};
    const sheet=document.createElement('canvas'),g=sheet.getContext('2d');
    const capture=name=>result[name]=sheet.toDataURL().split(',')[1];
    const size=(w,h)=>{
      sheet.width=w; sheet.height=h;
      g.imageSmoothingQuality='high';
      g.fillStyle='#f6efdf';g.fillRect(0,0,w,h);
    };
    await choose({...laboratory,view:'study',mirrored:true});
    const flip=await createImageBitmap(canvas);
    await choose({...laboratory,view:'study'});
    result.portrait=canvas.toDataURL().split(',')[1];
    size(836,418);
    g.drawImage(ref,0,0);
    g.drawImage(canvas,418,0,418,418);
    capture('comparison');
    // Match the two eye midpoints and ~73 px separation in a 300 px square.
    size(600,300);
    g.drawImage(ref,76,20,300,300,0,0,300,300);
    g.drawImage(canvas,190,66,710,710,300,0,300,300);
    capture('expression');
    size(1024,512);
    g.drawImage(canvas,0,0,512,512);
    g.drawImage(flip,512,0,512,512);
    capture('mirror');
    size(520,360);
    for(const [x,y,d] of [[10,10,340],[388,66,84],[410,198,40]]){
      g.save();g.beginPath();g.arc(x+d/2,y+d/2,d/2,0,Math.PI*2);g.clip();
      g.drawImage(canvas,x,y,d,d);g.restore();
    }
    capture('crops');
    return result;
  },'data:image/png;base64,'+readFileSync(dir+'registration.png').toString('base64'));
  const download=page.waitForEvent('download');
  await page.click('#save');
  assert.equal(readFileSync(await (await download).path()).toString('base64'),sheets.portrait);
  for(const [name,data] of Object.entries(sheets))
    writeFileSync(dir+name+'.png',Buffer.from(data,'base64'));
} finally {await browser.close()}
