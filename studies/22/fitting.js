// Woodland coordinates are in the unmirrored 1024 px master frame.
const rearFits={
 Short:[335,103,455,463], Bob:[142,20,765,787],
 Waves:[137,21,716,662], Ponytail:[504,98,494,429]
};
function rearLock(name,isolate){
 const [x,y,w,h]=rearFits[name];
 g.save();
 g.globalCompositeOperation='destination-over';
 if(name==='Ponytail'){
   g.translate(x+w,y);g.scale(-1,1);
   // Only the tied mass belongs behind the skull.
   g.clip(new Path2D('M0 0H340V414H0Z'));
   g.drawImage(sprite(name,'hair',87),0,0,w,h)
 }else g.drawImage(sprite(name,'hair',87),x,y,w,h);
 g.restore();
 if(isolate)hideBehindHead()
}
const headwear={
 Cap:[204,15,527,245,'M309 189Q492 153 714 228L738 339L1024 386V1024H0V343L292 281Z'],
 Artist:[236,32,535,272,'M318 216Q501 145 711 233L770 362L1024 402V1024H0V350L286 305Z'],
 Spruce:[286,34,480,271,'M309 237Q430 171 714 207L749 372L783 439L812 600V1024H0V570L294 320Z']
};
function capClip(hat){
 if(headwear[hat])g.clip(new Path2D(headwear[hat][4]))
}
function hatArt(hat){
 if(hat==='Bow')g.drawImage(sprite(hat,'hatColor',89),263,-224,762,762);
 else if(headwear[hat])g.drawImage(sprite(hat,'hatColor',hat==='Cap'?163:82),...headwear[hat].slice(0,4))
}
function jewelry(v){
 const sizes={Gold:[313,552,27,27],Star:[301,554,47,70],Hoops:[307,561,40,55],Turquoise:[310,553,36,81]};
 if(sizes[v.Earrings]){
   const [x,y,w,h]=sizes[v.Earrings];
   const [u,t]=points['Piercing R'];
   g.drawImage(sprite(v.Earrings,'metal',145),x,y,w,h,u-w*.39,t-6,w*.78,h*.8)
 }
 if(v.Accents==='Piercings'){
   const [x,y]=points['Helix R'];
   // The laboratory helix crop includes skin. Use the isolated metal
   // stud twice, following the curve of the visible Woodland helix.
   const img=sprite('Gold','metal',145);
   g.drawImage(img,313,552,27,27,x-3,y-5,12,12);
   g.drawImage(img,313,552,27,27,x,y+12,10,10);
 }
}
function fitWire(c){
 c.save();c.translate(363,327);c.rotate(-.16);
 // The far lens is foreshortened. The bridge joins the two source slices.
 c.drawImage(images.Wire,315,398,164,147,-43,-48,81,96);
 c.drawImage(images.Wire,479,398,231,147,38,-54,160,108);
 c.restore();
 c.save();c.transform(.9,.075,0,.52,554,278);
 c.drawImage(images.Brass,431,0,151,194,0,-56,151,194);c.restore()
}
// Shoulder registration, collar opening and painted material swatches.
// Coordinates follow each inner collar from the left edge of the neck.
const wardrobe={
 Bluff:[-50,566,1280,680,'M453 692L464 704Q481 773 473 811Q549 827 642 765L625 679','#435783','#e8bb87'],
 Academy:[-14,565,1200,648,'M453 687L428 703Q476 714 491 779L523 857Q577 750 642 686L625 680','#e5a33f','#743929'],
 Ranger:[-12,570,1280,668,'M453 690Q536 740 626 698','#dfb992','#6f5730'],
 Harbor:[-24,580,1200,515,'M453 639Q560 689 634 649','#686980','#b44829'],
 Meadow:[-15,568,1110,560,'M453 668L439 691L513 756Q561 775 626 753','#ae402f','#d59b63'],
 Pass:[-36,582,1150,557,'M453 664L512 700L634 659','#676143','#d5b089'],
 'Plum coat':[-34,558,1150,518,'M453 673L412 699Q479 741 542 840Q583 746 681 692L625 672','#733d4c','#eac591',542],
 Varsity:[-28,563,1140,502,'M453 688L482 821L545 857L603 822L634 686','#333d62','#aa3625',583]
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
 g.save();g.translate(544,y);g.rotate(.038);
 g.drawImage(img,0,top,img.width,img.height-top,x-544,0,w,h);
 g.restore()
}
function neckline(name,clean){
 const neck=plate(clean?'clean':'head',['skin']);
 // The uncovered plate also includes a vest. Follow the jaw past the
 // chin and stop drawing the original shoulders above the collar.
 g.save();
 g.clip(new Path2D('M0 0H1024V550H642L625 633H454V568H411V548H0Z'));
 g.drawImage(neck,0,0);g.restore();
 g.save();
 g.clip(new Path2D(wardrobe[name][4]+'L625 632H453Z'));
 // Repeat a small painted area at native vertical scale instead of
 // stretching a single row through the entire opening.
 for(let y=632;y<858;y+=43)g.drawImage(neck,479,612,132,43,416,y,248,43);
 g.restore()
}
