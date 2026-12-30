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
    // Verify both studs end up on skin and the neck cannot cover the jacket front.
    for(const [faces,{ears:[x,y,u,v]}] of Object.entries(fits)){
      await choose({faces,earrings:'None','hair-front':'None'});
      const sample=(x,y)=>ctx.getImageData(x-5,y-5,10,10).data.join();
      const left=sample(x,y),right=sample(u,v),seam=sample(390,793);
      await choose({faces,earrings:'Star','hair-front':'None'});
      if(left===sample(x,y)||right===sample(u,v))throw Error('Stud anchor '+faces);
      await choose({faces,earrings:'None','hair-front':'None',Skin:'#814530'});
      if(seam!==sample(390,793))throw Error('Collar '+faces);
      for(const clothing of ['Trail','Varsity','Summit','Field']){
        await choose({faces,clothing});
        if(clothing==="Field" && ["Broad","Round"].includes(faces)){
          const jaw=sample(432,718);
          await choose({faces,clothing:"Summit"});
          if(sample(432,718)!==jaw)throw Error("Field covers jaw "+faces);
          await choose({faces,clothing});
        }
        const leftArm=sample(45,1000),rightArm=sample(979,1000);
        const front=sample(405,827),neck=sample(512,785);
        await choose({faces,clothing,Skin:'#704136'});
        if(front!==sample(405,827)||neck===sample(512,785))
          throw Error('Neckline '+faces+' '+clothing);
        if(clothing==='Field'&&(leftArm===sample(45,1000)||rightArm===sample(979,1000)))
          throw Error('Field skin tone '+faces);
      }
    }
    await choose();
    // Hair can only appear below the inner rim. Compare with an uncovered scalp
    // using the same headwear, including the space outside the painted sides.
    for(const faces of Object.keys(fits)){
      for(const headwear of ['Cap','Spruce','Artist']){
        const portrait={faces,headwear};
        await choose({...portrait,'hair-front':'None','hair-back':'None'});
        const crown=()=>ctx.getImageData(0,0,1024,heads[faces][2]-2).data;
        const before=crown();
        await choose({...portrait,'hair-front':'Breeze','hair-back':'Waves'});
        const after=crown();
        for(let i=0;i<before.length;i+=4){
          const x=(i/4)%1024;
          if(Math.abs(x-heads[faces][0])<heads[faces][1]+12)continue;
          if(before[i]!==after[i])throw Error('Exposed hair '+faces+' '+headwear+' '+x+' '+Math.floor(i/4096));
        }
      }
    }
    for(const headwear of ['Cap','Spruce','Artist','Bow']){
      await choose({headwear,Hat:'#bf3332'});
      const before=canvas.toDataURL();
      await choose({headwear,Hat:'#176892'});
      if(before===canvas.toDataURL())throw Error('Headwear color '+headwear);
    }
    await choose();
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
