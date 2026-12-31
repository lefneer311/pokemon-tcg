// Coordinates are specific to the approved Woodland anatomy, in canvas pixels.
export const slots={
 'rear-hair':null,
 collar:'studies/22C/rear.png',
 anatomy:'trainers/woodland/foundation/anatomy.png',
 jacket:'studies/22C/front.png',
 'far-brow':null,'near-brow':'studies/22D/layers/near-brow.png',
 'far-eye':'studies/22D/layers/far-eye.png',
 'near-eye':'studies/22D/layers/near-eye.png',
 nose:'studies/22D/layers/nose.png',
 smile:'studies/22D/layers/smile.png',
 sweep:null,braid:null,wrap:null
};
const bounds={
 'near-eye':[457,261,561,328], 'far-eye':[333,293,391,355],
 nose:[379,330,426,402], smile:[394,415,509,507],
 'near-brow':[425,210,550,267], 'far-brow':[320,250,402,314],
 wrap:[770,860,860,960], braid:[614,405,918,1024]
};
export const protectedAreas=[
 [350,304,380,345],[462,269,550,320],[385,340,421,400],
 [394,415,509,507],[481,550,617,657],[370,570,424,614],
 [430,240,481,260],[332,265,367,281],[862,946,865,949]
];
export function validate(id,data){
 if(!Object.hasOwn(slots,id)||data.length!==4194304)throw Error('Unexpected plate '+id);
 const box=bounds[id],hair=['sweep','braid','rear-hair','wrap'].includes(id);
 let count=0,tail=0;
 for(let i=3;i<data.length;i+=4){
   if(!data[i])continue;
   const x=(i>>2)%1024,y=i>>12;
   const inside=([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b;
   if(box&&!inside(box))throw Error(id+' outside bounds at '+[x,y]);
   if(hair&&protectedAreas.some(inside))throw Error(id+' contaminates protected area at '+[x,y]);
   if(id==='near-brow'&&x>510&&data[i]>127)tail++;
   count++;
 }
 if(!count)throw Error('Empty '+id);
 if(id==='near-brow'&&tail<10)throw Error('Incomplete near brow tail');
}
