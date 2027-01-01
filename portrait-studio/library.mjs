import { requireSupportMap } from "./support-map.mjs";
// Disk-backed production library. Records are write-once; no asset discovery.
import { createHash } from "node:crypto";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { verify, registration, stamp, seal, digest } from "./production.mjs";
import { validate } from "./geometry.mjs";

function ensure(ok, message) {
  if (!ok) throw Error(message);
}
function key(s) {
  ensure(
    typeof s === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(s),
    "Use lowercase identifiers (letters, digits, dash, underscore)",
  );
  return s;
}
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const create = (file, value) =>
  writeFileSync(file, JSON.stringify(value), { flag: "wx" });
const sha = (data) => createHash("sha256").update(data).digest("hex");
const bytes = (r) => Buffer.from(r.src.split(",")[1], "base64");
const project = async (file) => verify(validate(read(file)));
const save = async (file, p) => create(file, await verify(validate(p)));
function select(p, name) {
  const items = p.layers.filter((l) => l.name === name);
  ensure(items.length === 1, "Expected one component named " + name);
  return items[0];
}
function compatible(template, p) {
  ensure(template.sha256 === p.template?.sha256, "Template mismatch");
}
function recipe(l) {
  const {
    width,
    height,
    px,
    py,
    x,
    y,
    sx,
    sy,
    angle,
    mesh,
    contacts,
    rules,
    behind,
  } = l;
  ensure(
    contacts.length && rules?.length,
    "Missing contacts or protected regions",
  );
  return {
    width,
    height,
    px,
    py,
    x,
    y,
    sx,
    sy,
    angle,
    mesh,
    contacts,
    rules,
    behind,
  };
}
function editable(l) {
  ensure(!l.locked && !l.approval, "Fork or unlock the draft first");
}

export async function sync(p, dir, refreshMasks = false) {
  const manifest = read(join(dir, "manifest.json"));
  const incoming = await project(join(dir, "project.json"));
  ensure(incoming.doll.src === p.doll.src, "Krita doll changed");
  function check(r) {
    ensure(
      /^(doll|studio\.(front|rear|a|b|cut)\.[a-z][a-z0-9_-]*)\.png$/.test(
        r.name,
      ) &&
        manifest.files[r.name] === sha(bytes(r)) &&
        manifest.files[r.name] === sha(readFileSync(join(dir, r.name))),
      "Krita source digest mismatch",
    );
  }
  check(incoming.doll);
  const layers = p.layers.map((l) => {
    const replacement = select(incoming, l.name);
    check(replacement);
    ensure(
      replacement.width === l.width &&
        replacement.height === l.height &&
        replacement.behind === l.behind,
      "Krita bounds or depth changed",
    );
    const masks = (l.masks ?? [null, null, null]).map((mask, i) => {
      const next = replacement.masks?.[i];
      if (!next) return mask;
      check(next);
      if (!refreshMasks) return mask;
      return mask ? { ...mask, src: next.src, name: next.name } : next;
    });
    if (
      l.src === replacement.src &&
      masks.every((m, i) => m?.src === l.masks?.[i]?.src)
    )
      return l;
    editable(l);
    return { ...l, src: replacement.src, masks, kritaSource: manifest.sha256 };
  });
  return verify(validate({ ...p, layers }));
}

