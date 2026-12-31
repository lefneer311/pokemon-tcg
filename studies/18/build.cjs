const fs=require('fs'),root='trainers/woodland/',assets={};
const add=(k,file)=>assets[k]='data:image/'+file.split('.').pop()+';base64,'+fs.readFileSync(file).toString('base64');
for(const f of JSON.parse(fs.readFileSync(root+'stack.json')))assets[f.split('/')[1].slice(0,-4)]='data:image/webp;base64,'+require('child_process').execFileSync('convert',[root+f,'-define','webp:lossless=true','webp:-'],{maxBuffer:6e6}).toString('base64');
for(const f of fs.readdirSync(root+'masks').filter(f=>f.endsWith('.png')))add('m'+f.slice(0,-4),root+'masks/'+f);
add("original",root+"master/portrait.webp");
add('clean',root+'foundation/uncovered.png');
for(const n of ['woodland','study','coast'])add(n,'avatars/backgrounds/'+n+'.webp');
for(const n of ['Curls','Spruce','Grin','Calm','Quiet smile','Brass','Bow','FocusL','FocusR','Coast','Feather','GentleL','GentleR','SoftL','SoftR','ArchedL','ArchedR','Crop'])add(n,n==='Bow'?'avatars/poses/forward/headwear/bow.webp':'avatars/kit/'+n+'.webp');
fs.writeFileSync('previews/woodland-18.html',fs.readFileSync('studies/18/editor.html','utf8').replace('/*ASSETS*/',()=>JSON.stringify(assets)));
