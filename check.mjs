// Run after node build.mjs with Playwright and Chromium available.
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium'});
try {
  const page=await browser.newPage({offline:true,viewport:{width:390,height:840}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(readFileSync('previews/studio.html','utf8'));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=390));
  await page.evaluate(async()=>{
    await choose();
    for(const [key,options] of Object.entries(library)){
      for(const name in options){
        const img=new Image();
        img.src=options[name];
        await img.decode();
        if(img.width!==1024||img.height!==1024)throw Error(name);
      }
    }
    const before=canvas.toDataURL();
    await choose({Hair:'#901925',Skin:'#9b5840',Primary:'#462112',Secondary:'#c6a354',Frames:'#426931',Iris:'#457045',glasses:'Reader'});
    if(before===canvas.toDataURL())throw Error('No change');
    await choose();
    if(before!==canvas.toDataURL())throw Error('Reset failed');
  });
  await page.click('#mix');
  const download=page.waitForEvent('download');
  await page.click('#save');
  const png=readFileSync(await (await download).path());
  assert.equal(png.readUInt32BE(16),1024);
  assert.equal(png.readUInt32BE(20),1024);
  assert.deepEqual(errors,[]);
  console.log('Offline studio, mobile layout, layers, reset and PNG export passed');
} finally {await browser.close()}
