import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:980}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 await page.click('#cal summary');
 for(const [key,base] of Object.entries(JSON.parse(readFileSync('avatars/ensemble.json')))){
   await page.selectOption('#view',key);
   await page.evaluate(()=>render());
   await page.selectOption('#point','Pupil L');
   const [u,v]=base.points['Pupil L'];
   const box=await page.locator('#marks').boundingBox();
   const x=box.x+u*box.width/1024,y=box.y+v*box.height/1024;
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+8,y);await page.mouse.up();
   assert.ok(Number(await page.inputValue('#px'))>u+6,key);
   await page.click('#clear');
   assert.equal(Number(await page.inputValue('#px')),u);
 }
 await page.selectOption('#view','painted');
 await page.evaluate(()=>render());
 assert.deepEqual(errors,[]);
 console.log('All eight trainer selectors, drag and reset passed');
}finally{await browser.close()}
