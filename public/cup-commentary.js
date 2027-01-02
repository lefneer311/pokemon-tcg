// Emit only public facts. The caller persists each key once per tournament.
export function registrationCall(t, now) {
  const left=t.end-now, duration=t.end-t.opened;
  if (t.phase!=='Registration' || left<=0) return;
  if (t.players.length===t.capacity) return ['full','Full house!',`All ${t.capacity} seats are taken. Get ready for ${t.mode}!`];
  const places=t.capacity-t.players.length;
  const count=t.players.length?`${t.players.length} registered, ${places} ${places===1?'seat':'seats'} open.`:'Who will be first to enter?';
  const minutes=Math.ceil(left/60000);
  const countdown=minutes===1?'1 minute':minutes+' minutes';
  if (left<=300000 && duration>300000) return ['five',`Final call · ${countdown} left`,`${t.mode} registration is closing! ${count}`];
  if (left<=900000 && duration>900000 && left>300000) return ['fifteen',`${countdown} to register`,`Trainers, the ${t.mode} Cup is coming up! ${count}`];
}

export function openingCall(t) {
  const start='Trainers, registration is open for '+Math.round((t.end-t.opened)/60000)+' minutes!';
  return ['open',t.mode+' Cup · '+t.capacity+' seats',`${start} Enter for ${t.fee} coins or one Challenger Token. First place earns ${t.prizes[0]} coins.`];
}

export function commentary(t, previous, roundCount) {
  const calls=[], add=(...line)=>calls.push(line);
  const player=i=>t.players[i], name=i=>player(i).label+(player(i).bot?' (CPU)':'');
  const count=t.rounds.length, games=t.rounds.at(-1);
  const human=t.players.filter(p=>!p.bot).length;
  if (t.phase==='Cancelled') return [['cancel','Cup cancelled','No entries this time. See you at the next tournament!']];
  if (previous==='Registration' && t.phase!==previous) {
    const format=t.mode==='Draft'?'Study your starter for five minutes, then pick 44 cards and build your deck.':
      t.mode==='Limited'?'Preconstructed decks only.':'Custom decks are welcome.';
    const rules=t.capacity>16?'One loss ends your run until the final four. Then it’s double elimination.':'Two losses and you’re out.';
    add('rules','Welcome to the '+t.mode+' Cup!',`${human} human and ${t.players.length-human} CPU entries. ${format} ${rules} Check in each round. After 12 minutes, most Prizes taken wins. Ties go to the sole attendee or a coin toss. The lower finalist must win twice.`);
  }
  if (t.phase!==previous && t.phase==='Draft') add('draft','Time to draft!','One pick per pass. Confirm before the minute runs out or the clock will choose for you.');
  if (t.phase!==previous && t.phase==='Build') add('build','Five minutes to build','Lock in 60 cards. Your suggested deck locks automatically if time expires.');
  if (!games) return calls;
  const upset=g=>!player(g.winner).bot && !player(g.loser).bot && player(g.loser).champion && !player(g.winner).champion;
  const close=g=>Math.min(...g.score)===5 && Math.max(...g.score)===6;
  if (previous===t.phase && count===roundCount && t.phase==='Battle') {
    // One noteworthy result per wave. Do not narrate in-progress scores.
    const played=games.filter(g=>g.winner!=null && g.reason==='Victory' && g.seats.some(i=>!player(i).bot));
    const g=played.find(upset)||played.find(close);
    if(g) add('highlight-'+count,upset(g)?'Upset in round '+count+'!':'A photo finish!',
      name(g.winner)+' defeated '+name(g.loser)+(upset(g)?', a previous tournament champion!':' with just one Prize separating them.'));
    return calls;
  }
  const finished=count>roundCount?t.rounds.at(-2):games;
  if (finished?.every(g=>g.winner!=null)) {
    const n=count>roundCount?count-1:count;
    const prior=t.rounds.slice(0,n-1).flat();
    const played=finished.filter(g=>g.reason==='Victory' && g.seats.some(i=>!player(i).bot));
    const best=played.find(upset)||played.find(close)||played[0];
    const detail=best?`${upset(best)?'A former champion falls! ':close(best)?'Down to the last Prize! ':''}${name(best.winner)} defeated ${name(best.loser)}.`+
      (best.knockoutPlace || prior.some(g=>g.loser===best.loser)?' '+name(best.loser)+' leaves the bracket.':''):'';
    add('recap-'+n,'Round '+n+' complete',`${finished.length} match${finished.length===1?'':'es'} decided. ${detail}`.trim());
  }
  if (t.phase==='Finished') {
    const [a,b,c]=t.podium;
    add('podium','Your '+t.mode+' champion is '+name(a)+'!',`Silver goes to ${name(b)}, bronze to ${name(c)}. Podium prizes are ${t.prizes.join(' / ')} coins. Visit Past tournaments for results and available replays.`);
  } else if (count>roundCount) {
    const prior=t.rounds.slice(0,-1).flat();
    const wins=i=>prior.filter(g=>g.winner===i).length;
    const rank=g=>g.seats.reduce((v,i)=>v+(player(i).bot?0:100)+(player(i).champion?10:0)+wins(i),0);
    const pick=games.reduce((a,b)=>rank(b)>rank(a)?b:a);
    const [a,b]=pick.seats;
    const stages=[...new Set(games.map(g=>g.stage))].join(' / ');
    const stakes=pick.stage==='Reset final'?'Both finalists have one loss. Winner takes the title!':
      pick.stage==='Grand final'?name(b)+' needs two wins. '+name(a)+' needs one.':
      prior.some(g=>g.seats.includes(a)&&g.seats.includes(b))?'A rematch in the same tournament!':
      pick.seats.every(i=>player(i).champion)?'Two former champions meet!':
      pick.knockoutPlace?'Win to stay in the tournament.':
      pick.stage?.startsWith('Lower')?'Elimination is on the line.':'Check in before the clock runs out.';
    add('round-'+count,'Round '+count+' · '+stages,`${name(a)} vs ${name(b)}. ${stakes}`+(count===1 && t.byes?.length?' '+t.byes.length+' opening byes.':''));
  }
  return calls;
}
