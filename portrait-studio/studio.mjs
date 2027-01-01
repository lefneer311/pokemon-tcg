import {irisGuide, trimIris} from "./iris.mjs";
import {binding, linked, pigment, hex, rgb, tint, link, resetPiece, presetColors} from "./colors.mjs";
import { applyEyes, eyePair, sizes, tilts } from "./eyes.mjs";
import { verify } from "./production.mjs";
import { runs, regions, profile } from "./profile.mjs";
import {
  grid,
  faces,
  interior,
  validMesh,
  warp,
  applyMask,
  deform,
} from "./effects.mjs";
import {
  placement,
  matrix,
  local,
  pivot,
  align,
  validateFit,
  project as mapPoint,
  validate,
} from "./geometry.mjs";

const el = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
const images = new WeakMap();
const history = [],
  future = [];
let project,
  selected = -1,
  action,
  drag,
  dirty = false;
const current = () => project?.layers[selected];
const message = (s) => (el("status").textContent = s);
const cancel = () => {
  inspecting = false;
  action = null;
  pathHint();
  drag = null;
  message("Drag the selected draft to position it.");
};
const fields = {
  x: "Pivot X",
  y: "Pivot Y",
  angle: "Clockwise °",
  sx: "Scale X",
  sy: "Scale Y",
};
const round = (n) => Math.round(n * 1000) / 1000;

function checkpoint() {
  history.push({ project, selected });
  if (history.length > 60) history.shift();
  future.length = 0;
  dirty = true;
}
function step(from, to) {
  if (!from.length) return;
  to.push({ project, selected });
  ({ project, selected } = from.pop());
  cancel();
  dirty = true;
  refresh();
}
el("undo").onclick = () => step(history, future);
el("redo").onclick = () => step(future, history);
function change(update, record = true) {
  const l = current();
  if (l?.approval && !("visible" in update)) return;
  if (!l || (l.locked && !("locked" in update || "visible" in update))) return;
  const next = { ...l, ...update };
  const layers = project.layers.with(selected, next);
  try {
    validateFit(next);
  } catch {
    refresh();
    message("Check the input. Scale must be between 0.01 and 100.");
    return;
  }
  if (record) checkpoint();
  images.set(next, images.get(update) ?? images.get(l));
  project = { ...project, layers };
  if (record) {
    cancel();
    refresh();
  } else scheduleDraw();
}
for (const [key, title] of Object.entries(fields)) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.id = key;
  input.type = "number";
  input.step = key.startsWith("s") ? ".01" : "1";
  input.onchange = () => change({ [key]: input.valueAsNumber });
  label.append(title, input);
  el("fields").append(label);
}

const cache = new WeakMap();
function surface(l, cutActive) {
  const palette = project.palette;
  const dyes = palette?.masks.filter(m => m.name === l.name && pigment(palette,m)) ?? [];
  const key = dyes.map(m => m.channel + pigment(palette,m)).join(",");
  const image = images.get(l);
  if (!dyes.length && !l.mesh && !l.masks?.some((m) => m?.enabled)) return image;
  const saved = cache.get(image);
  if (saved && saved.key === key && saved.mesh === l.mesh && saved.masks === l.masks && saved.cutActive === cutActive)
    return saved.output;
  const output = saved?.output ?? document.createElement("canvas");
  if (!saved) {
    output.width = l.width;
    output.height = l.height;
  }
  const ctx = output.getContext("2d", { willReadFrequently: true });
  function read(img) {
    ctx.clearRect(0, 0, l.width, l.height);
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, l.width, l.height).data;
  }
  // Pin drags only change geometry. Reuse the masked source, never the last warp.
  let pixels = saved?.pixels;
  if (!pixels || saved.key !== key || saved.masks !== l.masks || saved.cutActive !== cutActive) {
    pixels = read(image);
    for (const m of l.masks ?? [])
      if (m?.enabled && (!m.whenApproved || cutActive)) applyMask(pixels, read(images.get(m)), m);
    for (const m of dyes) applyMask(pixels, read(images.get(m)), {color:pigment(palette,m)}, m.pivot);
  }
  ctx.putImageData(
    new ImageData(l.mesh ? deform(l, pixels) : pixels, l.width, l.height),
    0,
    0,
  );
  cache.set(image, { output, pixels, key, cutActive, mesh: l.mesh, masks: l.masks });
  return output;
}
const slot = () => el("slot").selectedIndex;
const activeMask = () => current()?.masks?.[slot()];
function setMask(m) {
  change({ masks: (current().masks ?? [null, null, null]).with(slot(), m) });
}
function maskControls() {
  const m = activeMask();
  el("maskName").textContent =
    m?.name ?? "White selects · black or transparent excludes";
  for (const id of ["enabled", "invert"]) {
    el(id).disabled = !m;
    el(id).checked = !!m?.[id];
  }
  el("maskClear").disabled = !m;
  el("dye").disabled = !m || !slot();
  el("dye").value = m?.color ?? "#888888";
}
el("slot").onchange = maskControls;
el("maskClear").onclick = () => setMask(null);
for (const id of ["enabled", "invert", "dye"])
  el(id).onchange = () => {
    const old = activeMask();
    const next = {
      ...old,
      ...(id === "dye" ? { color: el(id).value } : { [id]: el(id).checked }),
    };
    images.set(next, images.get(old));
    setMask(next);
  };
