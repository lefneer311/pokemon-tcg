// Four cells per axis. The perimeter stays fixed so the inverse is unique.
export function grid({ width, height }) {
  return Array.from({ length: 25 }, (_, i) => ({
    x: ((i % 5) * width) / 4,
    y: (Math.floor(i / 5) * height) / 4,
  }));
}
export const interior = (i) => i > 4 && i < 20 && i % 5 !== 0 && i % 5 !== 4;
export const faces = [];
for (let i = 0; i < 20; i++)
  if (i % 5 !== 4) faces.push([i, i + 1, i + 6], [i, i + 6, i + 5]);
const area = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
export function validMesh(l, m) {
  return (
    Array.isArray(m) &&
    m.length === 25 &&
    grid(l).every((p, i) => {
      const q = m[i];
      return (
        q &&
        Number.isFinite(q.x) &&
        Number.isFinite(q.y) &&
        (interior(i)
          ? q.x > 0 && q.x < l.width && q.y > 0 && q.y < l.height
          : q.x === p.x && q.y === p.y)
      );
    }) &&
    faces.every(
      ([i, j, k]) => area(m[i], m[j], m[k]) > (l.width * l.height) / 1600,
    )
  );
}
// Barycentric coordinates shared by hit testing and inverse texture sampling.
function triangle(from, to, [i, j, k]) {
  const a = from[i],
    b = from[j],
    c = from[k],
    d = area(a, b, c);
  const u = to[i],
    v = to[j],
    w = to[k];
  return (x, y) => {
    const s = ((x - a.x) * (c.y - a.y) - (y - a.y) * (c.x - a.x)) / d;
    const t = ((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x)) / d;
    if (s < -1e-9 || t < -1e-9 || s + t > 1 + 1e-9) return;
    return {
      x: u.x + s * (v.x - u.x) + t * (w.x - u.x),
      y: u.y + s * (v.y - u.y) + t * (w.y - u.y),
    };
  };
}
export function warp(l, p, inverse = false) {
  if (!l.mesh) return p;
  const base = grid(l);
  for (const f of faces) {
    const q = triangle(
      inverse ? l.mesh : base,
      inverse ? base : l.mesh,
      f,
    )(p.x, p.y);
    if (q)
      return {
        x: Math.min(l.width, Math.max(0, q.x)),
        y: Math.min(l.height, Math.max(0, q.y)),
      };
  }
  return p;
}
export function deform(l, data) {
  const { width, height, mesh } = l;
  const out = new Uint8ClampedArray(data),
    base = grid(l);
  // Keep transparent RGB canonical even for untouched cells.
  for (let i = 3; i < out.length; i += 4)
    if (!out[i]) out[i - 3] = out[i - 2] = out[i - 1] = 0;
  for (const f of faces) {
    // Unmoved triangles already contain the exact unresampled source.
    if (f.every((i) => mesh[i].x === base[i].x && mesh[i].y === base[i].y))
      continue;
    const map = triangle(mesh, base, f);
    const xs = f.map((i) => mesh[i].x),
      ys = f.map((i) => mesh[i].y);
    const right = Math.ceil(Math.max(...xs)),
      bottom = Math.ceil(Math.max(...ys)),
      left = Math.floor(Math.min(...xs));
    for (let y = Math.floor(Math.min(...ys)); y < bottom; y++)
      for (let x = left; x < right; x++) {
        const p = map(x + 0.5, y + 0.5);
        if (!p) continue;
        // Interpolate premultiplied colors to avoid halos around transparent edges.
        const X = Math.max(0, Math.min(width - 1, p.x - 0.5)),
          Y = Math.max(0, Math.min(height - 1, p.y - 0.5));
        const a = Math.floor(X),
          b = Math.floor(Y),
          dx = X - a,
          dy = Y - b;
        let alpha = 0,
          r = 0,
          g = 0,
          blue = 0;
        for (let n = 0; n < 4; n++) {
          const idx =
            4 *
            (Math.min(height - 1, b + (n >> 1)) * width +
              Math.min(width - 1, a + (n & 1)));
          const weight =
            data[idx + 3] * (n & 1 ? dx : 1 - dx) * (n & 2 ? dy : 1 - dy);
          alpha += weight;
          r += weight * data[idx];
          g += weight * data[idx + 1];
          blue += weight * data[idx + 2];
        }
        const i = 4 * (y * width + x);
        if (!alpha) out.fill(0, i, i + 4);
        if (alpha) {
          out[i] = r / alpha;
          out[i + 1] = g / alpha;
          out[i + 2] = blue / alpha;
          out[i + 3] = alpha;
        }
      }
  }
  return out;
}
const luminance = (d, i) =>
  (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
export function applyMask(data, mask, { invert, color }, pivot) {
  const rgb = color
    ?.slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  for (let i = 0; i < data.length; i += 4) {
    let w = (luminance(mask, i) * mask[i + 3]) / 255;
    if (invert) w = 1 - w;
    if (!rgb) {
      data[i + 3] *= w;
      continue;
    }
    if (!w) continue;
    const t = luminance(data, i);
    const v = t * 255;
    // Material pivots are sampled in the source pigment. Retain some of its
    // value contrast and limit highlight gain on very light source fabrics.
    const low = pivot && v < pivot ? (v / pivot) ** 0.82 : 0;
    for (let c = 0; c < 3; c++) {
      let dye;
      if (pivot) {
        const mid = 0.85 * rgb[c] + 0.15 * pivot;
        dye = v < pivot ? mid * low
          : mid + (v - pivot) * (255 - mid) / Math.max(115, 255 - pivot);
      } else {
        dye = t < 0.5 ? 2 * t * rgb[c] : rgb[c] + (2 * t - 1) * (255 - rgb[c]);
      }
      data[i + c] += w * (dye - data[i + c]);
    }
  }
}
