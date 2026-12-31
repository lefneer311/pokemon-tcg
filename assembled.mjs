import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
try{
 const page=await browser.newPage({offline:true});
 page.on('pageerror',e=>console.log(e.message));
 await page.setContent(readFileSync('previews/studio.html','utf8'));
 const files=await page.evaluate(async()=>{
  const result={};
  const read=()=>output.getImageData(0,0,1024,1024).data;
  await choose({...laboratory,view:'study'});
  const target=read();
  const sheet=canvas.cloneNode(),g=sheet.getContext('2d');
  sheet.width=sheet.height=1536;
  const plain={glasses:'None',earrings:'None',piercings:'None'};
  const samples=[{},plain,{...plain,hair:'None'},
   {hair:'Part',length:'Waves',brows:'Soft',glasses:'Wire',eyes:'Gentle',mouth:'Laugh',nose:'Button',earrings:'Star',headwear:'Bow',jacket:'Varsity'},
   {hair:'Breeze',eyes:'Focus',nose:'Sculpted',mouth:'Grin',brows:'Bold',earrings:'Gold',glasses:'None',Skin:'#a56849',Hair:'#762c21',Primary:'#183248',Secondary:'#e2bb42',Iris:'#277d80'},
   {hair:'Curls',length:'Bob',eyes:'Poised',nose:'Button',mouth:'Calm',brows:'Arched',earrings:'Turquoise',jacket:'Varsity'},
   {Skin:'#794532',Hair:'#334a68',Iris:'#396e81',Frames:'#23324b',Primary:'#1c6467',Secondary:'#e6c477'},
   {mirrored:true,brows:'Bold',glasses:'Wire',mouth:'Smirk',jacket:'Varsity',Hair:'#b26d35',Skin:'#fac8a3',headwear:'Bow'},
   {mirrored:true,backgrounds:'Harbor'}];
  for(const [i,opts] of samples.entries()){
    await preset11(opts);
    if(!i){
      const pixels=read();let count=0,max=0;
      for(let j=0;j<target.length;j+=4){
        const delta=Math.max(...[0,1,2,3].map(k=>Math.abs(target[j+k]-pixels[j+k])));
        if(delta){count++;max=Math.max(max,delta)}
      }
      result.comparison={count,max};
    }
    if(i<3)result[['assembled','plain','bare'][i]]=canvas.toDataURL();
    g.drawImage(canvas,i%3*512,Math.floor(i/3)*512,512,512);
  }
  result.sheet=sheet.toDataURL();
  return result;
 });
 console.log(files.comparison);
 for(const k of ['assembled','plain','bare'])if(!readFileSync('references/approved-11/'+k+'.png').equals(Buffer.from(files[k].split(',')[1],'base64')))throw Error('Changed approved portrait '+k);
 if(files.comparison.count)throw Error("Master pixel regression");
 if(!readFileSync("studies/lab-10/portrait.png").equals(Buffer.from(files.assembled.split(",")[1],"base64")))throw Error("Saved master mismatch");
 for(const [file,url] of Object.entries(files))if(file==='sheet')writeFileSync('studies/15/lab-'+file+'.png',Buffer.from(url.split(',')[1],'base64'));
}finally{await browser.close()}
