// Larger fields play down to four undefeated semifinalists.
export const capacities=Array.from({length:15},(_,i)=>16+8*i);
export function qualifiers(size) {
  const stages=[];
  while(size>4) {
    const survivors=2**(Math.ceil(Math.log2(size))-1);
    stages.push({name:size===8?'Quarterfinals':'Round of '+size,survivors});
    size=survivors;
  }
  return stages;
}
export function eliminated(t,seat) {
  const losses=t.rounds.flat().filter(g=>g.loser===seat);
  return losses.length>=2 || losses.some(g=>g.knockoutPlace);
}
