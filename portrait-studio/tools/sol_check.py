"""Probe the live Sol renderer without the wardrobe, other hair or scenery."""
import base64
from pathlib import Path
import shutil
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PROBE = """async () => {
  const {paintOption} = await import('./atelier-fit.mjs');
  const sheets = [];
  for (const i of [10,11,12]) {
    const image = sheets[i] = new Image();
    image.src = 'sheet'+i+'.png';
    await image.decode();
  }
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1254;
  const g = canvas.getContext('2d',{willReadFrequently:true});
  const paint = (role,s) => {
    if (!paintOption(g,sheets,role,s,[],sheets[10],()=>{},true))
      throw Error(role);
  };
  let count = 0;
  for (let eyes=0;eyes<4;eyes++) for (const size of [90,100,110]) for (const tilt of [-5,0,10,15]) {
    g.clearRect(0,0,1254,1254);
    const s={eyes,size,tilt,brows:eyes};
    for (const [side,x] of [['l',504],['r',712]]) {
      paint('eye-'+side,s);
      paint('brow-'+side,s);
      const a=g.getImageData(x-65,400,130,120).data;
      let sum=0,n=0;
      for(let i=0;i<a.length;i+=4){
        if(a[i+3]>180 && a[i+1]>a[i]+5 && a[i+1]>a[i+2]+8){
          n++; sum+=i/4%130;
        }
      }
      if(n<120 || Math.abs(sum/n-65)>10) throw Error(JSON.stringify({s,side,n,center:sum/n}));
    }
    count++;
  }
  for(let front=0;front<4;front++){
    g.clearRect(0,0,1254,1254);
    paint('crown',{front});
    for(const x of [365,843]){
      const a=g.getImageData(x,339,10,28).data;
      let missing=0;
      for(let i=3;i<a.length;i+=4) if(a[i]<128)missing++;
      if(missing>28) throw Error(JSON.stringify({front,x,missing}));
    }
  }
  g.clearRect(0,0,1254,1254);
  g.drawImage(sheets[10],0,0);
  for(const role of ['eye-l','eye-r','brow-l','brow-r','nose','mouth']){
    paint(role,{eyes:0,brows:0,nose:0,lips:0,size:100,tilt:0});
  }
  return [count,canvas.toDataURL().split(',')[1]];
}"""

if __name__ == "__main__":
    server = subprocess.Popen(["node", "serve.mjs", "0"], cwd=ROOT,
                              stdout=subprocess.PIPE, text=True)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=shutil.which("chromium"))
            page = browser.new_page()
            page.goto(server.stdout.readline().strip() + "atelier.css")
            count, face = page.evaluate(PROBE)
            if len(sys.argv) == 2:
                Path(sys.argv[1]).write_bytes(base64.b64decode(face))
            print(count, "eye pairs and four isolated crowns passed")
            browser.close()
    finally:
        server.terminate()
        server.wait()