el("meshReset").onclick = () => change({ mesh: undefined });
el("meshEdit").onchange = () => {
  cancel();
  if (el("meshEdit").checked) {
    el("guides").checked = true;
    if (el("mode").value === "Doll only") el("mode").value = "Assembly";
    message("Drag an interior pin. The perimeter is fixed.");
  }
  draw();
};

const selectedShape = () => project?.paths?.[el("paths").selectedIndex];
function overlay(ctx, unit) {
  for (const shape of [...(project.paths ?? []), action?.shape]) {
    if (!shape || !shape.vertices.length) continue;
    const rule = current()?.rules?.find((r) => r.name === shape.name);
    const editing = shape === action?.shape;
    const color = editing
      ? "#fff"
      : rule?.hi === 0
        ? "#ff8796"
        : rule
          ? "#82efba"
          : "#a9caff";
    const v = shape.vertices;
    ctx.save();
    ctx.lineWidth = unit * (shape === selectedShape() ? 3 : 1.5);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(v[0].x, v[0].y);
    if (shape.kind === "curve" && v.length === 3)
      ctx.quadraticCurveTo(v[1].x, v[1].y, v[2].x, v[2].y);
    else for (const p of v.slice(1)) ctx.lineTo(p.x, p.y);
    if (shape.kind === "polygon" && v.length >= 3) {
      ctx.closePath();
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.stroke();
    if (editing || shape === selectedShape()) {
      for (const p of v)
        ctx.fillRect(p.x - unit * 3, p.y - unit * 3, 6 * unit, 6 * unit);
      ctx.fillText(shape.name, v[0].x, v[0].y - 9 * unit);
    }
    ctx.restore();
  }
}
function ruleControls() {
  const s = selectedShape(),
    l = current(),
    rule = l?.rules?.find((r) => r.name === s?.name);
  el("lo").value = rule?.lo ?? 0;
  el("hi").value = rule?.hi ?? 0;
  el("editPath").disabled =
    !s ||
    project.layers.some(
      (l) => l.locked && l.rules?.some((r) => r.name === s.name),
    );
  el("deletePath").disabled = !s || !!project.template;
  if (project.template) el("editPath").disabled = true;
  for (const id of ["assign", "protect", "cover"]) el(id).disabled = !s;
  el("unassign").disabled = !rule;
}
function mapControls() {
  el("mapping").disabled = !project;
  if (!project) return;
  const l = current(),
    select = el("paths"),
    prior = select.value;
  select.replaceChildren(
    ...(project.paths ?? []).map((s) => new Option(s.name, s.name)),
  );
  if (project.paths?.some((s) => s.name === prior)) select.value = prior;
  el("rules").disabled = !l || l.locked;
  el("inspect").disabled = !l;
  el("owner").textContent = l
    ? l.name + " · " + (l.rules?.length ?? 0) + " rules · contact limits in px"
    : "Choose a component to assign rules.";
  el("limits").replaceChildren();
  for (const c of l?.contacts ?? []) {
    const label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "number";
    input.min = 0;
    input.step = "any";
    input.value = c.limit ?? 1;
    input.onchange = () => {
      const limit = input.valueAsNumber;
      if (!Number.isFinite(limit) || limit < 0) {
        input.value = c.limit ?? 1;
        return;
      }
      change({
        contacts: l.contacts.map((q) => (q === c ? { ...q, limit } : q)),
      });
    };
    label.append(c.name, input);
    el("limits").append(label);
  }
  ruleControls();
}
el("paths").onchange = () => {
  cancel();
  ruleControls();
  draw();
};
el("editPath").onclick = () => {
  cancel();
  action = { edit: selectedShape() };
  el("guides").checked = true;
  draw();
};
function pathHint() {
  if (action?.edit) {
    el("hint").textContent =
      action.vertex === undefined
        ? "Click a vertex to move it. Esc cancels."
        : "Click the new position. Esc cancels.";
    return;
  }
  const s = action?.shape;
  el("hint").textContent = !s
    ? "Click points on the canvas. Nearby landmarks snap."
    : s.kind === "polygon"
      ? s.vertices.length + " vertices · Finish to close · Esc cancels"
      : ["Click start", "Click control point", "Click end", "Press Finish"][
          s.vertices.length
        ] + " · Esc cancels";
}
for (const kind of ["curve", "polygon"])
  el(kind).onclick = () => {
    const name = el("pathName").value.trim();
    if (!name || project.paths?.some((s) => s.name === name))
      return message("Enter a unique contour name.");
    cancel();
    action = { shape: { name, kind, vertices: [] } };
    el("guides").checked = true;
    pathHint();
    draw();
  };
el("pop").onclick = () => {
  action?.shape?.vertices.pop();
  pathHint();
  draw();
};
el("finish").onclick = () => {
  const s = action?.shape;
  if (!s) return message("Start a curve or polygon first.");
  try {
    runs(s, project.doll);
  } catch (e) {
    return message(e.message);
  }
  checkpoint();
  project = { ...project, paths: [...(project.paths ?? []), s] };
  el("pathName").value = "";
  cancel();
  refresh();
  el("paths").value = s.name;
  ruleControls();
  draw();
};
el("deletePath").onclick = () => {
  const s = selectedShape();
  if (project.layers.some((l) => l.rules?.some((r) => r.name === s.name)))
    return message("Remove all component rules for this contour first.");
  checkpoint();
  project = { ...project, paths: project.paths.filter((q) => q !== s) };
  cancel();
  refresh();
};
for (const id of ["protect", "cover", "assign", "unassign"])
  el(id).onclick = () => {
    const name = selectedShape().name,
      rules = (current().rules ?? []).filter((r) => r.name !== name);
    const lo =
      id === "cover" ? 255 : id === "protect" ? 0 : el("lo").valueAsNumber;
    const hi =
      id === "cover" ? 255 : id === "protect" ? 0 : el("hi").valueAsNumber;
    if (id !== "unassign") {
      if (![lo, hi].every(Number.isInteger) || lo < 0 || hi > 255 || lo > hi)
        return message("Use an ordered integer range from 0 to 255.");
      rules.push({ name, lo, hi });
    }
    change({ rules });
  };
function diagnostic(target, l) {
  const ctx = target.getContext("2d");
  const { width, height } = target;
  const image = ctx.getImageData(0, 0, width, height);
  const rgba = image.data;
  const issues = [],
    vectors = [];
  const flags = new Uint8Array(width * height);
  for (const c of l.contacts) {
    const q = mapPoint(l, warp(l, c)),
      p = project.points.find((p) => p.name === c.name);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d > (c.limit ?? 1)) {
      issues.push(
        c.name + " · " + round(d) + " px exceeds " + (c.limit ?? 1) + " px",
      );
      vectors.push([q, p]);
    }
  }
  for (const rule of l.rules) {
    let count = 0,
      first;
    for (const [x, y, w, , lo, hi] of regions(project, { rules: [rule] })) {
      for (let i = x; i < x + w; i++) {
        const id = y * width + i,
          a = rgba[id * 4 + 3];
        if (a < lo || a > hi) {
          flags[id] |= a < lo ? 1 : 2;
          first ??=
            "alpha " +
            a +
            " at (" +
            i +
            ", " +
            y +
            ") outside " +
            lo +
            "–" +
            hi;
          count++;
        }
      }
    }
    if (count) issues.push(rule.name + " · " + count + " pixels · " + first);
  }
  for (let i = 0; i < flags.length; i++)
    if (flags[i])
      rgba.set(flags[i] === 1 ? [0, 219, 255, 255] : [255, 48, 98, 255], 4 * i);
  ctx.putImageData(image, 0, 0);
  ctx.strokeStyle = "#ffd75a";
  ctx.lineWidth = Math.max(1, width / 500);
  for (const [q, p] of vectors) {
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth * 3, 0, 2 * Math.PI);
    ctx.stroke();
  }
  return issues;
}
let inspecting = false;
el("inspect").onclick = () => {
  const l = current();
  if (!l.rules?.length || !l.contacts.length) {
    el("report").textContent = "Add a contact and a contour rule.";
    return;
  }
  cancel();
  inspecting = true;
  draw();
};
el("clearInspection").onclick = () => {
  inspecting = false;
  draw();
};
el("saveInspection").onclick = () =>
  canvas.toBlob((blob) => download(blob, "diagnostic.png"));
