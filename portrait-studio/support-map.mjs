// New template admission only. Existing signatures retain their original map.
export function requireSupportMap({points, paths = []}) {
  const errors = [];
  const anchors = new Map(points.map(p => [p.name,p]));
  const names = ["Neck turn", "Trapezius", "Shoulder slope", "Clavicle hollow",
    "Clavicle crossing", "Clavicle", "Chest plane", "Lower chest"];
  for (const side of ["L","R"]) {
    const seen = new Set();
    for (const name of names) {
      const key = name+" "+side;
      const p = anchors.get(key);
      if (!p) errors.push("Missing "+key);
      else {
        const position = p.x+","+p.y;
        if (seen.has(position)) errors.push("Coincident support point "+key);
        seen.add(position);
      }
    }
    for (const [name,from,to] of [
      ["Clavicle inner","Clavicle hollow","Clavicle crossing"],
      ["Clavicle outer","Clavicle crossing","Clavicle"],
    ]) {
      const key = name+" "+side;
      const curve = paths.find(p => p.name === key && p.kind === "curve");
      if (!curve) {
        errors.push("Missing curve "+key);
        continue;
      }
      for (const [index,label] of [[0,from],[2,to]]) {
        const target = anchors.get(label+" "+side);
        const v = curve.vertices[index];
        if (target && Math.hypot(v.x-target.x,v.y-target.y)>1)
          errors.push(key+" must meet "+target.name+" within one pixel");
      }
    }
  }
  if (errors.length) throw Error("Gate 02 support map (FIT.md)\n"+errors.join("\n"));
}
