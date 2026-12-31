const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const p=await b.newPage({offline:true});
 await p.setContent(fs.readFileSync('previews/woodland-22.html','utf8'));
 const shots=await p.evaluate(async refs=>{
 await ready;
 const snap=()=>$('art').toDataURL();
 const a=snap();$('compare').click();const ref=snap();if(ref!==a)throw Error('default mismatch');$('compare').click();
 const variants={assembly:{},clear:{...bald,Eyes:'None',Brows:'None',Mouth:'None',Nose:'None'},bald,stress:{skin:'#ff7900',hair:'#47229a',accessory:'#00ffff'},reverse:{skin:'#756ac5',hair:'#fc6910',accessory:'#295ef3'},autumn:looks.Autumn,hair:{Hair:'Tousled',Back:'Waves'},hat:{Hair:'Breeze',Back:'Short',Hat:'Cap'},glasses:{Eyes:'Poised',Frames:'Wire',Accents:'Piercings',Earrings:'Star'},outfit:{Outfit:'Ranger'},short:{Back:'None'},crop:{Hair:'Crop',Back:'None'}};
 const sheet=surface().canvas;sheet.width=1200;sheet.height=1600;const ctx=sheet.getContext('2d');
 const result={ref};let i=0;
 for(const [k,v] of Object.entries(variants)){
   preset(v);ctx.drawImage($('art'),i%3*400,Math.floor(i/3)*400,400,400);i++;result[k]=snap()
 }
 sheet.height=1200;
 [ {},bald,variants.clear,{Eyes:'None'},{Brows:'None'},{Nose:'None'},{Mouth:'None'},{Hair:'None'},{Back:'None'} ].forEach((v,j)=>{
   preset(v);ctx.drawImage($('art'),j%3*400,Math.floor(j/3)*400,400,400)
 });
 result.removals=sheet.toDataURL();
 preset();$('mirror').checked=true;render();result.mirror=snap();$('mirror').checked=false;render();if(snap()!==a)throw Error('reset');
 for(const k of keys){adj[k][2]=true;render();if(snap()===a)throw Error(k);adj[k][2]=false}
 preset();
 const circle=surface().canvas;circle.width=circle.height=96;
 const c=circle.getContext('2d');c.beginPath();c.arc(48,48,48,0,2*Math.PI);c.clip();c.drawImage($('art'),0,0,96,96);
 result.thumbnail=circle.toDataURL();
 for(const [k,choices] of Object.entries(options))for(const name of choices){preset({[k]:name})}
 for(const k in palette){
   const settings={Hat:'Artist',Frames:'Wire'};
   preset(settings);const before=snap();
   preset({...settings,[k]:'#01ee45'});if(snap()===before)throw Error(k)
 }
 preset();if(snap()!==a)throw Error('restore failed');
 const pictures=await Promise.all(refs.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
 const card=surface(),canvas=card.canvas;
 function backing(title,subtitle){
   card.fillStyle='#202e2c';card.fillRect(0,0,1024,1024);
   card.fillStyle='#eace91';card.font='bold 22px sans-serif';card.fillText('T R A I N E R   S T U D I O      /      2 2',48,80);
   card.font='61px Georgia';card.fillStyle='#fff0d4';card.fillText(title,48,171);
   card.font='24px sans-serif';card.fillText(subtitle,48,225)
 }
 backing('Woodland','Original design and workshop assembly');
 card.drawImage(pictures[0],836,0,418,418,0,283,512,512);
 card.drawImage($('art'),512,283,512,512);
 card.fillText('Reference 03',47,862);card.fillText('Layered portrait',562,862);
 result.npc=canvas.toDataURL();
 backing('Woodland vs. Laboratory','Portrait scale and lighting study');
 card.drawImage($('art'),0,283,512,512);card.drawImage(pictures[1],512,283,512,512);
 card.fillStyle='#eace91';card.beginPath();card.arc(512,539,44,0,Math.PI*2);card.fill();
 card.fillStyle='#202e2c';card.font='bold italic 36px Georgia';card.fillText('VS',487,552);
 card.drawImage($('art'),48,848,96,96);card.drawImage(pictures[1],561,848,96,96);
 result.versus=canvas.toDataURL();
 return result
 },['references/nine-portraits.png','references/approved-11/assembled.png'].map(path=>'data:image/png;base64,'+fs.readFileSync(path).toString('base64')));
 for(const [k,url] of Object.entries(shots)){
   if(['assembly','clear','stress','reverse','mirror','hat','glasses','hair','outfit','thumbnail','npc','versus','removals'].includes(k))
     fs.writeFileSync('trainers/woodland/validation/'+k+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
 }finally{await b.close()}
})();
