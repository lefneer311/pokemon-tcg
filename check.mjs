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
    if(view.value!=='painted')throw Error('Missing painted editor');
    await render();
    const original=canvas.toDataURL();
    await choose({...laboratory,view:"study"});
    if(canvas.toDataURL()!==original)throw Error("Reassembled pixels differ from the master");
    for(const [k,el] of Object.entries(picks)){
      for(const item of [...el.options].slice(1)){
        await preset11({[k]:item.value});
        if(canvas.toDataURL()===original)throw Error('Unchanged painted part '+k+' '+item.value);
      }
    }
    await preset11({mirrored:true});
    if(canvas.toDataURL()===original)throw Error('Painted mirror');
    await preset11();
    if(canvas.toDataURL()!==original)throw Error('Painted reset');
    const sampleStudy=(x,y)=>output.getImageData(x,y,1,1).data.join();
    const corner=sampleStudy(10,10),curl=sampleStudy(293,300);
    await choose({...laboratory,view:'study',mirrored:true});
    if(corner!==sampleStudy(10,10)||curl!==sampleStudy(730,300))throw Error("Study mirror");
    await choose({...laboratory,view:'study'});
    if(canvas.toDataURL()!==original)throw Error('Study reset');
    await choose({...laboratory,view:'study',backgrounds:'Coast'});
    if(corner===sampleStudy(10,10)||curl!==sampleStudy(293,300))throw Error('Scene separation');
    await choose();
    for(const [key,options] of Object.entries(library)){
      for(const name in options){
        const img=new Image();
        img.src=options[name];
        await img.decode();
        if(img.width!==1024||img.height!==1024)throw Error(name);
      }
    }
    await choose(laboratory);
    const read=(x,y,w,h)=>ctx.getImageData(x,y,w,h).data.join();
    const rims=[405,610].map(x=>read(x,410,14,22));
    await choose({...laboratory,glasses:"None"});
    if([405,610].some((x,i)=>read(x,410,14,22)===rims[i]))throw Error("Missing upper wire rim");
    for(const faces of Object.keys(fits)){
      await choose({...laboratory,faces});
      const edges=[0,1016].map(x=>read(x,980,8,16));
      if(ctx.getImageData(512,845,1,1).data[0]<135)throw Error("Gap below collar "+faces);
      await choose({...laboratory,faces,backgrounds:"Pass"});
      if([0,1016].some((x,i)=>read(x,980,8,16)!==edges[i]))throw Error("Short shoulder "+faces);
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
          const jaw=ctx.getImageData(427,713,10,10).data;
          layer.clearRect(0,0,1024,1024);
          layer.drawImage(await images["faces"+faces],0,0);
          const source=layer.getImageData(427,713,10,10).data;
          if(jaw.some((v,i)=>Math.abs(v-source[i])>5))throw Error("Field covers jaw "+faces);
          await choose({faces,clothing});
        }
        if(clothing==='Summit'&&['Broad','Round'].includes(faces)){
          const [x,y]=faces==='Broad'?[648,686]:[602,718];
          const corner=ctx.getImageData(x-3,y-3,6,6).data;
          await choose({faces,clothing:'Varsity'});
          const reference=ctx.getImageData(x-3,y-3,6,6).data;
          if(corner.some((v,i)=>Math.abs(v-reference[i])>5))throw Error('Summit jaw corner '+faces);
          await choose({faces,clothing});
        }
        if(faces==='Broad'&&clothing==='Summit'){
          // Sample both painted seams independently from jaw to eyelets.
          const read=()=>ctx.getImageData(0,730,1024,31).data;
          const base=read();
          await choose({faces,clothing,Skin:'#704136'});
          const skin=read();
          await choose({faces,clothing,Secondary:'#00c4ac'});
          const lining=read();
          for(const [row,left,right] of [[730,362,639],[740,372,630],[750,383,622],[760,393,614]]){
            for(const [side,x,out] of [['left',left,-1],['right',right,1]]){
              const at=offset=>4*((row-730)*1024+x+offset*out);
              for(const d of [4,5,6]){
                if(base[at(-d)]===skin[at(-d)]||base[at(d)]!==skin[at(d)])
                  throw Error('Broad neck boundary '+side+' at '+row);
              }
              if(base[at(9)]===lining[at(9)]||base[at(-9)]!==lining[at(-9)])
                throw Error('Summit lining boundary '+side+' at '+row);
            }
          }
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
        const crown=()=>ctx.getImageData(0,0,1024,heads[faces][2]+hats[headwear].drop-2).data;
        // Measure rendered clearance against the source scalp, independent of hatTransform.
        const measure=canvas.cloneNode(),m=measure.getContext('2d');
        const top=()=>{
          const data=m.getImageData(0,0,1024,200).data;
          for(let i=3;i<data.length;i+=4)if(data[i]>127)return Math.floor(i/4096);
          throw Error('Missing crown');
        };
        m.drawImage(await images['faces'+faces],0,0);
        const scalp=top();
        m.clearRect(0,0,1024,1024);
        m.setTransform(ctx.getTransform());
        ctx.save();
        hatTransform(headwear);
        m.setTransform(ctx.getTransform());
        ctx.restore();
        m.drawImage(temp,0,0);
        const clearance=scalp-top();
        if(clearance<16||clearance>40)throw Error('Hat height '+faces+headwear+clearance);
        if(headwear==='Cap'){
          const cap=m.getImageData(0,0,1024,450).data;
          for(let i=3;i<cap.length;i+=4){
            if(cap[i]>127&&Math.abs((i>>2)%1024-heads[faces][0])>heads[faces][1]+13)
              throw Error('Cap flare '+faces);
          }
        }
        const before=crown();
        await choose({...portrait,'hair-front':'Breeze','hair-back':'Waves'});
        const after=crown();
        for(let i=0;i<before.length;i+=4){
          const x=(i/4)%1024;
          if(Math.abs(x-heads[faces][0])<heads[faces][1]+12)continue;
          if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2])throw Error('Exposed hair '+faces+' '+headwear+' '+x+' '+Math.floor(i/4096));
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
    await choose(laboratory);
    const pixel=(x,y)=>ctx.getImageData(x,y,1,1).data.join();
    const scene=pixel(14,60),hair=pixel(245,330),temple=pixel(778,330);
    await choose({...laboratory,mirrored:true});
    if(hair===temple||pixel(14,60)!==scene||pixel(778,330)!==hair||pixel(245,330)!==temple)
      throw Error("Mirror must reverse the figure alone");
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
