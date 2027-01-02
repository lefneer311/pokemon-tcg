"""Exercise the offline editor with synthetic inputs and the registered player preview."""
import base64
import hashlib
import json
import sys
import os
import tempfile
import shutil
import subprocess
from pathlib import Path
sys.dont_write_bytecode = True
from support_fixture import add_support
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check_eye_labels(page, size, tilt):
    for selector, expected in [(size, ["Small", "Medium", "Large"]),
                               (tilt, ["Lowered", "Natural", "Raised", "High"])]:
        assert page.locator(selector + " option").all_text_contents() == expected


def run(p, url):
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    check_eye_labels(page, "#eyeSize", "#eyeTilt")
    assert page.request.get(url + "assets.json").status == 404
    page.set_default_timeout(20000)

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
    for kind, vertices in [("curve", [(50,30), (75,50), (50,70)]),
                           ("polygon", [(10,10), (30,10), (30,30), (10,30)])]:
        page.fill("#pathName", kind)
        page.click("#" + kind)
        for vertex in vertices:
            click(*vertex)
        page.click("#finish")
        page.click("#cover")
    page.click("#editPath")
    click(10, 10)
    click(15, 15)
    assert abs(json.loads(download("save"))["paths"][1]["vertices"][0]["x"]-15)<0.5
    page.click("#undo")
    page.click("#protect")
    page.click("#inspect")
    assert "alpha 255" in page.inner_text("#report")
    assert page.evaluate("Array.from(document.querySelector('canvas').getContext('2d').getImageData(20,20,1,1).data)") == [255,48,98,255]
    assert download("saveInspection") != image
    assert download("export") == image
    page.click("#clearInspection")
    assert page.is_hidden("#inspection")
    page.click("#undo")
    page.locator("#limits input").first.fill("0.5")
    page.locator("#limits input").first.press("Tab")
    page.click("#inspect")
    assert "passed" in page.inner_text("#report")
    assert download("export") == image
    mapped = download("save")
    config = download("profile")
    assert json.loads(config)["layers"][0]["limits_px"]["A"] == 0.5
    assert json.loads(mapped)["paths"][0]["vertices"][0]["x"] == 50
    upload("open", "mapped.json", mapped, "application/json")
    assert download("profile") == config
    if python := os.environ.get("STUDIO_PYTHON"):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            fixture = json.loads(mapped)
            add_support(fixture)
            mapped = json.dumps(fixture).encode()
            config = json.dumps(dict(json.loads(config), points=fixture["points"])).encode()
            (path/"project.json").write_bytes(mapped)
            (path/"profile.json").write_bytes(config)
            def library(*args):
                subprocess.check_output(["node", ROOT/"library.mjs", path/"lib", *args])
            library("template", "fixture", path/"project.json")
            library("bind", "fixture", path/"project.json", path/"bound.json")
            subprocess.check_output([python, ROOT/"tools/fit_batch.py", path/"bound.json",
                                     path/"profile.json", path/"out", "--review", path/"review"])
            library("store", "one", path/"bound.json", "reload.png", "test", "slot")
            library("decide", "one", "approved", "simulation", "in-memory", path/"review/review.json")
            library("compose", "fixture", path/"stack.json", "one")
            stack = (path/"stack.json").read_bytes()
            upload("open", "stack.json", stack, "application/json")
            for control in ("lock", "angle", "pointName", "editPath", "deletePath", "curve"):
                assert page.is_disabled("#"+control), control
            assert download("export") == image
            for field in ("points", "layers"):
                bad = json.loads(stack)
                bad[field][0]["x"] += 1
                upload("open", "changed.json", json.dumps(bad).encode(), "application/json")
                assert "Could not load" in page.inner_text("#status")
                assert download("export") == image
            assert (path/"out/assembly.png").read_bytes() == image
    dyed = json.loads(saved)
    layer = dyed["layers"][0]
    owner = hashlib.sha256(json.dumps(layer["src"]).encode()).hexdigest()
    mask = dict(name=layer["name"], width=100, height=100, channel=0,
                pivot=80, owner=owner, src="data:image/png;base64," +
                base64.b64encode(solid("white", 100)).decode())
    dyed["palette"] = dict(names=["Cloth"], colors=[None], masks=[mask],
                           presets=[dict(name="Green", colors=["#00ff00"])])
    upload("open", "palette.json", json.dumps(dyed).encode(), "application/json")
    assert download("export") == image
    page.select_option("#preset", label="Green")
    green = download("export")
    assert green != image
    page.click("#undo")
    assert download("export") == image
    page.click("#redo")
    tinted = download("save")
    assert json.loads(tinted)["layers"] == dyed["layers"]
    upload("open", "tinted.json", tinted, "application/json")
    assert download("export") == green
    page.fill("#hexColor", "FF00ab")
    page.click("#applyColor")
    assert [page.input_value("#"+key) for key in ("red","green","blue")] == ["255","0","171"]
    page.fill("#red", "256")
    page.click("#applyColor")
    assert "255" in page.inner_text("#colorState")
    page.fill("#red", "13")
    page.click("#applyColor")
    assert page.input_value("#hexColor") == "#0d00ab"
    page.click("#resetPiece")
    assert download("export") == image
    download("save")
    mask["owner"] = "invalid"
    upload("open", "stale.json", json.dumps(dyed).encode(), "application/json")
    assert "Changed material source" in page.inner_text("#status")
    legacy = json.loads(saved)
    legacy["version"] = 1
    upload("open", "legacy.json", json.dumps(legacy).encode(), "application/json")
    assert download("export") == image
    page.check("#meshEdit")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + box["width"]/10, y, steps=3)
    page.mouse.up()
    page.uncheck("#meshEdit")
    page.uncheck("#guides")
    upload("maskLoad", "wrong.png", solid("white", 50))
    assert "dimensions" in page.inner_text("#status")
    upload("maskLoad", "cut.png", solid("black", 100))
    assert pixel() == [255, 0, 0, 255]
    page.check("#invert")
    assert pixel() == [0, 255, 0, 255]
    page.select_option("#slot", label="Material A")
    upload("maskLoad", "dye.png", solid("white", 100))
    page.eval_on_selector("#dye", """e=>{e.value='#0000ff'; e.dispatchEvent(new Event('change'))}""")
    assert pixel()[2] == 255 and pixel()[1] < 150
    page.uncheck("#enabled")
    assert pixel() == [0, 255, 0, 255]
    page.click("#undo")
    dyed = download("export")
    assert dyed != image
    fitted = download("save")
    layer = json.loads(fitted)["layers"][0]
    assert layer["src"] == legacy["layers"][0]["src"]
    assert abs(layer["mesh"][12]["y"] - 40) < 0.5
    if python := os.environ.get("STUDIO_PYTHON"):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "mesh.json"
            path.write_bytes(fitted)
            result = subprocess.check_output([python, ROOT / "tools/measure_contacts.py", path])
            residual = json.loads(result)["layers"][0]["max_px"]
            assert 1 < residual < 3
            shown = [float(t.split(" · ")[1].split()[0]) for t in page.locator("#residuals p").all_inner_texts()]
            assert abs(max(shown) - residual) < 0.00051, (shown, residual)
    upload("open", "fit.json", fitted, "application/json")
    assert download("export") == dyed
    invalid = json.loads(fitted)
    invalid["layers"][0]["mesh"][12] = {"x": 99, "y": 99}
    upload("open", "fold.json", json.dumps(invalid).encode(), "application/json")
    assert "Could not load" in page.inner_text("#status")
    assert download("export") == dyed
    page.select_option("#slot", label="Material B")
    upload("maskLoad", "second-dye.png", solid("white", 100))
    combined = pixel()
    assert combined[0] == combined[1] == combined[2]
    page.uncheck("#enabled")
    assert pixel()[2] == 255 and pixel()[1] < 150
    page.select_option("#slot", label="Material A")
    page.uncheck("#enabled")
    assert pixel() == [0, 255, 0, 255]
    page.select_option("#slot", label="Material B")
    page.check("#enabled")
    assert pixel() != combined
    page.click("#meshReset")
    assert all("0 px error" in t for t in page.locator("#residuals p").all_inner_texts())
    page.click("#lock")
    assert page.is_disabled("#meshEdit") and page.is_disabled("#maskLoad")
    assert not errors, errors
    browser.close()


