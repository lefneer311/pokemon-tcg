// Only allow-listed public board data crosses into a broadcast. No player
// views, prompts, raw logs, card UIDs, or private zone contents.
export function publicFrame(game,taken,attacks) {
  if(game.phase==='setup') return;
  function pokemon(m) {
    if(!m) return null;
    if(m.effects.secret) return {id:'hidden',name:'Face down'};
    return {id:m.card.id,name:m.card.name,hp:m.hpLeft,max:m.maxHp,energy:m.energy.length,
      status:['asleep','paralyzed','confused','poisoned','burned'].filter(k=>m.status[k])};
  }
  return {turn:game.turn,current:game.current?.idx,stadium:game.stadium?.card?.name,
    sides:game.players.map(p=>({deck:p.deck.length,prizes:p.prizes.length,discard:p.discard.length,
      discardTop:p.discard.at(-1)?.id,hand:p.hand.length,taken:taken[p.idx],
      active:pokemon(p.active),bench:p.bench.map(pokemon)})),
    attacks:attacks.splice(0).map(({p,atk})=>({p,atk}))};
}
