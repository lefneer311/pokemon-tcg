// Woodland coordinates are in the unmirrored 1024 px master frame.
const rearFits={
 Short:[335,103,455,463], Bob:[142,20,765,787],
 Waves:[137,21,716,662], Ponytail:[504,98,494,429]
};
// Lower the roots under the hat, keeping the full painted outer contour.
const tucked={
 Waves:[167,184,663,595],Ponytail:[490,218,477,402],
 Short:[341,170,445,430],Bob:[151,105,750,733]
};
function rearLock(name,isolate,hat){
 const [x,y,w,h]=(headwear[hat]?tucked:rearFits)[name];
 g.save();
 g.globalCompositeOperation='destination-over';
 if(name==='Ponytail'){
   g.translate(x+w,y);g.scale(-1,1);
   // Only the tied mass belongs behind the skull.
   g.clip(new Path2D('M0 0H340V460H0Z'));
   g.drawImage(sprite(name,'hair',87),0,0,w,h)
 }else g.drawImage(sprite(name,'hair',87),x,y,w,h);
 g.restore();
 if(isolate)hideBehindHead()
}
const headwear={
 Cap:[200,27,542,225,'M295 184Q492 153 710 191Q714 317 841 452V1024H124V460Q280 343 295 184Z'],
 Artist:[232,48,540,251,'M300 194Q501 145 711 233Q738 389 879 449V1024H130V450Q284 355 300 194Z'],
 Spruce:[274,50,462,244,'M309 237Q430 171 714 207L749 372L783 439L812 600V1024H0V570L294 320Z']
};
function tuckedRoots(hair,hat){
 if(!headwear[hat]||hair==='None')return;
 // Back the far temple with a lock under the band. The root stays
 // behind the face, hidden by the brim and foreground curls.
 g.save();g.globalCompositeOperation='destination-over';
 g.clip(new Path2D('M316 187Q286 219 304 336L362 377L437 185Z'));
 g.drawImage(sprite('Short','hair',87),258,140,246,251);g.restore()
}
function capClip(hat){
 if(headwear[hat])g.clip(new Path2D(headwear[hat][4]))
}
function hatArt(hat,hair){
 const full=['Curls','Tousled','Wisp','Undercut','Breeze'].includes(hair);
 if(hat==='Bow'&&full){
   g.save();g.translate(758,90);g.rotate(.25);
   g.drawImage(sprite(hat,'hatColor',89),-513,-286,705,705);
   g.restore();return
 }
 if(hat==='Bow')g.drawImage(sprite(hat,'hatColor',89),263,-224,762,762);
 else if(headwear[hat]){
   g.save();
   // The crown ends at its seam. Only the projecting bill shows an underside.
   if(hat==='Cap')g.clip(new Path2D('M190 20H750V229Q725 206 631 189L566 222L190 269Z'));
   g.drawImage(sprite(hat,'hatColor',hat==='Cap'?163:82),...headwear[hat].slice(0,4));g.restore()
 }
}
function jewelry(v){
 const sizes={Gold:[313,552,27,27],Star:[301,554,47,70],Hoops:[700,470,36,63],Turquoise:[310,553,36,81]};
 if(sizes[v.Earrings]){
   const [x,y,w,h]=sizes[v.Earrings];
   const [u,t]=points['Piercing R'];
   if(v.Earrings==='Hoops'){
     // The open hook enters the lobe. Leave the return arc behind the ear.
     g.drawImage(sprite('Hoops','metal',145),x,y,w,h,u-17,t-4,32,56)
   }else
   g.drawImage(sprite(v.Earrings,'metal',145),x,y,w,h,u-w*.425,t-8,w*.85,h*.86)
 }
 if(v.Accents==='Piercings'){
   const [x,y]=points['Helix R'];
   // The laboratory helix crop includes skin. Use the isolated metal
   // stud twice, following the curve of the visible Woodland helix.
   const img=sprite('Gold','metal',145);
   g.drawImage(img,313,552,27,27,x-5,y-1,13,13);
   g.drawImage(img,313,552,27,27,x-2,y+18,11,11);
 }
}
function fitWire(c){
 c.save();c.translate(367,325);c.rotate(-.165);
 // The far lens is foreshortened. The bridge joins the two source slices.
 c.drawImage(images.Wire,315,398,164,147,-49,-50,86,100);
 c.drawImage(images.Wire,479,398,231,147,37,-56,174,112);
 c.restore();
 c.save();c.transform(.83,.09,0,.56,567,272);
 c.drawImage(images.Brass,431,0,151,194,0,-56,151,194);c.restore()
}
// Shoulder registration, collar opening and painted material swatches.
// Coordinates follow each inner collar from the left edge of the neck.
const wardrobe={
 Bluff:[-50,566,1280,680,'M447 806Q501 836 642 772','#435783','#e8bb87'],
 Academy:[-14,565,1200,648,'M447 692Q478 704 521 854Q557 784 580 746L644 697','#e5a33f','#743929'],
 Ranger:[-12,570,1280,668,'M447 719Q536 765 635 725','#dfb992','#6f5730'],
 Harbor:[-24,580,1200,515,'M445 695Q546 697 640 659','#686980','#b44829'],
 Meadow:[-15,568,1110,560,'M450 746Q501 771 510 787Q567 796 638 768','#ae402f','#d59b63'],
 Pass:[-36,582,1150,557,'M447 672Q461 677 477 690Q498 677 643 649','#676143','#d5b089'],
 'Plum coat':[0,0,1024,1024,null,'#733d4c','#eac591'],
 Varsity:[-28,563,1140,502,'M448 703Q472 717 472 809L540 848L601 808Q601 722 636 696','#333d62','#aa3625',583]
};
function cloth(name,primary,secondary){
 const img=images[name];
 if($('primary').value===palette.primary&&$('secondary').value===palette.secondary)return img;
 const buf=surface(),w=img.width,h=img.height;
 buf.drawImage(img,0,0);
 const pixels=buf.getImageData(0,0,w,h),d=pixels.data;
 const refs=[primary,secondary].map(rgb),colors=['primary','secondary'].map(k=>rgb($(k).value));
 const chroma=([r,g,b])=>[r/(r+g+b),b/(r+g+b)];
 const [a,b]=refs.map(chroma);
 for(let i=0;i<d.length;i+=4){
   if(!d[i+3]||d[i]+d[i+1]+d[i+2]<96)continue;
   const [r,t]=chroma([d[i],d[i+1],d[i+2]]);
   const k=(r-a[0])**2+(t-a[1])**2<(r-b[0])**2+(t-b[1])**2?0:1;
   if((k?$('secondary').value!==palette.secondary:$('primary').value!==palette.primary))
     tint(d,i,'cloth',colors[k],refs[k])
 }
 buf.putImageData(pixels,0,0);return buf.canvas
}
function garment(name){
 const [x,y,w,h,,a,b,top=0]=wardrobe[name],img=cloth(name,a,b);
 if(name==='Plum coat'){labFit(img);return}
 g.save();g.translate(544,y);g.rotate(.038);
 g.drawImage(img,0,top,img.width,img.height-top,x-544,0,w,h);
 g.restore()
}
// The coat and chest share the Laboratory registration. Keep the painted
// neckline intact. Only the outside shoulder panels extend to the crop.
function labFit(img){
 for(const [left,right,x,end] of [[0,430,0,433],[430,700,433,659],[700,1024,659,1024]]){
   g.drawImage(img,left,610,right-left,414,x,551,end-x,473)
 }
}
const chestCache=new Map();
function chestPlate(name){
 const key=name+$('skin').value;
 if(chestCache.has(key))return chestCache.get(key);
 const ctx=surface();ctx.drawImage(images[name],0,0);
 const p=ctx.getImageData(0,0,1024,1024),d=p.data;
 const target=rgb($('skin').value),base=rgb(palette.skin);
 for(let y=645;y<960;y++)for(let x=430;x<700;x++){
   const i=(y*1024+x)*4;
   if(!d[i+3]||d[i]<76)continue;
   // Adapt the warmer Laboratory midtones before applying the same skin
   // curve used by the head. Leave painted ink and clavicle shadows intact.
   const f=Math.min(1,(d[i]-76)/157);
   const knit=name==='knit'?Math.min(1,Math.max(0,(y-690)/25)):0;
   d[i]+=7*f;d[i+1]+=(17-6*knit)*f;d[i+2]+=(23-7*knit)*f;
   if($('skin').value!==palette.skin)tint(d,i,'skin',target,base)
 }
 ctx.putImageData(p,0,0);
 if(chestCache.size>=4)chestCache.clear();
 chestCache.set(key,ctx.canvas);
 return ctx.canvas
}
// Full common underlay extends into the jaw shadow and below the shirt.
// Only the foreground fabric opening varies with the garment.
function neckline(name,clean){
 const [left,base]=points['Neck base L'],right=points['Neck R'][0];
 const y=base+1;
 const opening=name==='Coast'?'M449 719Q458 713 477 708Q454 758 513 836Q578 742 633 713':
   wardrobe[name][4];
 g.save();
 if(opening)g.clip(new Path2D(opening+'L646 620H432Z'));
 else g.clip(new Path2D('M425 632H675V1024H425Z'));
 g.beginPath();g.rect(420,y,260,392);g.clip();
 if(opening)g.drawImage(chestPlate('knit'),443,683,232,214,440,y,197,234);else labFit(chestPlate('chest'));
 g.restore();
 g.save();
 g.clip(new Path2D(`M0 0H1024V550H642L${right-2} ${y+2}H${left+2}V568H411V548H0Z`));
 g.drawImage(plate(clean?'clean':'head',['skin']),0,0);g.restore()
}
