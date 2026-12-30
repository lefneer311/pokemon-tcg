// Preserve the same sixteen combinations for direct comparisons across revisions.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try {
  const page=await browser.newPage({offline:true});
  await page.setContent(readFileSync('previews/studio.html','utf8'));
  const png=await page.evaluate(async()=>{
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=2048;
    const g=sheet.getContext('2d');
    let detail;
    for(const [row,faces] of ['Angular','Broad','Heart','Round'].entries()){
      for(const [col,headwear] of ['Artist','Cap','Spruce','Bow'].entries()){
        await choose({faces,headwear,Skin:'#eaa070',
          clothing:['Trail','Varsity','Summit','Field'][col],
          Hat:['#ae392a','#efad3a','#236672','#604090'][(col+row)%4],
          'hair-front':Object.keys(library['hair-front'])[(row*5+col)%8]});
        if(faces==="Broad"&&col===2){
          const crop=document.createElement("canvas");
          crop.width=600; crop.height=320;
          crop.getContext("2d").drawImage(canvas,212,554,600,320,0,0,600,320);
          detail=crop.toDataURL().split(",")[1];
        }
        g.drawImage(canvas,col*512,row*512,512,512);
      }
    }
    return {sheet:sheet.toDataURL().split(',')[1],detail};
  });
  writeFileSync('previews/forward.png',Buffer.from(png.sheet,'base64'));
  writeFileSync('previews/broad-summit.png',Buffer.from(png.detail,'base64'));
} finally {await browser.close()}
