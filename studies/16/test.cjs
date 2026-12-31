const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{
const p=await b.newPage();await p.setContent(fs.readFileSync('previews/woodland.html','utf8'));
const results=await p.evaluate(async()=>{await ready;
const shot=()=>$('portrait').toDataURL(),a=shot();$('master').click();if(a!==shot())throw Error('Mismatch');
for(const f of features){$('assembled').click();f.visible=false;render();if(a===shot())throw Error(f.label)}
$('bare').click();const bare=shot();$('assembled').click();$('Skin').value='#ff7900';$('Hair').value='#47229a';$('Tie').value='#00ffff';render();return [a,bare,shot()]});
results.forEach((s,i)=>fs.writeFileSync('studies/16/'+['assembled','clear','stress'][i]+'.png',Buffer.from(s.split(',')[1],'base64')))
}finally{await b.close()}
})();
