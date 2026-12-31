// Appended only to the offline development copy of the workshop.
const reference=document.createElement('iframe');
reference.hidden=true;
reference.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(previous),x=>x.charCodeAt(0)));
document.body.append(reference);
const panel=document.createElement('div');
panel.innerHTML=`<small>INSPECTION · WOODLAND</small>
<select id="mode"></select><select id="source"></select>
<input type="range" id="blend" value="50" aria-label="Master opacity">
<button id="cycle">Cycle</button><button id="stress">Contrast</button><button id="capture">Capture defect</button>
<output id="note"></output>`;
document.querySelector('section').prepend(panel);
const display=surface(),view=display.canvas;
view.style.background='repeating-conic-gradient(#ddd 0 25%,white 0 50%) 0/24px 24px';
$('art').before(view);$('art').style.display='none';
const modes=['Composite','Anatomy','Isolate','Mask','Transparency','Difference','Onion skin','Collision','Revision 19 | Current'];
for(const m of modes)$('mode').add(new Option(m,m));
const config=()=>Object.fromEntries([...Object.keys(options),...Object.keys(palette)].map(k=>[k,$(k).value]));
function sources(){
 $('source').replaceChildren();
 const mask=$('mode').value==='Mask';
 for(const k of Object.keys(images).filter(k=>mask?k.startsWith('m')&&Object.hasOwn(masks,k.slice(1)):!Object.hasOwn(masks,k.slice(1))))
   $('source').add(new Option(k,k));
}
function inspect(){
 const mode=$('mode').value,src=$('source').value;
 const c=display;
 c.clearRect(0,0,1024,1024);
 $('note').textContent='';
 view.height=1024;view.width=mode===modes[8]?2048:1024;
 if(mode===modes[8]){
   const old=reference.contentWindow;
   if(!old.syncFit){$('note').textContent='Loading previous revision';return}
   c.drawImage(old.syncFit(config(),adj,$('mirror').checked),0,0);
   c.drawImage(out.canvas,1024,0);return
 }
 if(!['Transparency','Isolate','Difference'].includes(mode))c.drawImage(out.canvas,0,0);
 c.save();
 if($('mirror').checked){c.translate(1024,0);c.scale(-1,1)}
 if(mode==='Anatomy'){
   c.fillStyle='#00ffff';
   for(const [name,[x,y]] of Object.entries(anchors)){
     c.fillRect(x-3,y-3,6,6);c.save();c.translate(x+5,y);
     if($('mirror').checked)c.scale(-1,1);
     c.font='13px sans-serif';c.strokeText(name,0,0);c.fillText(name,0,0);c.restore()
   }
 }
 if(mode==='Mask'||mode==='Isolate'){
   if(mode==='Mask'){c.fillStyle='#000b';c.fillRect(0,0,1024,1024)}
   c.drawImage(images[src],0,0)
 }
 if(mode==='Transparency')c.drawImage(g.canvas,0,0);
 if(mode==='Onion skin'){c.globalAlpha=$('blend').value/100;c.drawImage(images.original,0,0)}
 if(mode==='Difference'){
   const a=g.getImageData(0,0,1024,1024),b=surface();
   b.drawImage(images.original,0,0);
   const d=b.getImageData(0,0,1024,1024).data;
   let n=0;
   for(let i=0;i<d.length;i+=4){
     const diff=[0,1,2,3].some(j=>a.data[i+j]!==d[i+j]);
     a.data.set([diff?255:24,30,40,255],i);if(diff)n++
   }
   b.putImageData(a,0,0);c.drawImage(b.canvas,0,0);$('note').textContent=n+' different pixels'
 }
 if(mode==='Collision'){
   const before=g.getImageData(0,0,1024,1024).data;
   const eyes=$('Eyes').value;$('Eyes').value='None';render();
   const after=g.getImageData(0,0,1024,1024).data;
   $('Eyes').value=eyes;render();
   let hits=0;
   for(const [x,y,w,h] of regions.brows){
     c.strokeStyle='cyan';c.strokeRect(x,y,w,h);
     for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
       const k=(j*1024+i)*4;
       if([0,1,2,3].some(v=>before[k+v]!==after[k+v])){hits++;c.fillStyle='red';c.fillRect(i,j,1,1)}
     }
   }
   $('note').textContent=hits+' changed pixels in brow samples'
 }
 c.restore()
}
sources();
panel.oninput=e=>{e.stopPropagation();if(e.target.id==='mode')sources();inspect()};
document.addEventListener('input',()=>requestAnimationFrame(inspect));
document.addEventListener('click',()=>requestAnimationFrame(inspect));
let timer;
$('cycle').onclick=()=>{
 if(timer){clearInterval(timer);timer=null;$('cycle').textContent='Cycle';return}
 const variants=Object.entries(options).flatMap(([k,vs])=>vs.map(v=>({[k]:v})));
 let i=0;$('cycle').textContent='Stop';
 timer=setInterval(()=>{preset(variants[i++%variants.length]);inspect()},1000)
};
$('stress').onclick=()=>{preset({...config(),skin:'#362047',hair:'#00ffa0',iris:'#ff00cc',accessory:'#ffff00',primary:'#ff3030',secondary:'#008fff'});inspect()};
$('capture').onclick=()=>{
 inspect();const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify({revision:20,settings:config(),adj,mirror:$('mirror').checked,compare,mode:$('mode').value,source:$('source').value,opacity:$('blend').value,png:view.toDataURL()})],{type:'application/json'}));
 link.download='woodland-defect.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
};
reference.onload=()=>reference.contentWindow.loaded.then(inspect);
ready.then(inspect);