el("profile").onclick = async () => {
  try {
    const data = await profile(project);
    download(
      new Blob([JSON.stringify(data)], { type: "application/json" }),
      "profile.json",
    );
  } catch (e) {
    message(e.message);
  }
};

// Render explicit stacks without disturbing visibility, selection or history.
export function reviewFrame(indices) {
  const target = document.createElement("canvas");
  target.width = project.doll.width;
  target.height = project.doll.height;
  render(target, "Assembly", false, new Set(indices));
  return target.toDataURL("image/png");
}
function render(target, mode, guide, stack) {
  const { doll, layers, points } = project;
  const ctx = target.getContext("2d");
  ctx.clearRect(0, 0, target.width, target.height);
  const active = new Set();
  function paint(layer, ctx = target.getContext("2d")) {
    ctx.save();
    if (layer !== doll) {
      ctx.setTransform(...matrix(layer));
      ctx.globalAlpha = layer.opacity;
    }
    ctx.drawImage(layer === doll ? images.get(layer) : surface(layer, active.has(layer.masks?.[0]?.whenApproved)), 0, 0);
    ctx.restore();
  }
  if (mode === "Isolate") {
    if (current()) paint(current());
  } else {
    const visible = layers.filter(
      (l, i) => mode === "Assembly" && (stack ? stack.has(i) : l.visible),
    );
    for (const l of visible) if (l.approval) active.add(l.approval.sha256);
    const ordered = [
      ...visible.filter((l) => l.behind),
      doll,
      ...visible.filter((l) => !l.behind),
    ];
    // Only the stationary prefix can be flattened without changing blend order.
    // The cached canvas belongs to this pointer gesture, never an export.
    const split = drag && target === canvas ? ordered.indexOf(current()) : -1;
    if (split > 0) {
      if (!drag.backdrop) {
        const base = document.createElement("canvas");
        base.width = target.width;
        base.height = target.height;
        const below = base.getContext("2d");
        for (const layer of ordered.slice(0, split)) paint(layer, below);
        drag.backdrop = base;
      }
      ctx.drawImage(drag.backdrop, 0, 0);
    }
    for (const layer of ordered.slice(Math.max(0, split))) paint(layer);
  }
  if (!guide) return;
  const unit = target.width / target.getBoundingClientRect().width;
  ctx.lineWidth = unit * 1.5;
  ctx.font = "bold " + 12 * unit + "px system-ui";
  function marker({ x, y }, text, color) {
    ctx.beginPath();
    ctx.arc(x, y, 5 * unit, 0, 2 * Math.PI);
    ctx.fillStyle = "#132026";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.strokeStyle = "#132026";
    ctx.lineWidth = 3 * unit;
    ctx.fillStyle = color;
    ctx.strokeText(text, x + 9 * unit, y + 4 * unit);
    ctx.fillText(text, x + 9 * unit, y + 4 * unit);
    ctx.lineWidth = unit * 1.5;
  }
  overlay(ctx, unit);
  for (const m of points) marker(m, m.name, "#9de1ca");
  const l = current();
  if (l && mode !== "Doll only" && (l.visible || mode === "Isolate")) {
    ctx.save();
    ctx.transform(...matrix(l));
    ctx.strokeStyle = "#ffc479";
    ctx.setLineDash([5 * unit, 4 * unit]);
    ctx.strokeRect(0, 0, l.width, l.height);
    ctx.restore();
    if (el("meshEdit").checked && !action && !l.locked) {
      const pins = (l.mesh ?? grid(l)).map((p) => mapPoint(l, p));
      ctx.strokeStyle = "#9de1ca";
      ctx.beginPath();
      for (const face of faces) {
        ctx.moveTo(pins[face[0]].x, pins[face[0]].y);
        for (const i of face.slice(1)) ctx.lineTo(pins[i].x, pins[i].y);
        ctx.closePath();
      }
      ctx.stroke();
      pins.forEach((p, i) => {
        if (interior(i)) marker(p, "", "#ffc479");
      });
    } else marker(l, "Pivot", "#ffc479");
  }
}
// Coalesce input events while keeping the final redraw and PNG export synchronous.
let scheduled;
function scheduleDraw() {
  if (!scheduled) scheduled = requestAnimationFrame(draw);
}
function draw() {
  if (scheduled) cancelAnimationFrame(scheduled);
  scheduled = 0;
  el("report").textContent = "";
  pathHint();
  if (!project) return;
  const { width, height } = project.doll;
  const view = el("viewport");
  const zoom =
    Number(el("zoom").value) ||
    Math.min(view.clientWidth / width, view.clientHeight / height) * 0.94;
  canvas.style.width = width * zoom + "px";
  canvas.style.height = height * zoom + "px";
  el("inspection").hidden = !inspecting;
  if (inspecting) {
    render(canvas, "Isolate", false);
    const issues = diagnostic(canvas, current());
    el("report").textContent = issues.length
      ? issues.join("\n")
      : "Selected contacts and regions passed.";
  } else render(canvas, el("mode").value, el("guides").checked);
  el("residuals").replaceChildren();
  for (const c of current()?.contacts ?? []) {
    const target = project.points.find((m) => m.name === c.name);
    const q = mapPoint(current(), warp(current(), c));
    const result = document.createElement("p");
    result.textContent =
      c.name +
      " · " +
      round(Math.hypot(q.x - target.x, q.y - target.y)) +
      " px error";
    el("residuals").append(result);
  }
  for (const key in fields)
    el(key).value = current() ? round(current()[key]) : "";
}
new ResizeObserver(draw).observe(el("viewport"));
for (const id of ["guides", "zoom", "mode"])
  el(id).onchange = () => {
    if (id !== "zoom") cancel();
    draw();
  };

