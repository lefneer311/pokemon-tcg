import sys, shutil,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'))
 t=b.new_page()
 t.set_default_timeout(90000)
 t.on('pageerror',lambda e:print(e,flush=True))
 t.on('console',lambda e:print(e.text[:150],flush=True) if e.type=='error' else None)
 requests=[]
 t.on('request',lambda r:requests.append(r.url))
 t.goto(sys.argv[1].rstrip('/')+'/studio')
 def hit(name):t.get_by_role('button',name=name,exact=True).first.click()
 def ready(name):
  t.wait_for_function('n=>document.querySelector("#status").innerText.startsWith(n+" ")',arg=name)
 def check(name):
  data=base64.b64decode(t.locator('canvas').evaluate("c=>c.toDataURL().split(',')[1]"))
  if name:assert data==(Path(sys.argv[2])/'assets'/(name+'.png')).read_bytes(),name
  print(name,len(data),flush=True)
 ready('Noa')
 assert not any(u.endswith('ren.json') for u in requests)
 check('atelier/sunrise')
 for name,f in [('Sol','sol/sun'),('Ren','ren5/woodland'),('Relaxed',None),('Lark',None),('Sol','sol/sun')]:
  hit(name);ready(name);check(f)
 hit('Hair');hit('Fade');hit('Save look')
 t.reload();ready('Noa');hit('Sol');ready('Sol');hit('Hair')
 assert t.get_by_role('button',name='Fade',exact=True).get_attribute('aria-pressed')=='true'
 hit('Reset');check('sol/sun')
 with t.expect_download() as d:hit('Download PNG ↓')
 assert d.value.path().read_bytes()==(Path(sys.argv[2])/'assets/sol/sun.png').read_bytes()
 t.set_viewport_size(dict(width=390,height=844))
 assert t.evaluate('document.documentElement.scrollWidth<=390')
 b.close()
