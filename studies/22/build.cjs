const fs=require('fs'),root='trainers/woodland/',assets={};
const add=(k,file)=>assets[k]='data:image/'+file.split('.').pop()+';base64,'+fs.readFileSync(file).toString('base64');
for(const f of fs.readdirSync(root+'masks').filter(f=>f!=='frames.png'&&f.endsWith('.png')))add('m'+f.slice(0,-4),root+'masks/'+f);
Object.assign(assets,require("../19/register.cjs")(root,JSON.parse(fs.readFileSync(root+"stack.json"))));
add("original",root+"master/portrait.webp");
add('clean',root+'foundation/uncovered.png');
for(const n of ['woodland','study','coast'])add(n,'avatars/backgrounds/'+n+'.webp');
for(const n of ['BoldR','Curls','Spruce','Grin','Calm','Quiet smile','Brass','Bow','FocusL','FocusR','Coast','Feather','GentleL','GentleR','SoftL','SoftR','ArchedL','ArchedR','Crop'])add(n,n==='Bow'?'avatars/poses/forward/headwear/bow.webp':'avatars/kit/'+n+'.webp');
for(const n of 'Undercut Breeze Fringe Tousled Wisp Short Waves Ponytail AttentiveL AttentiveR PoisedL PoisedR LiftedL LiftedR BoldL Smirk Artist Cap Academy Ranger Harbor Meadow Pass Bluff'.split(' '))add(n,'avatars/kit/'+n+'.webp');
add('Button','avatars/kit/noseButton.webp');
for(const [name,path] of Object.entries({
 Bob:'hair-back/bob',Wire:'glasses/wire',
 'Plum coat':'laboratory/coat',chest:'laboratory/skin',knit:'laboratory/knitNeck',Varsity:'clothing/varsity',
 Gold:'earrings/gold',Hoops:'laboratory/hoops',Turquoise:'earrings/turquoise',Star:'earrings/star'
}))add(name,'avatars/poses/forward/'+path+'.webp');
assets.points=require('../../trainers/woodland/landmarks.json').points;
fs.writeFileSync(process.argv[2]||'previews/woodland-22.html',fs.readFileSync('studies/22/editor.html','utf8').replace('/*FITTING*/',()=>fs.readFileSync('studies/22/fitting.js','utf8')).replace('/*ASSETS*/',()=>JSON.stringify(assets)));
