import { help, effects } from "./classic-help.js";
// Mechanics for the additional printings. Reprints share rules, never ownership.
// An entry is indexed by attack slot (including ordinary damage-only attacks).
const para = { flipStatus: 'paralyzed' }, confuse = { flipStatus: 'confused' };
const poison = { status: 'poisoned' }, venom = { flipStatus: 'poisoned' };
const sleep = { status: 'asleep' }, agile = { flipShield: 'all' };
const bonus = flipBonus => ({ flipBonus }), times = flipMulti => ({ flipMulti });
const recoil = selfDamage => ({ selfDamage }), risk = flipSelfDamage => ({ flipSelfDamage });
const blast = (selfDamage, benchAll) => ({ selfDamage, benchAll });
const snipe = (n, count = 1, flip = false) => ({ benchSnipe: { n, count, flip } });
const fail = { flipFail: true }, ignite = { discard: { type: 'Fire', n: 1 } };
const wave = { extraWater: 20 }, remove = { removeEnergy: true };
const rage = { plusSelfCounters: 10 }, trap = { noRetreat: true };
const attacks = {
  base1: {
    1: [confuse], 2: [wave], 9: [para, blast(80,20)], 11: [{ flipBonus:10, tailsSelf:10 }, { toxic:true }],
    14: [agile, risk(30)], 16: [risk(30), { emptyEnergy:true }], 18: [times(2),remove],
    19: [, { friendlyFire:10 }], 21: [risk(10)], 25: [,para], 37: [times(2)],
    39: [{ convertWeak:true }, { convertRes:true }], 40: [, { halfHp:true }],
  },
  base2: {
    1: [{ metronome:true }, { reduce:20 }], 2: [, { chain:true }], 3: [bonus(20), ignite],
    4: [bonus(20),times(4)], 6: [{ plusDefCounters:10 }], 7: [{ partners:'Nidoking' }],
    8: [, { hurricane:true }], 9: [para], 10: [{ focus:'Slash' }], 11: [para],
    13: [{ flipStatus:['confused','poisoned'] }], 14: [{ lure:true }, { flipNoRetreat:true }],
    15: [{ flipMulti:3, selfStatus:'confused' }], 35: [{ switchSelf:true }, { flipPerEnergy:true }],
    38: [para,confuse], 39: [times(2), { callFamily:{type:'Fighting'} }], 41: [sleep],
    43: [times(3), { tailsConfuse:true }], 44: [bonus(10), agile], 47: [bonus(10), {...rage,tailsConfuse:true}],
    50: [{ reduce:20 }, rage], 52: [sleep, { healIfDamage:10 }], 59: [,sleep], 63: [para,{ drainAll:true }],
  },
  base3: {
    2: [para,{ blizzard:true }], 4: [times(2)], 5: [snipe(10)], 6: [sleep], 7: [snipe(20)],
    8: [{ prophecy:true },snipe(10)], 9: [, { drainHalf:true }], 11: [{ noWROnly:true },blast(100,20)],
    12: [{ wildfire:true },fail], 31: [{ flipWhirlwind:true }, poison], 32: [{flipFail:true,status:'paralyzed'},times(2)],
    33: [para,{ recover:2,selfDamage:10 }], 36: [,blast(100,20)], 40: [wave,times(2)], 41: [,times(3)],
    43: [para], 44: [confuse,poison], 45: [venom,blast(60,10)], 46: [venom,para], 52: [wave],
    54: [confuse,{flipShield:'damage'}], 55: [{needsCounters:1,flipHeal:10},{discard:{type:'Psychic',n:1},scavenge:true}],
  },
  base5: {
    1: [{ switchSelf:true },{noWROnly:true}], 3: [{hydro:true},{selfDamage:10,flipShield:'damage'}],
    4: [, {fireball:true}], 5: [fail], 6: [bonus(20)], 7: [{snipeAny:{n:20}}], 8: [para],
    9: [, {benchFlips:true,noWROnly:true}], 10: [, {fling:true}], 11: [{noWROnly:true},{magnetic:true}],
    12: [fail], 13: [{flipMulti:3, petal:true}],
    32: [, {needsType:'Fire',flipFail:true,burnOnHit:true}], 33: [bonus(20)],
    34: [, {redistribute:true}], 35: [rage,{needsType:'Fire',flipBonus:20,burnOnHit:true}],
    37: [{thirdEye:true}], 38: [{sandAttack:true},{shock:10}], 40: [{lure:true},{whirlwind:true}],
    41: [poison], 42: [{gustAfter:{flip:true}},venom], 43: [{selfStatus:'confused'}],
    44: [, {pillar:true}], 47: [, {rapid:true}], 48: [{convertWeak:true},confuse],
    51: [,fail], 52: [{snipeAny:{n:10}}], 53: [para], 57: [sleep,{flipBonus:20,headsStatus:'paralyzed'}],
    60: [, {magnetism:true}], 61: [{mixOpponent:true},bonus(20)], 64: [ignite], 66: [bonus(10)],
    67: [{searchAttach:'Psychic'}], 83: [{surpriseThunder:true}],
  },
  gym1: {
    1: [{flipShuffleSelf:true}], 3: [{fairy:true}], 4: [{blizzard:true},{takeAway:true}],
    6: [{charge:true},{discharge:true}], 7: [times(5),trap], 11: [{counter:true}],
    12: [{wall:true}], 13: [{images:true}], 14: [{amplify:true},{night:true}],
    21: [para,{...snipe(20,2),restTurn:true}], 22: [{whirlwind:true},recoil(10)],
    23: [{flipStatus:['paralyzed','poisoned']},{sandAttack:true}], 24: [{draw:1,switchSelf:true}],
    25: [{findBasicEnergy:true},times(3)], 27: [{charge:true},{electricCurrent:true}], 28: [, {emptyEnergy:true}],
    29: [times(3)], 30: [fail], 32: [{flipStatus:'asleep'},{pod:true}], 33: [{selfStatus:'asleep'}],
    34: [{pollen:true},{distort:true}], 35: [{whirlwind:true},recoil(10)], 36: [fail,bonus(10)],
    37: [bonus(10),{lava:true}], 38: [, {...snipe(30,1,true),needsBench:true}],
    43: [{deflect:true},{riskyTails:20}], 47: [venom], 48: [, {lure:true}],
    50: [{flipRemoveEnergy:true},confuse], 58: [{spirits:true}], 59: [sleep,{wake:true}],
    60: [{nap:true},{cooldown:true}], 61: [{kindle:true,removeEnergy:true}], 63: [agile],
    64: [times(3),{flipMulti:4,chargeRecoil:true}], 65: [confuse], 68: [{mixSelf:true},{minusSelfCounters:10}],
    75: [venom], 91: [{loop:true}], 92: [{flipNoAttack:true}], 93: [trap],
    94: [{sleight:true}], 95: [{selfStatus:'asleep'}], 96: [poison,{flipRemoveEnergy:true}],
  },
  gym2: {
    2: [{roaring:true},{snipeAny:{n:40,flip:true}}], 4: [{growth:true},snipe(20,2)],
    5: [{storm:true},{gustAfter:{}}], 6: [times(4)], 7: [{intimidate:true},bonus(30)],
    10: [{giant:true}], 11: [{flipBonus:30,kerzap:true},{shock:20}],
    12: [{loseEnergy:true},{superRemoval:true}], 14: [{juxtapose:true},{flipStatus:'asleep'}],
    15: [{attachFromDiscard:'Lightning'},{electroburn:true}], 21: [{loseFire:true}],
    22: [{reduce:20,lieLow:true},{earthdrill:true}], 23: [, {lariat:true}],
    24: [bonus(10),{overhead:true}], 25: [{selfStatus:'poisoned'},{poisonPower:true}],
    27: [times(2),{flipBonus:30,aerial:true}], 28: [{voltage:true},{...rage,flare:true}],
    29: [{darkWave:true},trap], 30: [{damageShift:true},bonus(20)],
    34: [, {...blast(50,10),breakStadium:true}], 35: [{selfDamage:20,breakStadium:true}],
    37: [sleep,snipe(10)], 38: [snipe(10)], 39: [sleep,{errand:true}], 40: [{lunar:true}],
    41: [times(2)], 46: [,confuse], 49: [{messenger:true}], 51: [{surprise:true}],
    52: [{powerBall:true}], 53: [{focus:'Double-edge'},recoil(20)],
    56: [{invigorate:true},{pendulum:true}], 59: [{darts:true}], 63: [{pranks:true},times(3)],
    65: [fail,snipe(20,1,true)], 67: [fail,{friendlyFire:10}],
    69: [{therapy:true},{pulled:true}], 70: [{flipStatusEither:['confused','asleep']}],
    71: [, {spore:true}], 73: [{flipFail:true,oncePerPlay:true},times(3)],
    81: [sleep,{flipDraw:2}], 83: [{group:true}], 84: [bonus(20)], 85: [{focus:'Quick Attack'},bonus(20)],
    86: [risk(10)], 87: [{ink:true}], 88: [agile], 89: [{bubbles:true},{amnesia:true}],
    90: [{esp:true}], 91: [trap,{sandAttack:true}], 92: [{boomerang:true}], 99: [, {randomESP:true}],
  },
};

