import {createHash} from "node:crypto";
// The legacy gates remain the approval boundaries. Each row is a smaller
// production step with named evidence slots and separately answered questions.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const stages = [
  [1,'Character brief','brief','age and build|personality and expression|camera, near side and gaze target|light and crop'],
  [1,'Continuous doll','bare','scalp through ears and jaw|single neck tone and shadow|shoulder turn and arm volume|clavicles and chest depth'],
  [2,'Anatomical construction','bare construction','yaw, pitch and roll against silhouette|curved midline and chin|orbital plane, depth and common fixation|nasal relief and dental arch'],
  [2,'Landmark registration','bare overlay coordinates','near and far contacts|bilateral shoulder and chest supports|continuous clavicle paths|attachment curves and protected regions'],
  [2,'Facial proof','open closed construction','same target in both eyes|lid wrap and iris compression|brow and nasal bridge continuity|lip corners around arch, philtrum and chin'],
  [3,'Freeze and bench rehearsal','doll coordinates template rehearsal','approved overlay and facial proof|immutable native grid and source|mesh, masks and presets|Krita sync, revision and combination replay'],
  [4,'Shirt','isolated worn','rear collar behind neck|trapezius clearance and lining|one sleeve per arm|hidden coverage'],
  [5,'Vest','isolated bareFit layered','complete back and sides|V follows placket|no chest gap|single front armhole and natural shoulder roll'],
  [6,'Coat','isolated shirtOnly withVest','rear collar height|lapel contact|shoulder pitch unchanged|uncovered sleeves and depth splits'],
  [7,'Eyes','pair settings','shared gaze|socket depth and foreshortening|three sizes by four angles per style|iris and lash separation'],
  [7,'Brows','alone paired','ridge and arch|expression pairing|fringe clearance'],
  [7,'Nose','alone paired','bridge to tip and wings|face turn and nostril visibility|socket continuity'],
  [7,'Mouth','open closed','corner depth and teeth|lip center and chin|cheek response'],
  [7,'Assembled face','open closed omissions','blind gaze and emotion|feature relationships|individual omissions|native and reduced readability'],
  [8,'Spectacles','on off settings','bridge contact|temples reach ears|rim and lash clearance at every setting'],
  [8,'Jewelry','alone layered','piercing and far occlusion|gravity and scale|necklace depth against collars'],
  [9,'Hair','bareHair variants','temples and age-appropriate hairline|front, crown and back joins|rounded ears and accessory clearance'],
  [9,'Extensions','route light coat','root wrap over trapezius|clavicle and chest contact|weight, taper and free fall|tie compression and flared ends'],
  [10,'Materials','masks extremes restored','independent RGB and hex|links, reset and persistence|iris containment|texture, ink and shadow preservation'],
  [11,'Scenes and saves','transparent native game restored','lighting and silhouette|actual game crops|offline save round trip'],
  [12,'Combination matrix','manifest sheets report','enumerate supported stacks and exclusions|all eye and expression settings|omission and collision checks|catalog parity'],
  [12,'Independent final review','native alternate game decision','blind A/B and first distraction|gaze, emotion and weight|Academy finish and light|score and human comparison']
].map(([gate,name,slots,checks],i)=>({stage:i+1,gate,name,slots:slots.split(' '),checks:checks.split('|')}));

export const weights={anatomy:20,face:20,style:15,fit:15,materials:10,gravity:10,customization:10};
const owners={pose:2,axis:3,gaze:3,arch:3,anchors:4,support:4,neckline:7,
  coverage:8,lapel:9,iris:10,rim:15,piercing:16,join:17,drape:18,bleed:19};
const note=s=>typeof s==='string' && s.trim().length>0;
const percent=v=>Number.isFinite(v)&&v>=0&&v<=100;
export function score(scores){
  let total=0, floor=100;
  for(const [key,weight] of Object.entries(weights)){
    assert(percent(scores[key]),key);
    total+=scores[key]*weight;
    floor=Math.min(floor,scores[key]);
  }
  return {total:total/100,pass:total>=9000 && floor>=80};
}