for (const size of sizes) el("eyeSize").add(new Option(size + "%", size));
for (const tilt of tilts) {
  const label = tilt ? (tilt > 0 ? "Raised" : "Lowered") + " " + Math.abs(tilt) + "°" : "Original";
  el("eyeTilt").add(new Option(label, tilt));
}
function eyeControls() {
  const pair = eyePair(project);
  el("eyes").hidden = !pair;
  if (!pair) return;
  const [{ layer: left }, { layer: right }] = pair;
  el("eyeSize").value = left.sx === right.sx
    ? sizes.find(s => s / 100 === left.sx) ?? "" : "";
  el("eyeTilt").value = left.angle === -right.angle ? left.angle : "";
}
el("eyeSize").onchange = el("eyeTilt").onchange = () => {
  const next = applyEyes(project, Number(el("eyeSize").value || 100),
    Number(el("eyeTilt").value));
  validate(next);
  checkpoint();
  next.layers.forEach((l, i) => images.set(l, images.get(project.layers[i])));
  project = next;
  cancel();
  refresh();
};
function paletteControls() {
  const p = project?.palette;
  el("palette").hidden = !p;
  if (!p) return;
  function set(palette) {
    checkpoint();
    project = {...project, palette};
    cancel();
    refresh();
  }
  const preset = el("preset"), piece = el("piece");
  const options = [{name:"Original",colors:p.names.map(()=>null)}, ...p.presets];
  preset.replaceChildren(...options.map(o => new Option(o.name)),new Option("Custom"));
  preset.lastChild.disabled = true;
  const index = options.findIndex(o => o.colors.every((v,i) => v === p.colors[i]) &&
    p.masks.every(m => pigment(p,m) === o.colors[m.channel]));
  preset.selectedIndex = index < 0 ? options.length : index;
  preset.onchange = () => set(presetColors(p,options[preset.selectedIndex].colors));

  const previous = piece.value;
  const masks = [...p.masks].sort((a,b) => a.channel-b.channel);
  piece.replaceChildren(...masks.map(m => {
    const part = m.name.replace(/^studio\.(front|rear)\./,"").replace(/\.png$/,"");
    return new Option(part+" · "+p.names[m.channel],binding(m));
  }));
  if (masks.some(m => binding(m) === previous)) piece.value = previous;
  piece.onchange = paletteControls;
  const m = masks[piece.selectedIndex];
  const peers = masks.filter(other => other.channel === m.channel);
  const shared = peers.length > 1;
  el("linkRow").hidden = !shared;
  el("linkRow").querySelector("span").textContent = "Link to "+p.names[m.channel];
  el("linkColor").checked = linked(p,m);
  el("linkColor").onchange = e => set(link(p,m,e.target.checked));
  const current = pigment(p,m);
  el("colorState").textContent = (current ?? "Original paint") + (shared && linked(p,m)
    ? " · "+peers.filter(other => linked(p,other)).length+" linked" : " · Independent");
  const picker = el("swatch"), code = el("hexColor");
  const fields = ["red","green","blue"].map(el);
  function sync(value, editing) {
    for (const input of [code,...fields]) input.setCustomValidity("");
    picker.value = value ?? "#808080";
    if (editing !== code) code.value = value ?? "";
    fields.forEach((field,i) => {
      if (!fields.includes(editing)) field.value = value ? parseInt(value.slice(1+2*i,3+2*i),16) : "";
    });
  }
  sync(current);
  let read = () => hex(code.value);
  function edit(input,parse) {
    input.oninput = () => {
      read = parse;
      input.setCustomValidity("");
      try {
        const value = read();
        sync(value,input);
      } catch (error) {
        input.setCustomValidity(error.message);
      }
    };
    input.onkeydown = e => {
      if (e.key === "Enter") { e.preventDefault(); el("applyColor").click(); }
    };
  }
  edit(code,() => hex(code.value));
  fields.forEach(field => edit(field,() => rgb(fields.map(f => f.value))));
  picker.oninput = () => { sync(picker.value); read = () => picker.value; };
  picker.onchange = () => set(tint(p,m,picker.value));
  el("applyColor").onclick = () => {
    try { set(tint(p,m,read())); }
    catch (error) { message(error.message); el("colorState").textContent = error.message; }
  };
  el("resetPiece").disabled = current === null;
  el("resetPiece").onclick = () => set(resetPiece(p,m));
  el("resetColors").onclick = () => set({...p, colors:options[0].colors, detached:{}});
}
function refresh() {
  paletteControls();
  eyeControls();
  mapControls();
  el("undo").disabled = !history.length;
  el("redo").disabled = !future.length;
  for (const id of [
    "save",
    "export",
    "add",
    "pointName",
    "mode",
    "zoom",
    "guides",
  ])
    el(id).disabled = !project;
  el("mark").querySelector("button").disabled = !project;
  const l = current();
  maskControls();
  if (!l || l.locked) el("meshEdit").checked = false;
  el("controls").disabled = !l || l.locked;
  el("remove").disabled = !l || l.locked;
  el("visibility").disabled = el("lock").disabled = !l;
  if (!project) return;
  const { doll, points, layers } = project;
  if (project.template) {
    for (const id of [
      "pointName",
      "curve",
      "polygon",
      "editPath",
      "deletePath",
      "finish",
      "pathName",
    ])
      el(id).disabled = true;
    el("mark").querySelector("button").disabled = true;
  } else {
    for (const id of ["curve", "polygon", "finish", "pathName"])
      el(id).disabled = false;
  }
  el("lock").disabled = !l || !!l.approval;
  canvas.hidden = false;
  el("empty").hidden = true;
  if (canvas.width !== doll.width) canvas.width = doll.width;
  if (canvas.height !== doll.height) canvas.height = doll.height;
  el("identity").textContent =
    doll.name + " · " + doll.width + " × " + doll.height + " · Locked";
  if (project.template)
    el("identity").textContent += " · " + project.template.id + " · Map frozen";
  el("selection").textContent = l
    ? l.name + (l.approval ? " · Approved " + l.approval.revision : "")
    : "Select a draft to fit it.";
  el("lock").textContent = l?.locked ? "Unlock" : "Lock";
  el("visibility").textContent = l?.visible ? "Hide" : "Show";
  el("behind").checked = !!l?.behind;
  el("opacity").value = l?.opacity ?? 1;
  el("points").replaceChildren();
  for (const id of ["a", "b"]) {
    const select = el(id),
      prior = select.value;
    select.replaceChildren(...points.map((p) => new Option(p.name, p.name)));
    if (points.some((p) => p.name === prior)) select.value = prior;
    if (id === "b" && points.length > 1 && select.value === el("a").value)
      select.selectedIndex = el("a").selectedIndex === 0 ? 1 : 0;
  }
  for (const p of points) {
    const row = document.createElement("div"),
      text = document.createElement("span"),
      del = document.createElement("button");
    row.className = "row";
    text.textContent = p.name + " · " + round(p.x) + ", " + round(p.y);
    del.disabled = !!project.template;
    del.textContent = "×";
    del.setAttribute("aria-label", "Delete " + p.name);
    del.onclick = () => {
      if (layers.some((l) => l.contacts.some((c) => c.name === p.name)))
        return message("Remove the component contacts using this point first.");
      checkpoint();
      project = { ...project, points: points.filter((m) => m !== p) };
      cancel();
      refresh();
    };
    row.append(text, del);
    el("points").append(row);
  }
  el("contact").disabled = !points.length;
  el("clearContacts").disabled = !l?.contacts.length;
  el("snap").disabled = !points.length;
  el("align").disabled = points.length < 2;
  el("layers").replaceChildren();
  for (const layer of layers
    .toReversed()
    .sort((a, b) => Number(a.behind) - Number(b.behind))) {
    const button = document.createElement("button");
    button.textContent =
      (layer.visible ? "● " : "○ ") +
      layer.name +
      (layer.locked ? " · Locked" : "") +
      (layer.behind ? " · Rear" : "");
    if (l === layer) button.className = "active";
    button.dataset.layer = layers.indexOf(layer);
    button.onclick = () => {
      selected = layers.indexOf(layer);
      cancel();
      refresh();
    };
    el("layers").append(button);
  }
  draw();
}

