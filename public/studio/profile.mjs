// All geometry stays on the doll grid. Rectangles are half-open pixel runs.
export function runs(shape, { width, height }) {
  const { kind, vertices: v } = shape;
  if (
    typeof shape.name !== "string" ||
    !shape.name.trim() ||
    shape.name.length > 64 ||
    !["curve", "polygon"].includes(kind) ||
    !Array.isArray(v) ||
    v.length < 3 ||
    v.length > 128 ||
    v.some(
      (p) =>
        !p ||
        !Number.isFinite(p.x) ||
        !Number.isFinite(p.y) ||
        p.x < 0 ||
        p.y < 0 ||
        p.x > width ||
        p.y > height,
    )
  )
    throw Error("Enter a name and at least three points inside the doll.");
  if (new Set(v.map((p) => p.x + "," + p.y)).size !== v.length)
    throw Error("Use distinct vertices.");
  const rows = [];
  if (kind === "curve") {
    if (v.length !== 3) throw Error("Choose start, control and end points.");
    const [a, b, c] = v;
    const length = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    const steps = Math.ceil(4 * (length(a, b) + length(b, c)));
    const pixels = new Set();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        s = 1 - t;
      const at = (k) =>
        Math.floor(s * s * a[k] + 2 * s * t * b[k] + t * t * c[k]);
      const x = Math.min(width - 1, at("x")),
        y = Math.min(height - 1, at("y"));
      pixels.add(y * width + x);
    }
    for (const id of [...pixels].sort((a, b) => a - b)) {
      const x = id % width,
        y = Math.floor(id / width),
        last = rows.at(-1);
      if (last && last[1] === y && last[0] + last[2] === x) last[2]++;
      else rows.push([x, y, 1, 1]);
    }
  } else {
    const edges = v.map((p, i) => [p, v[(i + 1) % v.length]]);
    const side = (a, b, p) =>
      (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
    for (const [i, [a, b]] of edges.entries())
      for (const [c, d] of edges.slice(i + 1)) {
        if (b === c || d === a) continue;
        const apart = (k) =>
          Math.max(a[k], b[k]) < Math.min(c[k], d[k]) ||
          Math.max(c[k], d[k]) < Math.min(a[k], b[k]);
        if (
          !apart("x") &&
          !apart("y") &&
          side(a, b, c) * side(a, b, d) <= 0 &&
          side(c, d, a) * side(c, d, b) <= 0
        )
          throw Error("Polygon edges cannot cross.");
      }
    // Even-odd fill at pixel centers, including left and excluding right.
    for (let y = 0; y < height; y++) {
      const scan = y + 0.5,
        xs = [];
      for (const [a, b] of edges)
        if (a.y > scan !== b.y > scan)
          xs.push(
            Math.ceil(a.x + ((scan - a.y) * (b.x - a.x)) / (b.y - a.y) - 0.5),
          );
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length; i += 2)
        if (xs[i + 1] > xs[i])
          rows.push([Math.max(0, xs[i]), y, xs[i + 1] - xs[i], 1]);
    }
  }
  if (!rows.length) throw Error("Shape contains no pixel centers.");
  return rows;
}

export function validateMap(p) {
  const names = new Set();
  if (!Array.isArray(p.paths ?? [])) throw Error("Invalid map");
  for (const shape of p.paths ?? []) {
    runs(shape, p.doll);
    if (names.has(shape.name)) throw Error("Duplicate path");
    names.add(shape.name);
  }
  for (const l of p.layers) {
    const used = new Set();
    if (!Array.isArray(l.rules ?? [])) throw Error("Invalid rules");
    for (const { name, lo, hi } of l.rules ?? []) {
      if (
        !names.has(name) ||
        used.has(name) ||
        ![lo, hi].every(Number.isInteger) ||
        lo < 0 ||
        hi > 255 ||
        lo > hi
      )
        throw Error("Invalid alpha rule");
      used.add(name);
    }
    for (const c of l.contacts)
      if (c.limit !== undefined && (!Number.isFinite(c.limit) || c.limit < 0))
        throw Error("Invalid contact limit");
  }
}
export function regions(p, l) {
  return (l.rules ?? []).flatMap(({ name, lo, hi }) =>
    runs(
      p.paths.find((s) => s.name === name),
      p.doll,
    ).map((row) => [...row, lo, hi]),
  );
}
export async function profile(p) {
  validateMap(p);
  if (
    !p.layers.length ||
    new Set(p.layers.map((l) => l.name)).size !== p.layers.length
  )
    throw Error("Use unique component names.");
  const layers = p.layers.map((l) => {
    if (!l.contacts.length || !l.rules?.length)
      throw Error(l.name + " needs contacts and a region or curve.");
    return {
      name: l.name,
      behind: l.behind,
      visible: l.visible,
      limits_px: Object.fromEntries(
        l.contacts.map((c) => [c.name, c.limit ?? 1]),
      ),
      regions: regions(p, l),
    };
  });
  const bytes = Uint8Array.from(atob(p.doll.src.split(",")[1]), (c) =>
    c.charCodeAt(0),
  );
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return {
    doll_sha256: Array.from(new Uint8Array(hash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join(""),
    points: p.points,
    layers,
  };
}