def player_check(p, url):
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page()
    page.set_default_timeout(90000)
    root = ROOT / "assets/front/relaxed"
    evidence = root / "player-r1"

    def pixels():
        data = page.locator("#full").evaluate("c=>c.toDataURL().split(',')[1]")
        return base64.b64decode(data)

    page.goto(url + "player.html")
    page.wait_for_selector("main:not([hidden])")
    check_eye_labels(page, "#size", "#tilt")
    page.click("[data-scene=transparent]")
    assert pixels() == (root / "dye-r3/custom.png").read_bytes()
    page.set_input_files("#file", evidence / "choices.json")
    page.locator("#notice").filter(has_text="restored").wait_for()
    expected = pixels()
    assert expected == (evidence / "trail.png").read_bytes()
    page.click("#savePlayer")
    page.click("[data-scene=harbour]")
    page.reload()
    page.wait_for_selector("main:not([hidden])")
    assert pixels() == expected
    page.set_input_files("#file", {"name":"bad.json", "mimeType":"application/json", "buffer":b"{}"})
    page.locator("#notice").filter(has_text="Incompatible").wait_for()
    assert pixels() == expected
    lark = ROOT / "assets/three-quarter/lark"
    page.select_option("#pose", "lark")
    page.locator("#notice").filter(has_text="Lark ·").wait_for()
    page.click("[data-scene=transparent]")
    assert pixels() == (lark / "full.png").read_bytes()
    page.set_input_files("#file", evidence / "choices.json")
    page.locator("#notice").filter(has_text="Incompatible").wait_for()
    assert pixels() == (lark / "full.png").read_bytes()
    page.set_input_files("#file", lark / "choices.json")
    page.locator("#notice").filter(has_text="restored").wait_for()
    assert pixels() == (lark / "evening.png").read_bytes()
    page.click("#savePlayer")
    with page.expect_event("load"):
        page.select_option("#pose", "relaxed")
    page.wait_for_selector("main:not([hidden])")
    assert pixels() == expected
    browser.close()


