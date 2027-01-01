// Shared between the fitting desk and the offline library command.
export async function digest(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}

export function registration(p) {
  return { doll: p.doll, points: p.points, paths: p.paths ?? [] };
}
export async function stamp(p, id) {
  if (!p.points.length || !p.paths?.length)
    throw Error("Map the doll and contours before freezing");
  return { id, sha256: await digest({ id, ...registration(p) }) };
}
export async function seal(layer, template, record) {
  const { visible, approval, ...fixed } = layer;
  return { ...record, sha256: await digest({ template, record, fixed }) };
}
export async function verify(p) {
  if (p.palette) {
    const owners = new Map();
    for (const m of p.palette.masks) {
      if (!owners.has(m.name)) owners.set(m.name,await digest(p.layers.find(l => l.name === m.name).src));
      if (owners.get(m.name) !== m.owner) throw Error("Changed material source " + m.name);
    }
  }
  if (p.template) {
    const { id, sha256 } = p.template;
    if (!id || sha256 !== (await stamp(p, id)).sha256)
      throw Error("Changed template registration");
  }
  for (const layer of p.layers) {
    if (!layer.approval) continue;
    const { sha256, ...record } = layer.approval;
    if (
      !layer.locked ||
      !p.template ||
      sha256 !== (await seal(layer, p.template, record)).sha256
    )
      throw Error("Changed approved revision " + layer.name);
  }
  return p;
}