function rearrange(direction) {
  const layers = project.layers.slice();
  const item = layers[selected];
  if (!direction && project.palette?.masks.some(m => m.name === item.name)) return message("Keep palette sources attached.");
  let dest = selected + direction;
  if (direction) {
    while (layers[dest] && layers[dest].behind !== item.behind)
      dest += direction;
    if (
      !layers[dest] ||
      layers
        .slice(Math.min(dest, selected), Math.max(dest, selected) + 1)
        .some((l) => l.approval)
    )
      return message("Cannot move past an approved revision.");
  }
  checkpoint();
  layers.splice(selected, 1);
  if (direction) layers.splice(dest, 0, item);
  selected = Math.min(dest, layers.length - 1);
  project = { ...project, layers };
  cancel();
  refresh();
}
el("up").onclick = () => rearrange(1);
el("back").onclick = () => rearrange(-1);
el("remove").onclick = () => rearrange(0);
el("lock").onclick = () => change({ locked: !current().locked });
el("visibility").onclick = () => change({ visible: !current().visible });
el("behind").onchange = (e) => change({ behind: e.target.checked });
el("opacity").oninput = (e) => change({ opacity: +e.target.value });
el("reset").onclick = () =>
  change(placement(current().width, current().height));
el("mark").onsubmit = (e) => {
  e.preventDefault();
  if (project.template) return;
  const name = el("pointName").value.trim();
  if (!name || project.points.some((p) => p.name === name))
    return message("Choose a unique landmark name.");
  cancel();
  action = { name };
  el("guides").checked = true;
  el("mode").value = "Doll only";
  draw();
  message("Click the doll to place " + name + ". Esc cancels.");
};
function target(id) {
  return project.points[el(id).selectedIndex];
}
el("snap").onclick = () => {
  const { x, y } = target("a");
  change({ x, y });
};
function pick(task) {
  cancel();
  action = task;
  el("mode").value = "Isolate";
  draw();
  message(
    task.pivot
      ? "Click a pivot on the draft."
      : "Click the draft point for " + task.targets[0].name + ".",
  );
}
el("contact").onclick = () => pick({ targets: [target("a")], source: [] });
el("clearContacts").onclick = () => change({ contacts: [] });
el("pivot").onclick = () => pick({ pivot: true });
el("align").onclick = () => {
  if (target("a") === target("b"))
    return message("Choose different landmarks.");
  pick({ targets: [target("a"), target("b")], source: [] });
};
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    cancel();
    el("mode").value = "Assembly";
    refresh();
  }
});
function position(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * canvas.width) / r.width,
    y: ((e.clientY - r.top) * canvas.height) / r.height,
  };
}
canvas.onpointerdown = (e) => {
  if (e.button !== 0 || inspecting) return;
  const p = position(e),
    l = current();
  if (action?.shape || action?.edit) {
    const { kind, vertices } = action.shape ?? action.edit;
    if (!action.edit && vertices.length >= (kind === "curve" ? 3 : 128))
      return message("Finish the contour or undo a vertex.");
    const radius = (8 * canvas.width) / canvas.getBoundingClientRect().width;
    const near = project.points.find(
      (m) => Math.hypot(m.x - p.x, m.y - p.y) <= radius,
    );
    const { x, y } = near ?? p;
    if (action.edit) {
      if (action.vertex === undefined) {
        const index = vertices.findIndex(
          (q) => Math.hypot(q.x - p.x, q.y - p.y) <= radius,
        );
        if (index < 0)
          return message("Choose a vertex on the selected contour.");
        action.vertex = index;
        pathHint();
        return;
      }
      const next = {
        ...action.edit,
        vertices: vertices.with(action.vertex, { x, y }),
      };
      try {
        runs(next, project.doll);
      } catch (err) {
        return message(err.message);
      }
      checkpoint();
      project = {
        ...project,
        paths: project.paths.map((s) => (s === action.edit ? next : s)),
      };
      cancel();
      refresh();
      return;
    }
    vertices.push({ x, y });
    draw();
    return;
  }
  if (action?.name) {
    checkpoint();
    project = {
      ...project,
      points: [...project.points, { name: action.name, ...p }],
    };
    el("pointName").value = "";
    cancel();
    el("mode").value = "Assembly";
    refresh();
    return;
  }
  if (!l || l.locked || el("mode").value === "Doll only") return;
  if (action) {
    const point = local(l, p);
    if (point.x < 0 || point.y < 0 || point.x > l.width || point.y > l.height)
      return message("Choose a point inside the draft.");
    if (action.pivot) {
      el("mode").value = "Assembly";
      change(pivot(l, p));
      return;
    }
    action.source.push(warp(l, point, true));
    if (action.source.length < action.targets.length)
      return message(
        "Click the draft point for " + action.targets[1].name + ".",
      );
    try {
      const fit =
        action.targets.length === 2
          ? align(
              action.source.map((q) => warp(l, q)),
              action.targets,
            )
          : {};
      const contacts = l.contacts.filter(
        (c) => !action.targets.some((m) => m.name === c.name),
      );
      fit.contacts = contacts.concat(
        action.source.map((p, i) => ({
          ...p,
          name: action.targets[i].name,
          limit: l.contacts.find((c) => c.name === action.targets[i].name)
            ?.limit,
        })),
      );
      el("mode").value = "Assembly";
      change(fit);
    } catch (err) {
      cancel();
      message(err.message);
    }
    return;
  }
  if (!l.visible && el("mode").value !== "Isolate") return;
  if (el("meshEdit").checked) {
    if (!el("guides").checked)
      return message("Enable guides to see mesh pins.");
    const mesh = l.mesh ?? grid(l);
    let pin = -1,
      distance = (14 * canvas.width) / canvas.getBoundingClientRect().width;
    mesh.forEach((q, i) => {
      const z = mapPoint(l, q),
        d = Math.hypot(p.x - z.x, p.y - z.y);
      if (interior(i) && d < distance) {
        pin = i;
        distance = d;
      }
    });
    if (pin < 0) return message("Drag one of the nine interior pins.");
    drag = { p, l, pin, mesh };
  } else drag = { p, l };
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  const p = position(e);
  el("coords").textContent = Math.round(p.x) + " , " + Math.round(p.y) + " px";
  if (!drag) return;
  let mesh;
  if (drag.mesh) {
    const a = local(drag.l, drag.p),
      b = local(drag.l, p),
      q = drag.mesh[drag.pin];
    mesh = drag.mesh.with(drag.pin, { x: q.x + b.x - a.x, y: q.y + b.y - a.y });
    if (!validMesh(drag.l, mesh))
      return message("Move rejected to prevent a mesh fold.");
  }
  if (!drag.moved) {
    checkpoint();
    drag.moved = true;
  }
  if (mesh) return change({ mesh }, false);
  change({ x: drag.l.x + p.x - drag.p.x, y: drag.l.y + p.y - drag.p.y }, false);
};
canvas.onlostpointercapture = () => {
  if (drag) {
    drag = null;
    refresh();
  }
};