export async function library(root, cmd, ...args) {
  const [a, b, c, d, e, f, g] = args;
  const path = (type, id) => join(root, type, key(id) + ".json");
  const load = (type, id) => read(path(type, id));
  const put = (type, id, value) => {
    mkdirSync(join(root, type), { recursive: true });
    create(path(type, id), value);
  };
  const decision = (id) =>
    existsSync(path("decisions", id)) ? load("decisions", id) : null;
  async function part(id) {
    const meta = load("parts", id),
      layer = load("pixels", id);
    ensure(
      meta.id === id && meta.hash === (await digest(layer)),
      "Changed component snapshot",
    );
    const review = decision(id);
    if (review) {
      ensure(
        review.snapshot === (await digest(meta)),
        "Changed reviewed metadata",
      );
      if (review.status === "approved") {
        layer.locked = true;
        layer.approval = await seal(layer, meta.template, {
          revision: id,
          ...review,
        });
      }
    }
    return { layer, meta, review };
  }
  switch (cmd) {
    case "template": {
      const p = await project(b);
      requireSupportMap(p);
      const template = await stamp(p, key(a));
      put("templates", a, {
        version: 2,
        template,
        ...registration(p),
        layers: [],
      });
      return template;
    }
    case "bind": {
      const master = await verify(validate(load("templates", a)));
      const p = await project(b);
      ensure(master.doll.src === p.doll.src, "Different doll");
      if (p.template) compatible(master.template, p);
      if (p.points.length || p.paths?.length)
        ensure(
          (await stamp(p, a)).sha256 === master.template.sha256,
          "Changed map",
        );
      return save(c, { ...master, layers: p.layers });
    }
    case "preset": {
      const p = await project(b);
      ensure(p.template, "Freeze a template first");
      put("presets", a, { template: p.template, fit: recipe(select(p, c)) });
      return;
    }
    case "apply": {
      const { template, fit } = load("presets", a);
      const p = await project(b),
        l = select(p, c);
      compatible(template, p);
      editable(l);
      ensure(
        l.width === fit.width && l.height === fit.height,
        "Preset bounds mismatch",
      );
      Object.assign(l, fit, { preset: a });
      return save(d, p);
    }
    case "sync":
      ensure(!d || d === "--masks", "Use --masks to refresh mask pixels");
      return save(c, await sync(await project(a), b, d === "--masks"));
    case "store": {
      // id project layer category compatibility-slot [parent] [excluded-slots]
      const raw = readFileSync(b);
      const p = await verify(validate(JSON.parse(raw))),
        l = select(p, c);
      ensure(p.template && !l.approval, "Store a bound draft");
      compatible((await verify(load("templates", p.template.id))).template, p);
      recipe(l);
      const parent = f && f !== "-" ? key(f) : null;
      if (parent) {
        const prior = await part(parent);
        compatible(prior.meta.template, p);
        ensure(
          prior.meta.category === d && prior.meta.slot === e,
          "Revision changed category or slot",
        );
      }
      if (l.parent)
        ensure(l.parent === parent, "Record the original revision as parent");
      ensure(
        !existsSync(path("parts", a)) && !decision(a),
        "Revision already exists",
      );
      const meta = {
        id: key(a),
        category: key(d),
        slot: key(e),
        excludes: g ? g.split(",").map(key) : [],
        parent,
        template: p.template,
        layer: c,
        hash: await digest(l),
        project: sha(raw),
      };
      put("pixels", a, l);
      put("parts", a, meta);
      return meta;
    }
    case "decide": {
      const { meta } = await part(a);
      ensure(
        ["approved", "rejected"].includes(b) && c?.trim() && d?.trim(),
        "Supply decision, reviewer and explicit review reference",
      );
      const record = {
        status: b,
        reviewer: c,
        reference: d,
        at: new Date().toISOString(),
        snapshot: await digest(meta),
      };
      if (b === "approved") {
        ensure(e, "Supply a successful review.json for approval");
        const report = read(e);
        ensure(
          report.project_sha256 === meta.project &&
            report.restored === true &&
            report.combinations?.some((item) =>
              item.layers.includes(meta.layer),
            ) &&
            report.failures?.length === 0 &&
            report.layers.some(
              (l) => l.name === meta.layer && l.failures?.length === 0,
            ),
          "Need passing combination evidence for this exact project",
        );
        record.evidence = await digest(report);
      }
      put("decisions", a, record);
      return record;
    }
    case "list": {
      const dir = join(root, "parts");
      return (existsSync(dir) ? readdirSync(dir) : [])
        .filter((n) => n.endsWith(".json"))
        .sort()
        .map((n) => {
          const meta = load("parts", n.slice(0, -5));
          return { ...meta, status: decision(meta.id)?.status ?? "draft" };
        })
        .filter((m) =>
          [m.template.id, m.category, m.slot, m.status].every(
            (v, i) => !args[i] || args[i] === "-" || args[i] === v,
          ),
        );
    }
    case "compose":
    case "fork": {
      const master = await verify(validate(load("templates", a)));
      const chosen = [];
      if (cmd === "fork") ensure(c, "Choose a revision to fork");
      for (const id of args.slice(2)) {
        const { meta, layer, review } = await part(id);
        compatible(master.template, meta);
        if (cmd === "fork" && id === c) {
          delete layer.approval;
          layer.locked = false;
          layer.parent = id;
        } else
          ensure(
            review?.status === "approved",
            "Only approved revisions may be composed",
          );
        ensure(
          !chosen.some(
            (m) =>
              m.slot === meta.slot ||
              m.layer === meta.layer ||
              m.excludes.includes(meta.slot) ||
              meta.excludes.includes(m.slot),
          ),
          "Incompatible slots or duplicate layer",
        );
        chosen.push(meta);
        master.layers.push(layer);
      }
      return save(b, master);
    }
    default:
      throw Error(
        "Expected library directory then template, bind, preset, apply, sync, store, decide, list, compose or fork",
      );
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    const result = await library(...process.argv.slice(2));
    if (result) console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