def study_check(p, url):
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page()
    page.set_default_timeout(120000)
    folder = ROOT / "assets/three-quarter/lark-r2"

    def check(frame):
        data = page.locator("#full").evaluate("c=>c.toDataURL().split(',')[1]")
        assert base64.b64decode(data) == (folder / frame).read_bytes(), frame

    page.goto(url + "player.html#lark-r2")
    page.wait_for_selector("main:not([hidden])")
    check("harbour.png")
    page.uncheck("#shadows")
    check("no-shadow.png")
    page.uncheck("#materials")
    check("face-only.png")
    page.check("#shadows")
    page.check("#materials")
    check("harbour.png")
    page.check("#guides")
    check("map.png")
    page.uncheck("#guides")
    page.select_option("#expression", "smile")
    check("smile.png")
    page.select_option("#expression", "laugh")
    check("harbour.png")
    page.set_input_files("#file", folder / "choices.json")
    page.locator("#notice").filter(has_text="restored").wait_for()
    check("knit.png")
    folder = ROOT / "assets/three-quarter/lark-r3"
    page.goto("about:blank")
    page.goto(url + "player.html#lark-r3")
    page.wait_for_selector("main:not([hidden])")
    check("laugh.png")
    page.check("#guides")
    check("map.png")
    page.uncheck("#guides")
    page.select_option("#expression", "smile")
    check("smile.png")
    folder = ROOT / "assets/noa"
    page.goto("about:blank")
    page.goto(url + "player.html#noa")
    page.wait_for_selector("main:not([hidden])")
    check("harbour.png")
    page.set_input_files("#file", folder / "choices.json")
    page.locator("#notice").filter(has_text="restored").wait_for()
    check("woodland.png")
    page.click("#savePlayer")
    page.select_option("#preset", label="Blue hour")
    check("blue.png")
    page.click("#restore")
    check("woodland.png")
    page.goto(url + "critique.html")
    page.wait_for_selector("form button:enabled")
    assert page.locator("figure").count() == 2
    assert "Lark" not in page.inner_text("body")
    page.click("figure:first-child button")
    assert page.locator("img.native").count() == 1
    page.select_option("select", "Neither passes")
    page.fill("textarea", "Synthetic review workflow check")
    page.click("form button")
    assert "R1" in page.inner_text("body") and "R2" in page.inner_text("body")
    assert page.is_disabled("textarea")
    browser.close()


