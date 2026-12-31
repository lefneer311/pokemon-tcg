// Catalog IDs whose workshop names differ from the public IDs.
const original={Part:'Side sweep',Gentle:'Original',Arched:'Original',Sculpted:'Original',Laugh:'Original'};
module.exports=async()=>{
 const {catalog}=await import('../../catalog.mjs');
 return Object.fromEntries(Object.entries(catalog).map(([k,[,...items]])=>[k,
   Object.fromEntries(items.filter(v=>v!=='None').map(v=>[v,original[v]||v]))]));
};