// Text-first catalog faces for printings without user-supplied art.
export function face(c) {
  const hue = { Grass:142, Water:201, Psychic:270, Lightning:44, Fighting:23, Fire:4, Colorless:213 }[c.type || c.energyType] ?? 222;
  const label = (y, text, size=16, bold=false) => {
    const safe = text.replaceAll('&','&amp;').replaceAll('<','&lt;');
    return `<text x="20" y="${y}" font-size="${Math.min(size, 425 / text.length)}" font-weight="${bold ? 700 : 500}">${safe}</text>`;
  };
  const rows = (c.attacks || []).map((a,i) =>
    label(217+i*67, a.name+'   '+a.damage,20,true)+label(241+i*67,a.cost.join(' · ') || 'Free',14)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420" font-family="sans-serif" fill="#13243e">
    <rect width="300" height="420" rx="20" fill="hsl(${hue},52%,36%)"/>
    <rect x="7" y="7" width="286" height="406" rx="15" fill="hsl(${hue},65%,94%)"/>
    ${label(41,c.name,24,true)}${label(68,c.hp ? c.type+' · '+c.hp+' HP · '+(c.stage ? 'Stage '+c.stage : 'Basic') : c.kind.toUpperCase())}
    <path d="M19 91h262v96H19z" fill="hsl(${hue},50%,81%)"/>
    ${label(120,c.evolvesFrom ? 'From '+c.evolvesFrom : c.kind.toUpperCase())}
    ${label(160,c.power?.name || c.type || c.energyType || c.name,23,true)}${rows}
    ${c.hp ? label(356,'Weak '+(c.weakness || '–')+'   Resist '+(c.resistance || '–')+'   Retreat '+c.retreat,14) : ''}
    ${label(390,c.id,16,true)}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replaceAll("'",'%27');
}

export function printing(row, cards) {
  const { id, name, copy, ability, ...data } = row;
  const [set, number] = id.split('-');
  const card = { ...(copy ? cards[copy] : data), id, name, set, catalogFace:true };
  if (copy && !cards[copy]) throw Error('Missing reprint source '+copy);
  if (!copy && card.kind === 'pokemon') {
    card.attacks = card.attacks.map(({ rule, ...attack }, i) => {
      const effect = attacks[set]?.[number]?.[i] || {};
      if (rule && !Object.keys(effect).length) throw Error('Missing rule '+id+' '+attack.name);
      return { ...attack, effect, text: Object.keys(effect).map(k=>effects[k]).filter(Boolean).join(' ') };
    });
    if (ability) card.power = { name:ability, kind:ability, text:help[ability] };
  }
  if (!copy && card.kind === 'trainer') {
    card.extra = true;
    if (['gym1-103','gym1-104','gym1-124','gym2-102','gym2-109','gym2-119'].includes(id)) card.stadium=id;
    card.trainer = id;
    card.text = help[id];
    if (['base1-70','base3-62'].includes(id)) {
      Object.assign(card, { decoy:true, hp:10, attacks:[], type:'Colorless', retreat:0, stage:0 });
    }
  }
  if (name === 'Rainbow Energy') {
    card.special = 'rainbow';
    card.energyType = 'Grass|Fire|Water|Lightning|Fighting|Psychic|Metal';
  }
  card.img = card.imgLarge = face(card);
  return card;
}

// English Black Star Promos (PokemonTCG/pokemon-tcg-data, cards/en/basep.json).
// Use the same attack primitives as pack printings wherever the effects match.
const promoRules = {
  1:[{growl:10},para], 2:[{deflect:true},bonus(20)], 3:[{absorb:true}],
  4:[{searchAttach:'Lightning'},{emptyEnergy:true}], 5:[fail],
  6:[bonus(20),{...rage,discard:{type:'Fire',n:2}}], 7:[{heal:10},recoil(20)],
  8:[{plusDefEnergy:10},{devolve:true}], 10:[{catPunch:true}],
  12:[{energyControl:true},{snipeAny:{n:30}}], 13:[{drainHalf:true}],
  15:[{texture:true},times(3)], 17:[{gustAfter:{flip:true}},venom],
  18:[{comeback:true}], 19:[{},{needsEqualEnergy:true}], 20:[{headache:true},times(3)],
  21:[{hyperFlame:true}], 22:[{diamondDust:true}], 23:[{lightningBurn:true}],
  24:[{birthday:true}], 25:[para,{...fail,shield:'all'}], 26:[{},{emptyEnergy:true}],
  27:[para,agile], 29:[{marill:true}], 30:[{growl:20},{flipMetronome:true}],
  31:[{draw:2}], 32:[{paint:true}], 33:[{flipNoAttack:true},{metalPincer:true}],
  34:[{protectBench:true}], 35:[{findBaby:true}], 36:[sleep],
  37:[{flipUntilTails:true},{whirlwind:true,spin:true}],
  39:[{painSplit:true},confuse], 43:[{seething:true},{whirlwind:true}],
  44:[{burningFire:true}], 45:[{cooldown:true}], 46:[{rod:true},{bolt:true}],
  47:[confuse], 48:[para], 49:[{selfStatus:'asleep',flipStatus:'asleep'}],
  50:[times(2)], 51:[snipe(20,1,true),{flipStatus:'burned'}],
  52:[{flipBonus:40}], 53:[{flipBonus:20,tailsStatus:'asleep'}],
};
export function promoPrinting(c) {
  const n = Number(c.id.slice(6));
  const rules = promoRules[n===9 ? 8 : n===14 ? 3 : n];
  for (const [i,attack] of (c.attacks || []).entries()) {
    attack.effect = rules?.[i] || {};
    // Psywave is entirely variable. Sacred Wing starts at its tails damage.
    if ((n===8 || n===9) && i===0) attack.base = 0;
    if (n===52) attack.base = 20;
    if (attack.text && !rules?.[i]) throw Error('Missing promo rule '+c.id);
  }
  c.img = c.imgLarge = face(c);
  c.catalogFace = true;
  return c;
}
