const {createCanvas,Path2D}=require('@napi-rs/canvas');
const fs=require('fs'),{execFileSync:run}=require('child_process');
const root='trainers/woodland/',N=1024;
const raw=(name,...args)=>run('convert',[name,...args,'-depth','8','rgba:-'],{maxBuffer:5e6});
const original=raw(root+'master/portrait.webp'),paint=raw('studies/18/source.png','-resize','1024x1024');
function trace(path){
 const g=createCanvas(N,N).getContext('2d');
 g.fill(new Path2D(path),'evenodd');
 const a=g.getImageData(0,0,N,N).data;
 return i=>a[i+3]>127;
}
// Native contours follow the left-facing master in canvas coordinates.
const body=trace('M0 654H338L429 571H455L449 561Q420 566 382 496L344 428L342 350L323 293Q333 169 386 167L421 145Q370 265 444 303Q394 278 437 168Q456 229 557 260Q570 357 619 363C601 388 546 430 612 486L599 453Q585 415 638 373L660 348Q768 382 660 456L646 453L629 596L656 612Q636 663 702 684Q671 751 732 757Q694 797 759 831Q735 880 804 902L788 914L804 943Q776 973 796 1024H0Z');
const skin=trace('M262 70L529 12L803 169L720 457L648 456Q637 529 623 654C621 720 669 700 656 779L660 814Q625 833 570 803Q559 736 546 717L454 632L457 563L289 520Z');
const right=trace('M1024 657L917 730L804 726Q860 756 818 783Q856 812 833 839Q867 863 840 894L850 934Q905 991 900 1024H1024Z');
const braid=trace('M647 453Q711 413 716 389L990 419V1024H717L603 559Z');
const curl=trace('M556 245Q610 286 616 354Q631 370 648 358C652 394 552 412 626 495L667 497Q615 520 580 449L562 412L612 362Q569 337 556 245Z');
const ear=trace('M647 355L660 351Q693 367 715 383Q722 422 673 451Q650 463 638 444L611 483C575 414 644 410 647 355Z');
const woven=trace('M631 593L674 588L819 600L821 635L786 636Q865 688 805 721Q850 755 818 785Q855 812 830 839Q865 863 839 896L851 932Q897 973 899 1024H796Q780 978 805 944L788 904Q740 890 751 830Q701 802 724 755Q675 740 694 682Q638 669 656 611Z');
const wrap=trace('M789 909Q820 885 843 899L852 939Q826 929 803 945Z');
const marks=Object.entries({
 'far-brow':'M325 269Q346 248 374 270L400 315Q362 272 324 285Z',
 'near-brow':'M426 271Q426 237 486 223L504 236Z',
 'far-eye':'M329 304L345 290Q390 288 394 336L385 350L349 357L341 329Z',
 'near-eye':'M454 282Q470 233 564 285L540 319L476 331Z',
 nose:'M375 369L406 324L406 373L430 387L398 407Z',
 smile:'M389 429Q454 407 516 417L491 473L451 510L433 505Z'
}).map(([k,d])=>[k,trace(d)]);
const iris=trace('M347 308Q363 302 368 327Q369 358 354 350Z M470 285Q494 262 499 302Q500 328 480 325Q467 317 470 285Z');
const linen=trace('M0 802Q236 589 320 960L305 1024H0Z M430 603L464 614L620 659L704 735L691 1024H636L602 882Z M900 867L910 793H1024V1024H893Z');
const brass=trace('M480 960a15 14 0 1 0 30 0a15 14 0 1 0 -30 0 M641 955a12 13 0 1 0 24 0a12 13 0 1 0 -24 0 M381 774a8 6 0 1 0 16 0a8 6 0 1 0 -16 0');
const loose=trace('M437 171Q456 222 516 243L563 265Q576 337 615 364C609 392 542 436 612 491L471 495L412 282Q410 227 437 171Z');
const lock=trace('M421 139C415 196 368 265 451 308Q394 274 439 169Z');
const layers={},masks={};
const hidden=trace('M0 0H1024V209L731 475L714 370L625 332L606 306L541 245L502 235L436 173L418 253L452 308L408 289L389 199L393 165L368 175L327 236L270 199Z');
const earLock=trace('M548 242Q615 316 654 338L744 365L719 400L651 354C645 398 534 423 633 493L659 496L673 509L620 505Q523 445 608 373L615 351Z');
const chin=trace('M0 340H328L344 400Q346 452 430 555L397 539L359 471L0 480Z');
const write=(group,k,i,src)=>{const buf=group[k]??=Buffer.alloc(original.length);buf.writeUInt32LE(src.readUInt32LE(i),i)};
const white=Buffer.alloc(original.length,255);
function cloth(i){const [r,g,b]=[paint[i],paint[i+1],paint[i+2]];return brass(i)?'metal':linen(i)&&r-g<78?'secondary':r-g<52&&r>=g?'primary':null}
for(let i=0;i<original.length;i+=4){
 const x=i/4%N,y=i>>12,a=original[i+3];if(!a)continue;
 const r=original[i],g=original[i+1],b=original[i+2];
 let isBody=body(i)||ear(i)||right(i);
 if(curl(i)&&g<152&&x<650)isBody=false;
 if(y<490&&x>323&&x<717&&r>223&&g>145&&b>88&&skin(i))isBody=true;
 if(x>640&&y<350)isBody=false;
 if(y<185&&x>451)isBody=false;
 if(x<335&&y<285&&g<126)isBody=false;
 if(x>620&&y>480&&y<603&&x>647-(y-480)*.112)isBody=false;
 if(y>602&&x>633&&x<905&&r>105&&g<r*.609&&b<r*.36)isBody=false;
 if(hidden(i)||earLock(i)||chin(i))isBody=false;
 if(x>669&&y>596&&x<900&&r>90&&g>r*.60&&b>r*.39)isBody=true;
 if(y>599&&y<755&&x>650&&x<723&&r<91)isBody=false;
 if(y>754&&x>695&&x<900&&r<90&&g<r*.75)isBody=false;
 if(x<318&&y<592)isBody=false;
 if(y<226&&x>410&&x<446||y<268&&x>503&&x<566&&y<(x-503)*.57+239||x>275&&x<324&&y<350)isBody=false;
 if(x>600&&y>345&&y<413&&g<120&&x<653)isBody=false;
 if(x>628&&y>490&&y<512&&g<130)isBody=false;
 if(x>682&&y>508&&y<723&&paint[i+3]<128)isBody=false;
 if(x>740&&y>630&&r>160&&g<r*.72)isBody=false;
 if(x>695&&y>600&&x<898&&r-g<38&&paint[i+3]>128)isBody=true;
 if(loose(i)&&!lock(i)&&r>160&&g>105)isBody=true;
 if(x>450&&x<696&&y>756&&x<710)isBody=true;
 if(y>730&&x>830&&r-g<60)isBody=true;
 if(y>602&&x>628)isBody=!woven(i)&&!(y<712&&x>=780&&(!paint[i+3]||g<r*.68));
 let key=isBody?(skin(i)&&!(x<454&&y>565)?'head':'outfit'):braid(i)?'back-hair':'front-hair';
 let pigment=key==='head'?'skin':key==='outfit'?cloth(i):wrap(i)?'accessory':'hair';
 if(key==='head'){
   for(const [name,hit] of marks)if(hit(i)&&!(r>224&&g>131&&b<r*.665&&g>r*.575)){
     key=name; pigment=name.includes('brow')?'brows':iris(i)?'iris':name==='nose'?'skin':null;break;
   }
 }
 // Restore only covered surfaces. Keep all visible pixels in their original plates.
 if(a===255&&key!=='head'&&key!=='outfit'&&paint[i+3]>128){
   const head=y<563||skin(i)&&x>=454;
   paint[i+3]=255;
   write(layers,head?'head':'outfit',i,paint);
   if(head)write(masks,'skin',i,white);
 }
 write(layers,key,i,original);
 if((key==='front-hair'||key==='back-hair')&&x>325&&x<649&&y<497&&y>150&&g>148&&b>90&&r>218&&(x<492||y>248||x>566))pigment='skin';
 if(key==='smile'&&y>484)pigment='skin';
 if(pigment)write(masks,pigment,i,white);
}
// Clean bald variant retains the complete new collar, scalp and pocket without braiding shadows.
for(let i=0;i<paint.length;i+=4)if(original[i+3]&&paint[i+3]>128)paint[i+3]=255;
run('convert',['-size','1024x1024','-depth','8','rgba:-','PNG32:'+root+'foundation/uncovered.png'],{input:paint});
const bareSkin=trace('M250 0H800V488L653 467L622 657Q618 706 656 737L659 812Q632 834 571 801L551 717L453 633L456 562L250 562Z');
for(let i=0;i<paint.length;i+=4)if(paint[i+3]){
 const c=bareSkin(i)?'skin':cloth(i);
 if(c)write(masks,'clean-'+c,i,white)
}
const stack=['outfit','head',...marks.map(x=>x[0]),'back-hair','front-hair'];
const path=k=>(['outfit','head'].includes(k)?'foundation/':'layers/')+k+'.png';
for(const [group,dir] of [[layers,path],[masks,k=>'masks/'+k+'.png']])for(const [k,input] of Object.entries(group))
 run('convert',['-size','1024x1024','-depth','8','rgba:-','PNG32:'+root+dir(k)],{input});
fs.writeFileSync(root+'stack.json',JSON.stringify(stack.map(path),null,2)+'\n');
const out=raw(root+path(stack[0]),...stack.slice(1).map(k=>root+path(k)),'-background','none','-layers','flatten');
console.log('RGBA differences',out.reduce((a,v,i)=>a+(v!==original[i]&&(i%4===3||out[i|3]!==0)),0));