export function replay(run,registry){
  assert(['audit','production','draft'].includes(run.mode)&&note(run.doll)&&note(run.author));
  if(run.events.some(e=>e.stage>=2))assert(registry.has(run.doll),"unknown doll");
  const audit=run.mode==='audit', history=[],active=[];
  const production=run.mode==='production';
  if(run.mode==='draft')assert(note(run.authorization),'record autonomous scope');
  let minutes=0, attempts=0;
  for(const event of run.events){
    const {stage,revision,evidence,technical,art,defects,human}=event;
    const spec=stages[active.length];
    assert(spec && stage===spec.stage,'out of sequence');
    assert(note(revision)&&note(event.change)&&note(technical?.finding));
    assert(!history.some(h=>h.stage===stage&&h.revision===revision),"supply a new revision after rollback");
    assert(note(technical.by)&&(audit||technical.by!==run.author) && typeof technical.pass==='boolean');
    assert(note(art?.by)&&note(art.finding)&&typeof art.pass==='boolean');
    assert(audit || (art.blind===true && ![run.author,technical.by].includes(art.by)),'independent review required');
    assert((audit&&event.minutes===null)||(Number.isFinite(event.minutes)&&event.minutes>=0));
    assert(Number.isInteger(event.attempts)&&event.attempts>=0);
    minutes=minutes===null||event.minutes===null?null:minutes+event.minutes;
    attempts+=event.attempts;
    const ids=new Set();
    if([2,3,4,6].includes(stage))assert.equal(evidence[stage===6?"doll":"bare"].id,run.doll,"wrong doll");
    for(const slot of new Set([...spec.slots,...Object.keys(evidence)])){
      const {id,sha256}=evidence[slot];
      assert(registry.has(id)&&registry.get(id)===sha256&&!ids.has(id),'missing, duplicate or stale '+slot);
      ids.add(id);
    }
    assert(event.answers.length===spec.checks.length && event.answers.every(note),'missing inspection');
    assert(Array.isArray(defects));
    if(human)assert(note(human.record)&&typeof human.pass==='boolean'&&human.revision===revision,'human record');
    const rating=stage===22?score(art.scores):null;

    const rejected=!technical.pass||!art.pass||human?.pass===false||rating?.pass===false;
    assert(!rejected||defects.length,'record rejection reason');
    let back=stage;
    for(const defect of defects){
      const owner=Object.hasOwn(owners,defect.kind)?owners[defect.kind]:defect.owner;
      assert(Number.isInteger(owner)&&owner>=1&&owner<=stage&&note(defect.reason),'defect origin');
      back=Math.min(back,owner);
    }
    if(!defects.length){
      if(production && (stage===4 || stages[stage]?.gate!==spec.gate))assert(human?.pass,'explicit gate approval required');
      active.push(revision);
    }else active.length=back-1;
    history.push({stage,revision,rating,returnTo:defects.length?back:null,
      disagreement:human?human.pass!==art.pass:null});
  }
  const next=stages[active.length]??null;
  return {mode:run.mode,minutes,attempts,history,next,eligible:production&&!next};
}

export function registry(run){
  const used=new Set(run?.events.flatMap(e=>Object.values(e.evidence).map(v=>v.id)));
  const ids=new Map();
  const base=new URL(".",import.meta.url);
  for(const r of JSON.parse(readFileSync(new URL("assets.json",base)))){
    if(r.status==="rejected")continue;
    if(used.has(r.id)){
      const bytes=readFileSync(new URL(r.path,base));
      assert.equal(createHash("sha256").update(bytes).digest("hex"),r.sha256,"changed file "+r.id);
    }
    ids.set(r.id,r.sha256);
  }
  const reviews=new URL('reviews/',import.meta.url);
  for(const file of readdirSync(reviews).filter(f=>f.endsWith('.md'))){
    const hash=createHash('sha256').update(readFileSync(new URL(file,reviews))).digest('hex');
    ids.set('note-'+file.slice(0,-3),hash);
  }
  return ids;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv[2]==="--plan"){
    for(const s of stages)console.log(s.stage,s.name,"· gate",s.gate,"·",s.slots.join(", "),"\n  ",s.checks.join(" / "));
    process.exit(0);
  }
  const run=JSON.parse(readFileSync(process.argv[2]??new URL('lark-audit.json',import.meta.url)));
  console.log(JSON.stringify(replay(run,registry(run)),null,2));
}
