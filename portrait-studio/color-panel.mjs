import {binding, linked, pigment, hex, rgb, tint, link, resetPiece, presetColors} from "./colors.mjs";
const el = id => document.getElementById(id);
export function showColors(p,set) {
  if (!el("palette")) el("colorPanel").innerHTML = `        <fieldset id="palette" hidden>
          <legend>Material colors</legend>
          <label>Palette<select id="preset"></select></label>
          <label>Component and material<select id="piece"></select></label>
          <label id="linkRow"><input id="linkColor" type="checkbox"> <span></span></label>
          <div id="colorState"></div>
          <div class="row">
            <input type="color" id="swatch" aria-label="Color picker">
            <input id="hexColor" aria-label="Hex color" placeholder="#RRGGBB" maxlength="7" autocomplete="off">
          </div>
          <div class="row">
            <label>R<input id="red" type="number" min="0" max="255"></label>
            <label>G<input id="green" type="number" min="0" max="255"></label>
            <label>B<input id="blue" type="number" min="0" max="255"></label>
          </div>
          <button id="applyColor" class="primary">Apply color</button>
          <div class="row">
            <button id="resetPiece">Reset piece</button>
            <button id="resetColors">Reset all</button>
          </div>
        </fieldset>
`;
  el("palette").hidden = !p;
  if (!p) return;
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
  piece.onchange = () => showColors(p,set);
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
    catch (error) { el("colorState").textContent = error.message; }
  };
  el("resetPiece").disabled = current === null;
  el("resetPiece").onclick = () => set(resetPiece(p,m));
  el("resetColors").onclick = () => set({...p, colors:options[0].colors, detached:{}});
}
