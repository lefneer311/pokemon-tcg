// Per-venue cast in back-to-front order.
export const cast = [
  { id:'gym1-69', name:'Onix', role:'rear' },
  { id:'gym1-40', name:'Graveler', role:'middle' },
  { id:'gym1-2', name:'Rhydon', role:'front' },
];

export const ceruleanCast = [
  { id:'gym1-56', name:'Starmie', role:'rear' },
  { id:'gym1-53', name:'Poliwhirl', role:'middle' },
  { id:'gym1-10', name:'Tentacruel', role:'front' },
];

export const vermilionCast = [
  { id:'gym1-8', name:'Magneton', role:'rear' },
  { id:'gym1-81', name:'Pikachu', role:'middle' },
  { id:'gym1-51', name:'Raticate', role:'front' },
];
export const celadonCast = [
  { id:'gym1-44', name:'Exeggutor', role:'rear' },
  { id:'gym1-46', name:'Gloom', role:'middle' },
  { id:'gym1-5', name:'Vileplume', role:'front' },
];


// A mounted replacement can override each bundled painting independently.
export const ceruleanPaintings = Object.fromEntries(ceruleanCast.map(({id}) => ['entrances-'+id, 'art/entrances/'+id+'.webp']));
export const vermilionPaintings = Object.fromEntries(vermilionCast.map(({id}) => ['entrances-'+id, 'art/entrances/'+id+'.webp']));
export const celadonPaintings = Object.fromEntries(celadonCast.map(({id}) => ['entrances-'+id, 'art/entrances/'+id+'.webp']));
export const pewterPaintings = {
  'entrances-gym1-69':'art/entrances/gym1-69.webp',
  'entrances-gym1-40':'art/entrances/gym1-40.webp',
  'entrances-gym1-2':'art/entrances/gym1-2.webp',
};

export function brockSources(cards, paintings, members=cast) {
  return members.map(({id}) => {
    const painting = paintings['entrances-' + id];
    if (painting) return {url:painting, painting:true};
    const card = cards.find(c=>c.id===id);
    // Only use the player's library for the full-size source layers.
    const url = [card?.imgLarge, card?.img].find(path=>path?.startsWith('/card-art/'));
    return url ? {url, painting:false} : null;
  });
}

export const pewterSupporters = ['hiker', 'climber', 'scout', 'junior', 'sibling'];

export function supporterLayers(panel, cls, fans) {
  const group = document.createElement('div');
  group.className = cls + ' supporters';
  group.dataset.count = fans.length;
  for (const [index, {role, url}] of fans.entries()) {
    const portrait = new Image();
    portrait.alt = '';
    portrait.dataset.role = role;
    portrait.style.setProperty('--reveal-delay', index * 125 + 'ms');
    portrait.onerror = () => { portrait.style.visibility = 'hidden'; };
    portrait.src = url;
    group.append(portrait);
  }
  panel.append(group);
}

export function pewterScene(art, sources, failed, members=cast) {
  const pool = members === ceruleanCast;
  const electric = members === vermilionCast;
  const garden = members === celadonCast;
  const panel = document.createElement('section');
  panel.className = 'pewter';
  if (pool) panel.dataset.pool = '';
  if (electric) panel.dataset.electric = '';
  if (garden) panel.dataset.garden = '';
  panel.innerHTML = `
    <div class="pw-light"></div>
    <div class="pw-caption">
      <div><small>${garden ? 'Celadon' : electric ? 'Vermilion' : pool ? 'Cerulean' : 'Pewter'} City Gym</small><strong>${garden ? 'Erika' : electric ? 'Lt. Surge' : pool ? 'Misty' : 'Brock'}</strong></div>
    </div>
    ${members.length ? `<div class="pw-roster">${members.map(m=>m.name).reverse().join(' <b>✦</b> ')}</div>` : ''}`;
  function image(parent, cls, path, alt='') {
    const img = new Image();
    img.className = cls;
    img.alt = alt;
    img.onerror = () => { img.remove(); failed?.(alt || cls); };
    img.src = path;
    parent.append(img);
  }
  image(panel,'pw-venue',art.background);
  supporterLayers(panel, 'pw-fans', art.fans);
  image(panel,'pw-leader',art.trainer);
  if (members === cast && sources.some(s=>s?.painting)) image(panel,'pw-ledge','art/entrances/pewter-rock.webp');
  if (art.billing) {
    const [venue,,accent] = art.billing;
    panel.dataset.league = art.title;
    panel.style.setProperty('--accent', accent);
    panel.querySelector('small').textContent = venue;
    panel.querySelector('strong').textContent = art.title.replace(/^Champion /,'');
  }
  if (art.badge) image(panel.querySelector('.pw-caption'),'pw-badge',art.badge);
  members.forEach(({name,role},i)=>{
    const layer = document.createElement('div');
    layer.className = 'pw-member pw-' + role;
    panel.append(layer);
    const src = sources[i];
    if (!src) {
      layer.classList.add('pw-guide');
      layer.textContent = name;
    } else if (src.painting) {
      image(layer,'pw-cutout',src.url,name);
    } else {
      const window = document.createElement('div');
      window.className = 'pw-window';
      layer.append(window);
      image(window,'pw-card',src.url,name);
    }
  });
  return panel;
}
