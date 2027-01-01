// No project metadata, diagnostics or generation history before judgment.
const form = document.querySelector("form");
const status = document.querySelector('[role="status"]');
const candidates = [
  {name:"Lark R1", url:"/review-original.png"},
  {name:"Lark R2", url:"/review-study.png"}
];
if (crypto.getRandomValues(new Uint8Array(1))[0]&1) candidates.reverse();

async function present({url}, i) {
  const figure=document.createElement("figure");
  const label=String.fromCharCode(65+i);
  figure.innerHTML='<figcaption>Portrait '+label+'<button>Actual size</button></figcaption><div><img alt="Portrait '+label+'"></div>';
  document.querySelector("section").append(figure);
  const image=figure.querySelector("img");
  image.src=url;
  await image.decode();
  const button=figure.querySelector("button");
  button.onclick=()=>{
    button.textContent=image.classList.toggle("native")?"Fit width":"Actual size";
  };
}

try {
  await Promise.all(candidates.map(present));
  status.textContent="";
  form.querySelector("button").disabled=false;
  form.onsubmit=event=>{
    event.preventDefault();
    const {choice,notes}=Object.fromEntries(new FormData(form));
    if(notes.trim().length<5){
      status.textContent="Please describe your observation.";
      return;
    }
    const versions=candidates.map(c=>c.name);
    const result={versions,choice,notes,recorded:new Date().toISOString()};
    const link=document.querySelector("a");
    link.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
    link.hidden=false;
    for(const field of form.elements)field.disabled=true;
    status.textContent="A was "+versions[0]+". B was "+versions[1]+". Your assessment stays in this tab until downloaded.";
  };
} catch {
  status.textContent="Could not load both portraits. Reload to retry.";
}
