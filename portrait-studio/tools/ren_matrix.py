"""Run from portrait-studio to regenerate Ren thumbnail evidence in Chromium."""
from playwright.sync_api import sync_playwright
import shutil,subprocess
from pathlib import Path
d=Path('assets/ren')
s=subprocess.Popen(['node','serve.mjs','0'],stdout=subprocess.PIPE,text=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=shutil.which('chromium'))
  t=b.new_page(viewport={'width':1500,'height':1080})
  t.on('pageerror',lambda e:print(e,flush=True))
  t.set_default_timeout(90000)
  t.goto(s.stdout.readline().strip()+'atelier.html')
  import base64,json
  result=t.evaluate("""async()=>{
   const {renEquipped,outfits}=await import('/choices.mjs')
   const {applyEyes,sizes,tilts}=await import('/eyes.mjs')
   const {decode,images,paintLayer}=await import('/layer-paint.mjs')
   const p=await(await fetch('/ren.json')).json()
   const canvas=(width,height)=>{let c=document.createElement('canvas');c.width=width;c.height=height;return c.getContext('2d',{willReadFrequently:true})}
   const all=[...p.layers.filter(l=>l.behind),p.doll,...p.layers.filter(l=>!l.behind)]
   for(const l of all)await decode(l)
   const role=l=>l===p.doll?'skin':l.name.split('.')[2]
   const rgb=canvas(1254,1254),small=canvas(84,84),sheet=canvas(84*24,84*64),crops=canvas(580*4,225*6)
   const cached=new Map(),hashes=[]
   const save=c=>c.canvas.toDataURL().split(',')[1]
   for(const [i,size] of sizes.entries())for(const [j,tilt] of tilts.entries()){
    const fit=applyEyes(p,size,tilt)
    for(const l of all){
      let key=role(l)
      if(cached.has(key)&&!key.startsWith('eye-'))continue
      let layer=l===p.doll?l:fit.layers[p.layers.indexOf(l)]
      images.set(layer,images.get(l))
      rgb.clearRect(0,0,1254,1254)
      paintLayer(rgb,layer,p.doll,new Set(),p.palette)
      const m=canvas(84,84)
      m.drawImage(rgb.canvas,0,0,84,84)
      cached.set(key,m.canvas)
    }
    let n=0
    for(const lips of [0,1]){
     let ids=renEquipped({lips,outfit:"shirt",glasses:!lips})
     rgb.clearRect(0,0,1254,1254)
     for(const l of all)if(l===p.doll||ids.has(role(l)))paintLayer(rgb,l===p.doll?l:fit.layers[p.layers.indexOf(l)],p.doll,new Set(),p.palette)
     crops.drawImage(rgb.canvas,320,320,580,225,j*580,(i+lips*3)*225,580,225)
     for(let mask=0;mask<32;mask++)for(const outfit of outfits)for(const front of [0,1]){
      const flags=Object.fromEntries(["glasses","chain","left","right","pin"].map((k,b)=>[k,!!(mask&(1<<b))]))
      for(const back of [0,1,2]){
      const ids=renEquipped({lips,outfit,front,back,...flags})
      small.clearRect(0,0,84,84)
      for(const l of all)if(l===p.doll||ids.has(role(l)))small.drawImage(cached.get(role(l)),0,0)
      let data=small.getImageData(0,0,84,84).data,h=2166136261
      if(data[(42*84+42)*4+3]<250)throw Error("missing face")
      for(let x=0;x<data.length;x++)h=Math.imul(h^data[x],16777619)
      hashes.push(h>>>0)
      {if(i===1&&j===1)sheet.drawImage(small.canvas,n%24*84,Math.floor(n/24)*84)
      n++}
      }
     }
    }
   }
   return [save(sheet),save(crops),hashes]
  }""")
  for name,raw in zip(['matrix','eyes'],result):
   (d/(name+'.png')).write_bytes(base64.b64decode(raw))
  print(len(result[2]),len(set(result[2])))
  (d/'matrix.json').write_text(json.dumps(dict(order=['size','tilt','expression','toggleMask','outfit','front','back'],side=84,hashes=result[2])))
  b.close()
finally:s.terminate();s.wait()
