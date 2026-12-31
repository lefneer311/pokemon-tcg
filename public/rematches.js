// Shared by server settlement, Journey previews and the administrator form.
export const fields = {
  gymMinutes: ['Leader cooldown (minutes)', 60, 0, 10080],
  gymWins: ['Distinct trainers to refresh a leader', 3, 1, 25],
  streak: ['Consecutive gym rematch wins', 3, 1, 100],
  globalMinutes: ['All gyms cooldown (minutes)', 30, 0, 10080],
  globalWins: ['Distinct trainers to refresh all gyms', 2, 1, 25],
  trainer: ['Trainer daily coins', 50, 0, 10000],
  gym: ['Gym daily coins', 75, 0, 10000],
  legend: ['Legendary daily coins', 50, 0, 10000],
};
export const defaults = Object.fromEntries(Object.entries(fields).map(([key,[,value]])=>[key,value]));
export function validRules(rules) {
  return rules && Object.keys(rules).length===Object.keys(fields).length &&
    Object.entries(fields).every(([key,[,,min,max]])=>Number.isInteger(rules[key]) && rules[key]>=min && rules[key]<=max);
}
const day = now=>Math.floor(now/86400000);
export function dailyBonus(state,rules,id,kind,now) {
  return state?.claimed?.[id]===day(now) ? 0 : rules[kind];
}

function active(lock,minutes,goal,now) {
  if (!lock) return;
  const until=lock.start+minutes*60000;
  const done=lock.trainers.length+lock.pvp;
  if (until>now && done<goal) return {until,done,goal};
}

export function cooldowns(state,rules,id,now) {
  return {
    leader:active(state?.leaders[id],rules.gymMinutes,rules.gymWins,now),
    global:active(state?.global,rules.globalMinutes,rules.globalWins,now)
  };
}
function prune(state,rules,now) {
  for (const [id,lock] of Object.entries(state.leaders)) {
    if (!active(lock,rules.gymMinutes,rules.gymWins,now)) delete state.leaders[id];
  }
  if (!active(state.global,rules.globalMinutes,rules.globalWins,now)) delete state.global;
}

export function creditPvP(state,rules,now) {
  if (!state) return;
  prune(state,rules,now);
  for (const lock of Object.values(state.leaders)) lock.pvp++;
  prune(state,rules,now);
}

const lock = start=>({start,trainers:[],pvp:0});
export function recordWin(profile,rules,id,kind,first,reward,now) {
  const state=profile.rematches ??= {leaders:{},claimed:{},streak:0};
  prune(state,rules,now);
  if (!first) {
    const bonus=dailyBonus(state,rules,id,kind,now);
    state.claimed[id]=day(now);
    if (bonus) {
      reward.daily=bonus;
      reward.coins+=bonus;
    }
  }
  if (kind==='trainer') {
    state.streak=0;
    for (const item of [...Object.values(state.leaders),state.global]) {
      if (item && !item.trainers.includes(id)) item.trainers.push(id);
    }
  } else if (kind==='gym' && !first) {
    state.leaders[id]=lock(now);
    if (++state.streak>=rules.streak) {
      state.global=lock(now);
      state.streak=0;
    }
  }
  prune(state,rules,now);
}
