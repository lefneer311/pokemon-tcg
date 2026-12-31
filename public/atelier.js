// Order determines the monthly rotation. IDs are also stored in player profiles.
// The palette colors the rim and reverse of each coin during flips.
const collections = [
  ['16162f','f4c978','Spire','Sunburst','Prism','Gatsby','Marquee'],
  ['302061','e9bbff','Eclipse','Polaris','Comet','Orbit','Nova'],
  ['10433a','dcf597','Lotus','Fern','Cedar','Tulip','Willow'],
  ['083552','76f1ea','Breaker','Pearl','Anchor','Regatta','Rainfall'],
  ['671e37','ffbc69','Caldera','Campfire','Summit','Canyon','Daybreak'],
  ['161c48','80eeff','Voltage','Circuit','Signal','Vector','Pulse'],
  ['501934','ffcac8','Rook','Diadem','Chalice','Shield','Key'],
  ['243065','fee8c0','Crane','Fox','Moth','Koi','Hare'],
];

export const designs = collections.flatMap(([dark,light,...names]) =>
  names.map(name => ({id:name.toLowerCase(),name,colors:[dark,light]})));