def atelier_check(p, url):
    browser = p.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1320, "height": 910})
    page.set_default_timeout(120000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "atelier.html")
    page.wait_for_selector("#dolls button")

    def hit(*labels):
        for label in labels:
            page.get_by_role("button", name=label, exact=True).click()

    def check(name):
        encoded = page.locator("#portrait").evaluate("c=>c.toDataURL().split(',')[1]")
        assert base64.b64decode(encoded) == (ROOT / "assets/atelier" / (name + ".png")).read_bytes(), name

    check("sunrise")
    hit("Bright", "Arch", "Slim", "Joy", "Hair", "Bangs", "Bob", "Star",
        "Details", "Moon", "Leaf", "Outfit", "Vest", "Woodland")
    check("moonrise")
    hit("Face", "Dreamy", "Bold", "Broad", "Smirk", "Hair", "Curls", "Crop",
        "Heart", "Details", "Star")
    check("dawn")
    hit("Lark", "Relaxed", "Noa", "Save look", "Reset", "Undo")
    check("dawn")
    hit("Face", "Bright")
    for size in ["Small", "Medium", "Large"]:
        hit(size)
        for tilt in ["Lowered", "Natural", "Raised", "High"]:
            hit(tilt)
    page.reload()
    page.wait_for_selector("#dolls button")
    check("dawn")
    with page.expect_download() as export:
        page.locator("#export").click()
    assert export.value.path().read_bytes() == (ROOT / "assets/atelier/dawn.png").read_bytes()
    hit("Ren")
    def check_temples():
        # Test on Short so rear hair cannot hide a missing front edge.
        for x in [349, 842]:
            exposed = page.locator("#portrait").evaluate("""(canvas,x) => {
                const pixels = canvas.getContext("2d").getImageData(x,346,20,37).data;
                let skin = 0;
                for(let i=0;i<pixels.length;i+=4)
                    if(pixels[i]>184 && pixels[i+1]>99) skin++;
                return skin;
            }""", x)
            assert exposed < 74, (x, exposed)

    check("../ren5/woodland")
    import cv2
    approved = cv2.imread(str(ROOT / "assets/ren4/woodland.png"))
    exported = cv2.imread(str(ROOT / "assets/ren5/woodland.png"))
    assert cv2.norm(approved, exported, cv2.NORM_INF) <= 2, "Ren changed beyond canvas rounding"
    hit("Woodland","Hair","Short")
    assert "Braid" not in page.locator("#options").inner_text()
    assert "Clip" not in page.locator("#options").inner_text()
    hit("Details")
    page.get_by_role("button", name="Off", exact=True).first.click()
    hit("Outfit","Vest")
    check("../ren5/woodland")
    check_temples()
    hit("Face","Alert","Fine","Ridge","Laugh","Hair","Crop","Details","Tag","Steel")
    check("../ren5/trail")
    check_temples()
    hit("Save look")
    page.reload()
    page.wait_for_selector("#dolls button")
    hit("Ren")
    check("../ren5/trail")
    check_temples()
    hit("Face","Focused","Arch","Defined","Smirk","Hair","Windswept",
        "Details","Fang","Brass","Outfit","Shirt","Harbour")
    check("../ren5/port")
    check_temples()
    hit("Face","Calm","Bold","Broad","Grin","Hair","Side part","Cascade","Details","Round",
        "Large","Hoop","Outfit","Coat")
    check("../ren5/dusk")
    hit("Face","Steady","Hair","Ponytail","Details","Soft square","Medium","Outfit","All layers")
    check("../ren5/harbour")
    hit("Reset","Details")
    page.get_by_role("button", name="Off", exact=True).first.click()
    hit("Face")
    # Measure the rendered green irises, independent of the fitted source pivots.
    for style in ["Classic","Focused","Alert","Calm"]:
        page.get_by_role("button", name=style, exact=True).first.click()
        for size in ["Small","Medium","Large"]:
            hit(size)
            for angle in ["Lowered","Natural","Raised","High"]:
                hit(angle)
                centers = page.locator("#portrait").evaluate("""canvas => {
                    const ctx = canvas.getContext("2d");
                    return [503,714].map(x => {
                        const a = ctx.getImageData(x-60,420,120,80).data;
                        let sum=0, count=0;
                        for(let i=0;i<a.length;i+=4){
                            if(a[i+1]>a[i]+5 && a[i+1]>a[i+2]+8 && a[i+1]>40){
                                sum+=x-60+(i/4)%120;
                                count++;
                            }
                        }
                        return count>120 ? sum/count : null;
                    });
                }""")
                assert all(c is not None and abs(c-x)<10 for c,x in zip(centers,[503,714])), (style,size,angle,centers)
    hit("Sol")
    check("../sol/sun")
    hit("Woodland","Face","Bright","Bold","Slim","Laugh","Hair","Twists","Locks",
        "Details","Soft square","Tag","Plug","Outfit","Vest")
    check("../sol/sky")
    hit("Save look","Harbour","Face","Intent","Fine","Broad","Serious","Hair","Fade","Short","Details")
    page.get_by_role("button", name="Off", exact=True).first.click()
    hit("Fang","Hoop","Outfit","Shirt")
    check("../sol/night")
    hit("Woodland","Face","Easy","Arch","High bridge","Grin","Hair","Sweep","Halo","Details",
        "Round","North star","Moon","Outfit","All layers")
    check("../sol/trail")
    page.reload()
    page.wait_for_selector("#dolls button")
    hit("Sol")
    check("../sol/sky")
    hit("Reset")
    check("../sol/sun")
    assert not errors, errors
    browser.close()


if __name__ == "__main__":
    server=subprocess.Popen(["node", "serve.mjs", "0"],cwd=ROOT,stdout=subprocess.PIPE,text=True)
    try:
        with sync_playwright() as playwright:
            url = server.stdout.readline().strip()
            run(playwright, url)
            player_check(playwright, url)
            study_check(playwright, url)
            atelier_check(playwright, url)
        print("Browser checks passed")
    finally:
        server.terminate()
        server.wait()
