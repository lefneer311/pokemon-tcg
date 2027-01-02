// Black Star collector numbers and names from Pokémon TCG Data (basep).
// Each row fixes the reward, encounter, required deck and opponent Prize limit.
const goals = [
  [1,"Pikachu",0,"ash",2],
  [2,"Electabuzz",1,"ash",2],
  [3,"Mewtwo",2,"ash",1],
  [4,"Pikachu",3,"gym-brock",2],
  [5,"Dragonite",4,"gym-brock",2],
  [6,"Arcanine",5,"gym-brock",2],
  [7,"Jigglypuff",6,"ash",1],
  [8,"Mew",7,"gym-misty",2],
  [9,"Mew",8,"gym-misty",2],
  [10,"Meowth",9,"ash",1],
  [11,"Eevee",10,"lt-surge",2],
  [12,"Mewtwo",11,"lt-surge",2],
  [13,"Venusaur",12,"lt-surge",2],
  [14,"Mewtwo",13,"ash",1],
  [15,"Cool Porygon",14,"erika",2],
  [16,"Computer Error",15,"erika",2],
  [17,"Dark Persian",16,"ash",1],
  [18,"Team Rocket's Meowth",17,"koga",2],
  [19,"Sabrina's Abra",18,"koga",2],
  [20,"Psyduck",19,"koga",2],
  [21,"Moltres",20,"ash",1],
  [22,"Articuno",21,"sabrina",2],
  [23,"Zapdos",22,"sabrina",2],
  [24,"_____'s Pikachu",25,"sabrina",2],
  [25,"Flying Pikachu",23,"sabrina",2],
  [26,"Pikachu",24,"ash",1],
  [27,"Pikachu",28,"blaine",2],
  [28,"Surfing Pikachu",27,"blaine",2],
  [29,"Marill",26,"ash",1],
  [30,"Togepi",29,"giovanni",2],
  [31,"Cleffa",34,"giovanni",2],
  [32,"Smeargle",0,"ash",0],
  [33,"Scizor",1,"ash",0],
  [34,"Entei",2,"gym-brock",0],
  [35,"Pichu",3,"ash",0],
  [36,"Igglybuff",4,"ash",0],
  [37,"Hitmontop",6,"gym-misty",0],
  [38,"Unown [J]",7,"ash",0],
  [39,"Misdreavus",9,"lt-surge",0],
  [40,"Pokémon Center",10,"ash",0],
  [41,"Lucky Stadium",12,"ash",0],
  [42,"Pokémon Tower",13,"erika",0],
  [43,"Machamp",14,"ash",0],
  [44,"Magmar",16,"koga",0],
  [45,"Scyther",18,"ash",0],
  [46,"Electabuzz",20,"sabrina",0],
  [47,"Mew",22,"ash",0],
  [48,"Articuno",23,"ash",0],
  [49,"Snorlax",24,"blaine",0],
  [50,"Celebi",28,"ash",0],
  [51,"Rapidash",26,"giovanni",0],
  [52,"Ho-oh",29,"ash",0],
  [53,"Suicune",34,"ash",0],
];

export const challenges = goals.map(([number,name,index,deck,limit]) => ({
  id:'basep-'+number, number, name, index, deck, limit
}));

export function earnedPromos(index, deck, taken) {
  if (!Number.isInteger(taken) || taken < 0) return [];
  return challenges.filter(c => c.index === index && c.deck === deck &&
    taken <= c.limit).map(c => c.id);
}

export function promoFace({name,number}) {
  const label = name.replaceAll('&','&amp;').replaceAll('<','&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350">
    <rect width="250" height="350" rx="14" fill="#ffce59"/>
    <rect x="9" y="9" width="232" height="332" rx="9" fill="#192c52"/>
    <path fill="#ffce59" d="M125 64l23 54 59 5-45 39 14 57-51-31-51 31 14-57-45-39 59-5Z"/>
    <g text-anchor="middle" font-family="sans-serif" fill="white" font-weight="bold">
      <text x="125" y="43" font-size="14" letter-spacing="3">BLACK STAR</text>
      <text x="125" y="263" font-size="17">${label}</text>
      <text x="125" y="307" font-size="14">PROMO · #${number}</text>
    </g></svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg);
}

// Eligibility follows challenge completion, even if the player no longer owns a copy.
export function canReceiveTrade(profile, id) {
  return !id.startsWith('basep-') || profile.promos.includes(id);
}
