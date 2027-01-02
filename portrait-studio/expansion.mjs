// Offline inventory. A complete set of layer roles does not imply artistic approval.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {validate} from "./geometry.mjs";
import {verify} from "./production.mjs";
import {noaCatalog,frameFits,equipped, outfits, styles, toggles} from "./choices.mjs";
import {sizes, tilts} from "./eyes.mjs";

export function measure(project, log) {
  if (!project.template || log.doll !== project.template.id ||
      log.registration !== project.template.sha256) throw Error("Wrong registration");
  const parts = new Set();
  for (const {name,behind} of project.layers) {
    const match = /^studio\.(front|rear)\.([a-z0-9-]+)\.png$/.exec(name);
    if (!match || Boolean(behind)!==(match[1]==="rear") || parts.has(match[2]))
      throw Error("Ambiguous layer role: "+name);
    if (Boolean(behind)!==["back","returns","lining"].includes(match[2])) throw Error("Wrong depth: "+name);
    parts.add(match[2]);
  }
  const required = new Set(), missing = new Set();
  let stacks = 0, complete = 0;
  const catalog=log.doll==="noa-r1"?noaCatalog:undefined;
  for (const expression of catalog ? ["smile","laugh"] : ["smile"])
  for (const outfit of outfits) for (const hair of styles)
    for (let mask=0;mask<2**toggles.length;mask++) {
      const flags = Object.fromEntries(toggles.map((k,i)=>[k,Boolean(mask & (1<<i))]));
      for (const fit of catalog && flags.glasses ? frameFits : [{}]) {
        let present = true;
        for (const role of equipped({catalog,expression,outfit,hair,...flags,...fit})) {
          required.add(role);
          if (!parts.has(role)) { missing.add(role); present = false; }
        }
        stacks++;
        if (present) complete++;
      }
    }
  const minutes = {};
  for (const [role,duration] of log.sessions) {
    if (!required.has(role) || !Number.isFinite(duration) || duration<=0)
      throw Error("Invalid fit session");
    minutes[role] = (minutes[role] ?? 0) + duration;
  }
  const open = [];
  for (const [role,status,review,issue] of log.defects) {
    if (!required.has(role) || !["open","resolved"].includes(status) || !issue || !review)
      throw Error("Invalid defect");
    if (status==="open") open.push({role,review,issue});
  }
  return {doll:log.doll, roles:required.size-missing.size, target:required.size,
    missing:[...missing], complete, stacks, eyeSettings:sizes.length*tilts.length,
    minutes, recordedMinutes:log.sessions.length ? Object.values(minutes).reduce((a,b)=>a+b) : null,
    reportedDefects:log.defects.length, open};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const read = path=>readFileSync(new URL(path,import.meta.url));
  const registry = JSON.parse(read("assets.json"));
  for (const log of JSON.parse(read("expansion.json"))) {
    const entry = registry.find(e=>e.id===log.project);
    if (!entry || entry.status==="rejected") throw Error("Unavailable project");
    const bytes = read(entry.path);
    if (entry.sha256!==log.sha256 || createHash("sha256").update(bytes).digest("hex")!==log.sha256)
      throw Error("Changed project");
    const project = await verify(validate(JSON.parse(bytes)));
    for (const [,,review] of log.defects) read("reviews/"+review+".md");
    console.log(JSON.stringify(measure(project,log)));
  }
}
