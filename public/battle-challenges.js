// Only the server's Story battle worker receives these optional handicaps.
export const restrictions = [
  {id:'shortHand', name:'Short hand', rule:'Start with two fewer cards before mulligan bonuses.'},
  {id:'noTrainers', name:'No Trainers', rule:'You cannot play Trainer cards from your hand.'},
  {id:'noRetreat', name:'Stand firm', rule:'No manual retreats. Card effects can still switch Pokémon.'},
  {id:'activeEnergy', name:'Active only', rule:'Attach Energy from hand only to your Active Pokémon.'},
];
export const bonuses = [0,10,30,60,80];

export function challengeReward(base,count) {
  const percent=bonuses[count];
  const coins=Math.round(base*(100+percent)/100);
  return count ? {coins,challenge:{count,percent,base,bonus:coins-base}} : {coins};
}
