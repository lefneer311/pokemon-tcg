import {applyMask, deform} from "./effects.mjs";
import {pigment} from "./colors.mjs";
import {matrix} from "./geometry.mjs";
export const images = new WeakMap();
export async function decode(raster) {
  const img = new Image();
  img.src = raster.src;
  await img.decode();
  if (img.naturalWidth !== raster.width || img.naturalHeight !== raster.height)
    throw Error("PNG dimensions changed.");
  images.set(raster, img);
}

const cache = new WeakMap();
function surface(l, cutActive, palette) {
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

export function paintLayer(ctx,layer,doll,active,palette) {
  ctx.save();
  if (layer !== doll) {
    ctx.setTransform(...matrix(layer));
    ctx.globalAlpha = layer.opacity;
  }
  ctx.drawImage(layer === doll ? images.get(layer) :
    surface(layer, active.has(layer.masks?.[0]?.whenApproved),palette),0,0);
  ctx.restore();
}
