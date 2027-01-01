"""Exercise the real offline UI. All inputs are ephemeral solid pixel buffers."""
import json
import os
import tempfile
import shutil
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def run(p, url):
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    assert page.request.get(url + "assets.json").status == 404
    page.set_default_timeout(4000)

    def upload(button, name, data, mime="image/png"):
        with page.expect_file_chooser() as picker:
            page.click("#" + button)
        picker.value.set_files({"name": name, "mimeType": mime, "buffer": data})
        page.locator("main:not([inert])").wait_for()

    def solid(color, size):
        return bytes(page.evaluate("""async ([color,n])=>{
          const c=document.createElement('canvas'); c.width=c.height=n;
          const g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,n,n);
          return [...new Uint8Array(await (await new Promise(r=>c.toBlob(r))).arrayBuffer())];
        }""", [color, size]))

    def download(button):
        with page.expect_download() as result:
            page.click("#" + button)
        return result.value.path().read_bytes()

    def click(x, y):
        box = page.locator("canvas").bounding_box()
        page.mouse.click(box["x"] + x*box["width"]/100, box["y"] + y*box["height"]/100)

    def pixel():
        return page.evaluate("Array.from(document.querySelector('canvas').getContext('2d').getImageData(50,50,1,1).data)")

    upload("start", "base.png", solid("red", 100))
    assert page.is_disabled("#angle")
    for name, x, y in [("A", 50, 30), ("B", 50, 70)]:
        page.fill("#pointName", name)
        page.click("#mark button")
        click(x, y)
    upload("add", "draft.png", solid("blue", 100))
    page.select_option("#b", "B")
    page.click("#align")
    click(30, 50)
    click(70, 50)
    assert abs(float(page.input_value("#angle"))-90)<1
    page.uncheck("#guides")
    assert pixel()==[0, 0, 255, 255]
    page.check("#behind")
    assert pixel()==[255, 0, 0, 255]
    page.click("#undo")
    assert pixel()==[0, 0, 255, 255]
    page.click("#redo")
    assert pixel()==[255, 0, 0, 255]
    page.click("#undo")
    page.click("#lock")
    assert page.is_disabled("#angle")
    page.click("#lock")
    upload("replace", "reload.png", solid("lime", 100))
    assert pixel()==[0, 255, 0, 255]
    upload("add", "second.png", solid("blue", 100))
    assert pixel()==[0, 0, 255, 255]
    page.click("#back")
    assert pixel()==[0, 255, 0, 255]
    page.click("#up")
    assert pixel()==[0, 0, 255, 255]
    page.click("#remove")
    assert pixel()==[0, 255, 0, 255]
    box = page.locator("canvas").bounding_box()
    x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    before = float(page.input_value("#x"))
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + box["width"]/10, y, steps=4)
    page.mouse.up()
    assert abs(float(page.input_value("#x")) - before - 10) < .5
    page.click("#undo")
    assert float(page.input_value("#x")) == before
    page.select_option("#mode","Doll only")
    assert pixel()==[255, 0, 0, 255]
    page.select_option("#mode","Assembly")
    image=download("export")
    page.check("#guides")
    assert download("export")==image
    saved=download("save")
    data=json.loads(saved)
    assert len(data["points"])==2 and len(data["layers"])==1
    assert "angle" not in data["doll"]
    if python := os.environ.get("STUDIO_PYTHON"):
        with tempfile.TemporaryDirectory() as directory:
            project = Path(directory) / "test.json"
            for offset in (0, 3):
                sample = json.loads(saved)
                sample["layers"][0]["x"] += offset
                project.write_text(json.dumps(sample))
                result = subprocess.check_output([python, ROOT / "tools/measure_contacts.py", project])
                report = json.loads(result)["layers"][0]
                assert set(report["errors_px"]) == {"A", "B"}
                assert abs(report["max_px"] - offset) < 1e-6
    upload("open","project.json",saved,"application/json")
    assert download("export")==image
    data["layers"][0]["sx"]=0
    upload("open","bad.json",json.dumps(data).encode(),"application/json")
    assert "Could not load" in page.inner_text("#status")
    assert download("export")==image
    assert not errors, errors
    browser.close()


if __name__ == "__main__":
    server=subprocess.Popen(["node", "serve.mjs", "0"],cwd=ROOT,stdout=subprocess.PIPE,text=True)
    try:
        with sync_playwright() as playwright:
            run(playwright,server.stdout.readline().strip())
        print("Browser checks passed")
    finally:
        server.terminate()
        server.wait()