function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
el("save").onclick = () => {
  validate(project);
  download(
    new Blob([JSON.stringify(project)], { type: "application/json" }),
    "portrait.json",
  );
  dirty = false;
  message("Project download requested.");
};
el("export").onclick = () => {
  const target = document.createElement("canvas");
  target.width = canvas.width;
  target.height = canvas.height;
  const mode = el("mode").value;
  if (mode === "Isolate" && !current())
    return message("Select a component first.");
  render(target, mode, false);
  target.toBlob((blob) => download(blob, mode + ".png"));
};
async function decode(raster) {
  const img = new Image();
  img.src = raster.src;
  await img.decode();
  if (img.naturalWidth !== raster.width || img.naturalHeight !== raster.height)
    throw Error("PNG dimensions changed.");
  images.set(raster, img);
}
async function loadSelection(mask) {
  await decode(mask);
  const guide = await irisGuide(mask);
  if (!guide) return;
  const canvas = document.createElement("canvas");
  canvas.width = mask.width;
  canvas.height = mask.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(images.get(mask),0,0);
  const pixels = ctx.getImageData(0,0,mask.width,mask.height);
  trimIris(pixels.data,mask.width,guide);
  ctx.putImageData(pixels,0,0);
  mask.src = canvas.toDataURL();
  images.set(mask,canvas);
}
async function load(file, task) {
  if (task === "open" || task === "base") {
    if (dirty && !confirm("Discard unsaved changes?")) return;
  }
  if (task === "open") {
    const next = await verify(validate(JSON.parse(await file.text())));
    await decode(next.doll);
    for (const mask of next.palette?.masks ?? []) await loadSelection(mask);
    for (const layer of next.layers) {
      await decode(layer);
      for (const m of layer.masks ?? []) if (m) await decode(m);
    }
    next.version = 2;
    project = next;
  } else {
    const src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    const header = new DataView(await file.slice(0, 24).arrayBuffer());
    const raster = {
      name: file.name,
      src,
      width: header.getUint32(16),
      height: header.getUint32(20),
    };
    validate({ version: 1, doll: raster, points: [], layers: [] });
    await decode(raster);
    if (task === "base")
      project = { version: 2, doll: raster, layers: [], points: [] };
    else if (task === "maskLoad") {
      if (
        current().width !== raster.width ||
        current().height !== raster.height
      )
        throw Error("Mask must match the draft dimensions.");
      raster.enabled = true;
      raster.invert = false;
      if (slot()) raster.color = activeMask()?.color ?? "#888888";
      setMask(raster);
      return;
    } else if (task === "replace") {
      if (project.palette?.masks.some(m => m.name === current().name)) throw Error("Rebuild the palette for a new source.");
      const l = current();
      if (l.width !== raster.width || l.height !== raster.height)
        throw Error("Reload requires the same native dimensions.");
      change(raster);
      return;
    } else {
      if (project.palette?.masks.some(m => m.name === raster.name)) throw Error("Duplicate palette source.");
      const layer = {
        ...raster,
        ...placement(raster.width, raster.height),
        contacts: [],
        visible: true,
        locked: false,
        opacity: 1,
        behind: false,
      };
      images.set(layer, images.get(raster));
      checkpoint();
      project = { ...project, layers: [...project.layers, layer] };
    }
  }
  if (task !== "add") {
    history.length = future.length = 0;
    dirty = false;
  }
  selected = project.layers.length - 1;
  el("mode").value = "Assembly";
  cancel();
  refresh();
}
for (const id of ["start", "base", "add", "replace", "open", "maskLoad"]) {
  el(id).onclick = () => {
    const file = el("file");
    file.accept = id === "open" ? ".json" : "image/png";
    file.value = "";
    file.onchange = async () => {
      if (!file.files.length) return;
      document.querySelector("main").inert = true;
      document.querySelector("header").inert = true;
      try {
        await load(file.files[0], id === "start" ? "base" : id);
      } catch (error) {
        message("Could not load file. " + error.message);
      } finally {
        document.querySelector("main").inert = document.querySelector(
          "header",
        ).inert = false;
      }
    };
    file.click();
  };
}
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
};
refresh();
