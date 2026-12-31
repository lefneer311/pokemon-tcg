let guide=/*guide*/;
const panel=document.querySelector('#cal'), marks=document.querySelector('#marks'),warnings=new Set();
const distance=(p,a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]);
const angle=(p,a,b)=>Math.atan2(p[b][1]-p[a][1],p[b][0]-p[a][0]);
const fresh=()=>({profile:guide.profile,points:structuredClone(guide.points),adjust:{}});
let data=fresh();
const partID=k=>k+' / '+(guide.scene?(variants[k]?.value||'Original'):picks[k]?.value||'Laboratory');
function position(key,draw,nativeLab=false){
 const [a,b,c]=guide.bindings[key],p=data.points,o=guide.points;
 const adj=data.adjust[partID(key)]||[100,0,0,0,false];
 if(adj[4])return;
 const separate=key==='eyes'||key==='earrings'||((guide.scene||useKit())&&key==='brows');
 const ratio=distance(p,a,b)/distance(o,a,b);
 const rotation=angle(p,a,b)-angle(o,a,b);
 const degrees=Math.atan2(Math.sin(rotation),Math.cos(rotation))*180/Math.PI;
 const limit=guide.limits;
 const scale=adj[0]/100*(key==='earrings'||guide.scene&&key==='eyes'?1:ratio);
 const turn=adj[1]+(key==='earrings'?0:degrees);
 if(scale<limit.scale[0]||scale>limit.scale[1]||Math.abs(turn)>limit.degrees||
   [a,b,c].filter(Boolean).some(t=>Math.hypot(p[t][0]-o[t][0]+adj[2],p[t][1]-o[t][1]+adj[3])>limit.offset))warnings.add(key);
 for(let side=0;side<(separate?2:1);side++){
   const anchor=side?b:c||a;
   const corners=side?['Inner R','Outer R']:['Outer L','Inner L'];
   const localScale=key==='eyes'?scale*distance(p,...corners)/distance(o,...corners):scale;
   if(localScale<limit.scale[0]||localScale>limit.scale[1])warnings.add(key);
   const [x,y]=o[anchor];
   ctx.save();
   ctx.translate(p[anchor][0]+adj[2],p[anchor][1]+adj[3]);
   ctx.rotate(turn*Math.PI/180);ctx.scale(localScale,localScale);ctx.translate(-x,-y);
   if(separate&&!guide.scene&&(nativeLab||!useKit())){
     const mid=key==='earrings'?520:543;
     ctx.beginPath();ctx.rect(side?mid:0,0,side?1024-mid:mid,1024);ctx.clip();
   }
   draw(side);
   ctx.restore();
 }
}
const field=(id,label,type='number',attrs='')=>'<label>'+label+'<input id="'+id+'" type="'+type+'" '+attrs+'></label>';
const menu=(id,label,list)=>'<label>'+label+'<select id="'+id+'">'+list.map(k=>'<option>'+k+'</option>').join('')+'</select></label>';
const ui=id=>panel.querySelector('#'+id);
panel.querySelector('#tools').innerHTML=`
<p>Drag a dot or edit its coordinates. L and R follow the unmirrored canvas.</p>
${menu('point','Face landmark',Object.keys(data.points))}
<article>${field('px','X')+field('py','Y')}</article>
<output id="spacing"></output>
<article>${menu('part','Active layer',Object.keys(guide.bindings))+field('hide','Hide layer ','checkbox')}
${field('zoom','Scale %')+field('turn','Rotation °')+field('dx','Offset X')+field('dy','Offset Y')}</article>
${field('opacity','Master overlay','range','min="0" max="100" value="0"')}
<output id="status"></output>
<article><button id="clear">Reset fitting</button><button id="export">Export JSON</button>
<button id="storeFit">Save locally</button><button id="restoreFit">Load saved</button>
<button id="importFit">Import JSON</button><button id="proof">Compare PNG</button></article>
<input type="file" accept=".json" id="fileFit" hidden><output id="notice" role="status"></output>`;
const point=()=>ui('point').value,part=()=>ui('part').value;
const fields=['zoom','turn','dx','dy','hide'];
function sync(){
 [ui('px').value,ui('py').value]=data.points[point()];
 const adj=data.adjust[partID(part())]||[100,0,0,0,false];
 fields.forEach((id,i)=>ui(id)[i===4?'checked':'value']=adj[i]);
}
const bounds=[[50,150],[-45,45],[-120,120],[-120,120]];
function number(id,min,max){return Math.min(max,Math.max(min,Number(ui(id).value)))}
for(const id of ['px','py'])ui(id).onchange=()=>{
 data.points[point()]=['px','py'].map(k=>number(k,0,1023));sync();render();
};
for(const id of fields)ui(id).onchange=()=>{
 data.adjust[partID(part())]=[...bounds.map(([l,h],i)=>number(fields[i],l,h)),ui('hide').checked];
 sync();render();
};
ui('point').onchange=ui('part').onchange=()=>{sync();overlay()};
ui('opacity').oninput=overlay;
paper.addEventListener("input",sync);
panel.ontoggle=()=>{sync();overlay()};
painting.addEventListener('load',overlay);
function overlay(){
 marks.hidden=!panel.open||panel.hidden;
 if(marks.hidden)return;
 const g=marks.getContext('2d'),p=data.points;
 g.clearRect(0,0,1024,1024);g.save();
 if(mirror.checked){g.translate(1024,0);g.scale(-1,1)}
 if(painting.naturalWidth){g.globalAlpha=ui('opacity').value/100;g.drawImage(painting,0,0,1024,1024);g.globalAlpha=1}
 g.strokeStyle='#fffc';g.lineWidth=2;g.setLineDash([9,6]);
 for(const line of [['Temple L','Crown','Temple R','Lobe R','Jaw R','Chin','Jaw L','Lobe L','Temple L'],['Pupil L','Pupil R'],['Hairline','Bridge','Nose tip','Mouth','Chin'],['Shoulder L','Neck L','Neck R','Shoulder R']]){
  g.beginPath();line.forEach(k=>g.lineTo(...p[k]));g.stroke();
 }
 g.setLineDash([]);g.strokeStyle='#152737';g.lineWidth=3;
 for(const [key,pos] of Object.entries(p)){
  g.beginPath();g.arc(...pos,key===point()?12:7,0,Math.PI*2);
  g.fillStyle=key===point()?'#ffbb38':guide.bindings[part()].includes(key)?'#65ffdb':'white';g.fill();g.stroke();
 }
 g.restore();
 ui('spacing').textContent='Pupils '+distance(p,'Pupil L','Pupil R').toFixed(1)+' px · Lobes '+distance(p,'Lobe L','Lobe R').toFixed(1)+' px';
 if(!guide.scene&&(p.Bridge[1]>Math.max(p['Pupil L'][1],p['Pupil R'][1])+12||Math.abs(p.Bridge[0]-(p['Pupil L'][0]+p['Pupil R'][0])/2)>15))warnings.add('bridge');
 ui('status').style.color=warnings.size?'#a32319':'#285247';
 ui('status').textContent=partID(part())+' · '+(warnings.size?'Check fit — '+[...warnings].join(', '):'Within transform limits');
}
let dragging=false;
function cursor(e){
 const r=marks.getBoundingClientRect(),clamp=v=>Math.max(0,Math.min(1023,Math.round(v*1024)));
 return [clamp(mirror.checked?(r.right-e.clientX)/r.width:(e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)];
}
marks.onpointerdown=e=>{
 const [x,y]=cursor(e);
 let best=26;
 for(const [k,[u,v]] of Object.entries(data.points)){
   const d=Math.hypot(u-x,v-y);
   if(d<best){best=d;ui('point').value=k;dragging=true}
 }
 if(dragging){marks.setPointerCapture(e.pointerId);sync();overlay()}
};
marks.onpointermove=e=>{if(dragging){data.points[point()]=cursor(e);sync();render()}};
marks.onlostpointercapture=marks.onpointercancel=marks.onpointerup=()=>dragging=false;
function downloadFile(url,name){const link=document.createElement('a');link.download=name;link.href=url;link.click()}
const storage=()=>'studio-fit-'+guide.profile;
function notice(msg){ui('notice').textContent=msg}
function loadFit(text){
 try{
  const input=JSON.parse(text);
  if(input.profile!==guide.profile)throw Error();
  const valid=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  const next=fresh();
  for(const k in next.points){
    const a=input.points[k];
    if(!Array.isArray(a)||a.length!==2||!a.every(n=>valid(n,0,1023)))throw Error();
    next.points[k]=a;
  }
  for(const [k,a] of Object.entries(input.adjust)){
    const [layerName,option]=k.split(' / ');
    if(!Object.hasOwn(guide.bindings,layerName)||!(guide.scene?guide.choices[layerName]||['Original']:options11[layerName]?.slice(1)||['Laboratory']).includes(option)||
      !Array.isArray(a)||a.length!==5||typeof a[4]!=='boolean'||!bounds.every(([l,h],i)=>valid(a[i],l,h)))throw Error();
    next.adjust[k]=a;
  }
  data=next;sync();render();notice('Fitting loaded');
 }catch{notice('Missing or incompatible calibration file')}
}
ui('clear').onclick=()=>{data=fresh();sync();render();notice('Fitting reset')};
ui('storeFit').onclick=()=>{try{localStorage.setItem(storage(),JSON.stringify(data));notice('Saved on this device')}catch{notice('Use Export JSON to save this fitting')}};
ui('restoreFit').onclick=()=>{try{loadFit(localStorage.getItem(storage()))}catch{notice('Storage unavailable')}};
ui('export').onclick=()=>downloadFile('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data,null,2)),(guide.scene||'laboratory')+'.json');
ui('importFit').onclick=()=>ui('fileFit').click();
ui('fileFit').onchange=async e=>{const file=e.target.files[0];if(file)loadFit(await file.text());e.target.value=''};
ui('proof').onclick=async()=>{
 await render();await painting.decode();
 const board=canvas.cloneNode();board.width=2048;
 const g=board.getContext('2d');
 g.drawImage(canvas,1024,0);g.drawImage(await images['backgrounds'+controls.backgrounds.value],0,0);
 if(mirror.checked){g.translate(1024,0);g.scale(-1,1)}
 g.drawImage(painting,0,0,1024,1024);
 downloadFile(board.toDataURL(),'master-and-current.png');
};
