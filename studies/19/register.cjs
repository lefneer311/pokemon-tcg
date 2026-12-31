// Split brow tails in the registered master before embedding the plates.
// Each moved pixel stays at its original coordinate, including the fine ink edge.
const {execFileSync}=require('node:child_process');
module.exports=function register(root,stack){
 const convert=(args,input)=>execFileSync('convert',args,{input,maxBuffer:6e6});
 const rgba=['-depth','8','rgba:-'];
 const read=f=>convert([root+f,...rgba]);
 const layers=Object.fromEntries(stack.map(f=>[f.split('/')[1].split('.')[0],read(f)]));
 const clean=read('foundation/uncovered.png'),mask=read('masks/brows.png');
 for(const [name,left,top,right,bottom] of [['far-brow',324,259,380,287],['near-brow',431,225,505,267]]){
   for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
     const i=4*(y*1024+x);
     if(name==='far-brow'&&x<324.6+(274-y)*.155||name==='near-brow'&&y<x*.75-140)continue;
     const src=layers['front-hair'][i+3]?layers['front-hair']:layers.head;
     if(!src[i+3]||src[i]>209||src[i+1]>137||layers[name][i+3])continue;
     layers[name].writeUInt32LE(src.readUInt32LE(i),i);
     mask.writeUInt32LE(0xffffffff,i);
     src.writeUInt32LE(0,i);
     const sample=left===324&&x<337?i+48:i;
     layers.head.writeUInt32LE(clean.readUInt32LE(sample),i);
   }
 }
 layers.mbrows=mask;
 return Object.fromEntries(Object.entries(layers).map(([name,input])=>[name,'data:image/webp;base64,'+convert(['-size','1024x1024',...rgba,'-define','webp:lossless=true','webp:-'],input).toString('base64')]));
};
