import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:980}});
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 await page.click('#cal summary');
 const capture=()=>page.evaluate(async()=>{await render();return canvas.toDataURL()});
 const start=await capture();
 await page.selectOption('#part','eyes');
 await page.selectOption('#point','Pupil L');
 await page.screenshot({path:'studies/lab-12/calibration.png'});
 for(const mirrored of [false,true]){
   await page.setChecked('#mirror',mirrored);
   const before=await capture();
   const box=await page.locator('#marks').boundingBox();
   const x=box.x+box.width*(mirrored?567:457)/1024,y=box.y+box.height*377/1024;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+9,y);await page.mouse.up();
   assert.ok((Number(await page.inputValue('#px'))-457)*(mirrored?-1:1)>10);
   assert.ok((await capture())!==before);
   await page.click('#clear');
   assert.ok((await capture())===before);
 }
 await page.uncheck('#mirror');
 await page.fill('#zoom','130');await page.press('#zoom','Tab');await capture();
 assert.match(await page.innerText('#status'),/Check fit/);
 const file=async id=>{const waiting=page.waitForEvent('download');await page.click('#'+id);return (await waiting).path()};
 const saved=await file('export');
 const custom=await capture();
 await page.click('#clear');assert.ok((await capture())===start);
 await page.setInputFiles('#fileFit',saved);await page.waitForSelector('#notice:text("Fitting loaded")');
 assert.ok((await capture())===custom);
 assert.equal(readFileSync(await file('proof')).readUInt32BE(16),2048);
 await page.click('#clear');await page.check('#hide');assert.ok((await capture())!==start);
 await page.click('#reset');assert.ok((await capture())===start);
 await page.setViewportSize({width:390,height:840});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=390));
 console.log('Calibration interaction checks passed');
}finally{await browser.close()}
