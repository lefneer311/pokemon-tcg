// A missing override follows the channel. An explicit null uses original paint.
export const binding = m => JSON.stringify([m.name,m.channel]);
export const linked = (p,m) => !Object.hasOwn(p.detached ?? {},binding(m));
export const pigment = (p,m) => linked(p,m) ? p.colors[m.channel] : p.detached[binding(m)];

export function hex(text) {
  const match = /^#?([0-9a-f]{6})$/i.exec(text.trim());
  if (!match) throw Error("Enter six hex digits.");
  return "#"+match[1].toLowerCase();
}

export function rgb(parts) {
  if (parts.length !== 3 || parts.some(v => !/^\d{1,3}$/.test(String(v)) || +v > 255))
    throw Error("Use whole numbers from 0 to 255.");
  return "#"+parts.map(v => Number(v).toString(16).padStart(2,"0")).join("");
}

export function link(p,m,on) {
  const detached = {...p.detached};
  if (on) delete detached[binding(m)];
  else detached[binding(m)] = pigment(p,m);
  return {...p,detached};
}

export function tint(p,m,color) {
  const value = color === null ? null : hex(color);
  if (linked(p,m)) return {...p,colors:p.colors.with(m.channel,value)};
  return {...p,detached:{...p.detached,[binding(m)]:value}};
}

export function resetPiece(p,m) {
  const shared = p.masks.some(other => other !== m && other.channel === m.channel);
  return tint(shared ? link(p,m,false) : p,m,null);
}

export function presetColors(p,colors) {
  // A preset replaces all colors while preserving the user's link choices.
  const detached = {};
  for (const m of p.masks)
    if (!linked(p,m)) detached[binding(m)] = colors[m.channel];
  return {...p,colors,detached};
}
