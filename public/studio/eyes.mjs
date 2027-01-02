// Registered eye pairs share size, with opposite clockwise rotations so
// "raised" means the outer corner rises on both sides of the portrait.
export const sizes = [90, 100, 110];
export const tilts = [-5, 0, 10, 15];
export const sizeNames = {90:"Small", 100:"Medium", 110:"Large"};
export const tiltNames = {"-5":"Lowered", 0:"Natural", 10:"Raised", 15:"High"};

export function eyePair(p) {
  if (!p?.template) return;
  const pair = [];
  for (const side of ["L", "R"]) {
    const name = "Pupil " + side;
    const matches = p.layers.filter(l => l.contacts.some(c => c.name === name));
    if (matches.length !== 1) return;
    const l = matches[0];
    const point = p.points.find(q => q.name === name);
    const pupil = l.contacts.find(c => c.name === name);
    if (!point || pupil.x !== point.x || pupil.y !== point.y ||
        l.width !== p.doll.width || l.height !== p.doll.height ||
        l.mesh || l.locked || l.approval || l.behind || l.x !== l.px ||
        l.y !== l.py || l.sx !== l.sy || pair.some(e => e.layer === l)) return;
    if ((l.angle || l.sx !== 1) && (l.px !== point.x || l.py !== point.y)) return;
    pair.push({ layer: l, pupil });
  }
  return pair;
}

export function eyeFit(pair, size, tilt) {
  if (!pair || !sizes.includes(size) || !tilts.includes(tilt))
    throw Error("Choose a registered eye pair and a fixed size and tilt.");
  return pair.map(({ pupil: { x, y } }, i) => ({
    x, y, px: x, py: y, sx: size / 100, sy: size / 100,
    angle: i && tilt ? -tilt : tilt,
  }));
}

export function applyEyes(p, size, tilt) {
  const pair = eyePair(p);
  const fit = eyeFit(pair, size, tilt);
  const layers = p.layers.slice();
  for (const [i, { layer, pupil }] of pair.entries()) {
    const next = { ...layer, ...fit[i] };
    // Moving corners are deliberately not fixed contacts. Keep their
    // original coordinates for the return to the unmodified pose.
    if (size === 100 && !tilt) {
      next.contacts = layer.eyeContacts ?? layer.contacts;
      delete next.eyeContacts;
    } else {
      next.eyeContacts = layer.eyeContacts ?? layer.contacts;
      next.contacts = [pupil];
    }
    layers[layers.indexOf(layer)] = next;
  }
  return { ...p, layers };
}
