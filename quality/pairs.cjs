// Extend each uncovered pair with the values that cover the most remaining pairs.
module.exports=function pairwise(options){
 const keys=Object.keys(options),remaining=new Set(),cases=[];
 const pairs=row=>Object.keys(row).sort().flatMap((a,i,list)=>list.slice(i+1).map(b=>JSON.stringify({[a]:row[a],[b]:row[b]})));
 for(const [i,a] of keys.entries())for(const b of keys.slice(i+1))
   for(const x of options[a])for(const y of options[b])remaining.add(pairs({[a]:x,[b]:y})[0]);
 while(remaining.size){
   const row=JSON.parse(remaining.values().next().value);
   for(const k of keys)if(!(k in row)){
     const count=x=>pairs({...row,[k]:x}).filter(p=>remaining.has(p)).length;
     row[k]=options[k].reduce((a,b)=>count(b)>count(a)?b:a);
   }
   cases.push(row);
   for(const p of pairs(row))remaining.delete(p);
 }
 return cases;
};
