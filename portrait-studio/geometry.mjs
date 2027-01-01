import {binding} from "./colors.mjs";
import { validateMap } from "./profile.mjs";
import { validMesh } from "./effects.mjs";
// Component pivot is local. Its destination is in native doll pixels.
export function placement(width, height) {
  return {
    px: width / 2,
    py: height / 2,
    x: width / 2,
    y: height / 2,
    sx: 1,
    sy: 1,
    angle: 0,
  };
}
export function matrix({ px, py, x, y, sx, sy, angle }) {
  const t = (angle * Math.PI) / 180,
    c = Math.cos(t),
    s = Math.sin(t);
  return [
    c * sx,
    s * sx,
    -s * sy,
    c * sy,
    x - c * sx * px + s * sy * py,
    y - s * sx * px - c * sy * py,
  ];
}
export function project(layer, { x, y }) {
  const [a, b, c, d, e, f] = matrix(layer);
  return { x: a * x + c * y + e, y: b * x + d * y + f };
}
export function local(layer, { x, y }) {
  const [a, b, c, d, e, f] = matrix(layer);
  const det = a * d - b * c;
  return {
    x: ((x - e) * d - (y - f) * c) / det,
    y: ((y - f) * a - (x - e) * b) / det,
  };
}
export function pivot(layer, point) {
  const p = local(layer, point);
  return { ...layer, px: p.x, py: p.y, ...point };
}
export function align([a, b], [u, v]) {
  const length = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);
  const direction = (p, q) => Math.atan2(q.y - p.y, q.x - p.x);
  if (length(a, b) < 1 || length(u, v) < 1)
    throw Error("Use two distinct points at least one pixel apart.");
  const scale = length(u, v) / length(a, b);
  if (scale < 0.01 || scale > 100)
    throw Error("Alignment scale is outside 0.01–100.");
  return {
    px: a.x,
    py: a.y,
    x: u.x,
    y: u.y,
    sx: scale,
    sy: scale,
    angle: ((direction(u, v) - direction(a, b)) * 180) / Math.PI,
  };
}

export function validateFit(l) {
  const valid = (n) => Number.isFinite(n) && Math.abs(n) <= 1e6;
  if (
    ![l.x, l.y, l.px, l.py, l.angle].every(valid) ||
    ![l.sx, l.sy].every((n) => Number.isFinite(n) && n >= 0.01 && n <= 100) ||
    !Number.isFinite(l.opacity) ||
    l.opacity < 0 ||
    l.opacity > 1
  )
    throw Error("Invalid fit. Check position, angle and scale (0.01–100).");
}

export function validate(p) {
  function require(ok) {
    if (!ok) throw Error("Invalid studio project.");
  }
  const label = (s) =>
    typeof s === "string" && s.trim().length && s.length <= 255;
  const point = (o) =>
    o && [o.x, o.y].every((n) => Number.isFinite(n) && Math.abs(n) <= 1e6);
  function raster(o) {
    require(
      o &&
        label(o.name) &&
        typeof o.src === "string" &&
        /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(o.src),
    );
    const bytes = atob(o.src.slice(22, 54));
    const view = new DataView(
      Uint8Array.from(bytes, (c) => c.charCodeAt(0)).buffer,
    );
    for (const [key, offset] of [
      ["width", 16],
      ["height", 20],
    ])
      require(
        o[key] === view.getUint32(offset) && o[key] > 0 && o[key] <= 8192,
      );
  }
  require(
    [1, 2].includes(p?.version) &&
      Array.isArray(p.layers) &&
      Array.isArray(p.points),
  );
  raster(p.doll);
  const names = new Set();
  for (const m of p.points) {
    require(
      point(m) &&
        label(m.name) &&
        !names.has(m.name) &&
        m.x >= 0 &&
        m.y >= 0 &&
        m.x <= p.doll.width &&
        m.y <= p.doll.height,
    );
    names.add(m.name);
  }
  for (const l of p.layers) {
    raster(l);
    validateFit(l);
    if (l.mesh !== undefined) require(p.version === 2 && validMesh(l, l.mesh));
    if (l.masks !== undefined) {
      require(
        p.version === 2 && Array.isArray(l.masks) && l.masks.length === 3,
      );
      l.masks.forEach((m, i) => {
        if (m === null) return;
        raster(m);
        if (m.whenApproved !== undefined)
          require(i === 0 && typeof m.whenApproved === "string" && /^[a-f0-9]{64}$/.test(m.whenApproved));
        require(
          m.width === l.width &&
            m.height === l.height &&
            typeof m.enabled === "boolean" &&
            typeof m.invert === "boolean" &&
            (i
              ? typeof m.color === "string" && /^#[0-9a-f]{6}$/i.test(m.color)
              : m.color === undefined),
        );
      });
    }
    require(Array.isArray(l.contacts));
    const seen = new Set();
    for (const c of l.contacts) {
      require(
        point(c) &&
          names.has(c.name) &&
          !seen.has(c.name) &&
          c.x >= 0 &&
          c.x <= l.width &&
          c.y >= 0 &&
          c.y <= l.height,
      );
      seen.add(c.name);
    }
    require(
      [l.behind, l.visible, l.locked].every((v) => typeof v === "boolean"),
    );
  }
  if (p.palette !== undefined) {
    const {names, colors, presets, masks} = p.palette;
    require(Array.isArray(names) && names.length && names.length <= 64 &&
      names.every(label) && new Set(names).size === names.length);
    const valid = (values, nullable) => Array.isArray(values) && values.length === names.length &&
      values.every(v => (nullable && v === null) || (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)));
    require(valid(colors,true) && Array.isArray(presets) && presets.length &&
      presets.every(o => label(o.name) && valid(o.colors,true)));
    require(Array.isArray(masks) && masks.length && masks.length <= p.layers.length * names.length);
    const seen = new Set();
    for (const m of masks) {
      raster(m);
      const layers = p.layers.filter(l => l.name === m.name);
      const id = binding(m);
      require(layers.length === 1 && layers[0].width === m.width && layers[0].height === m.height &&
        Number.isInteger(m.channel) && names[m.channel] && Number.isInteger(m.pivot) &&
        m.pivot > 0 && m.pivot < 255 && !seen.has(id));
      seen.add(id);
    }
  }
  if (p.palette?.detached !== undefined) {
    const {masks,detached} = p.palette;
    const ids = new Set(masks.map(binding));
    require(detached && typeof detached === "object" && !Array.isArray(detached));
    for (const [id,value] of Object.entries(detached))
      require(ids.has(id) && (value === null || (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value))));
  }
  validateMap(p);
  return p;
}
