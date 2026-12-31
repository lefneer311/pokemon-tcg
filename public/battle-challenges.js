// Only the server's Story battle worker receives these optional handicaps.
export const restrictions = [
  {id:'shortHand', name:'Short hand', rule:'Start with two fewer cards before mulligan bonuses.'},
  {id:'noTrainers', name:'No Trainers', rule:'You cannot play Trainer cards from your hand.'},
  {id:'noRetreat', name:'Stand firm', rule:'No manual retreats. Card effects can still switch Pokémon.'},
  {id:'activeEnergy', name:'Active only', rule:'Attach Energy from hand only to your Active Pokémon.'},
];
export const bonuses = [0,5,10,25,30];

export function challengeReward(base,count,hard=false) {
  const percent=bonuses[count];
  const step=hard ? 5 : 1;
  const coins=Math.round(base*(100+percent)/(100*step))*step;
  return count ? {coins,challenge:{count,percent,base,bonus:coins-base}} : {coins};
}
