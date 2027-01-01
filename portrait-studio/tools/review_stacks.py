"""Explicit draft-stack review. No registered inputs are discovered or edited."""
import base64
from itertools import combinations
import math
import cv2
import numpy as np


def plan(profile):
    layers = profile["layers"]
    names = [l["name"] for l in layers]
    if not names or len(set(names)) != len(names):
        raise ValueError("Expected unique layer names")
    full = tuple(range(len(names)))
    default = tuple(i for i in full if layers[i]["visible"])
    cases = {(): [], default: []}
    custom = profile.get("combinations")
    if custom is None:
        if sum(math.comb(len(full), k) for k in range(4)) > 512:
            raise ValueError("Provide targeted combinations for large catalogs")
        for size in range(1, 4):
            cases.update((ids, []) for ids in combinations(full, size))
        cases[full] = []
    else:
        if not isinstance(custom, list) or not custom:
            raise ValueError("Specify at least one combination")
        for case in custom:
            requested = case["layers"]
            if not isinstance(requested, list) or len(set(requested)) != len(requested):
                raise ValueError("Invalid layer list")
            ids = tuple(sorted(names.index(name) for name in requested))
            tests = cases.setdefault(ids, [])
            for test in case.get("visible", []):
                index = names.index(test["layer"])
                if index not in ids:
                    raise ValueError("Visibility test requires a selected layer")
                tests.append((index, test["region"]))
    return cases


def capture(page, cases, folder):
    def frame(ids):
        url = page.evaluate("""async ids => (await import('/studio.mjs')).reviewFrame(ids)""", ids)
        return base64.b64decode(url.split(",", 1)[1], validate=True)

    for n, ids in enumerate(cases):
        (folder / f"case-{n:03}.png").write_bytes(frame(ids))
    return all(frame(ids) == (folder / f"case-{n:03}.png").read_bytes()
               for n, ids in reversed(list(enumerate(cases))))


def premultiplied(image):
    result = image.astype(np.float32)
    result[:, :, :3] *= result[:, :, 3:] / 255
    return result


def compare(folder, dossier, profile, ids, tests, n, project=None):
    filename = f"case-{n:03}.png"
    actual = cv2.imread(str(dossier / filename), -1)
    h, w = actual.shape[:2]
    layers = profile["layers"]
    # Walk from viewer to back. Track the fraction of light left at each pixel.
    front = [i for i in ids if not layers[i]["behind"]]
    rear = [i for i in ids if layers[i]["behind"]]
    expected = np.zeros((h, w, 4), np.float32)
    remaining = np.ones((h, w), np.float32)
    bad = np.zeros((h, w), bool)
    failures = []
    contribution = {}
    for i in reversed(rear + [None] + front):
        path = dossier / "case-000.png" if i is None else folder / f"layer-{i:03}.png"
        pixels = cv2.imread(str(path), -1)
        # Isolation always contains the entire garment. Independently apply
        # the registered foreground stencil only for its approved neighbor.
        if project and i is not None:
            layer = project["layers"][i]
            cut = (layer.get("masks") or [None])[0] or {}
            owner = cut.get("whenApproved")
            if owner and cut["enabled"] and any(
                    (project["layers"][j].get("approval") or {}).get("sha256") == owner
                    for j in ids):
                if (layer.get("mesh") or layer["angle"] or layer["sx"] != 1 or
                        layer["sy"] != 1 or layer["x"] != layer["px"] or layer["y"] != layer["py"]):
                    raise ValueError("Bake conditional masks at native registration first")
                raw = base64.b64decode(cut["src"].split(",", 1)[1], validate=True)
                matte = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_UNCHANGED)
                if matte.shape != pixels.shape or not np.all(matte[:, :, 3] == 255):
                    raise ValueError("Expected opaque native RGBA stencil")
                weight = (matte[:, :, :3] @ np.array([0.0722, 0.7152, 0.2126])) / 255
                if cut["invert"]:
                    weight = 1 - weight
                pixels[:, :, 3] = np.rint(pixels[:, :, 3] * weight)
        expected += premultiplied(pixels) * remaining[:, :, None]
        if i is not None:
            contribution[layers[i]["name"]] = int(np.count_nonzero(
                pixels[:, :, 3] * remaining >= 0.5))
        for owner, rect in tests:
            if owner != i:
                continue
            x, y, dx, dy, lo, hi = rect
            if not (all(type(v) is int for v in rect) and 0 <= x < x+dx <= w and
                    0 <= y < y+dy <= h and 0 <= lo <= hi <= 255):
                raise ValueError("Invalid stack region")
            area = np.s_[y:y+dy, x:x+dx]
            alpha = np.rint(pixels[:, :, 3][area] * remaining[area])
            wrong = (alpha < lo) | (alpha > hi)
            if wrong.any():
                bad[area] |= wrong
                row, col = np.unravel_index(wrong.argmax(), wrong.shape)
                failures.append(f"{layers[i]['name']} visible alpha {int(alpha[row,col])} "
                                f"at ({x+col},{y+row}) outside {lo}–{hi}")
        remaining *= 1 - pixels[:, :, 3] / 255
    # Canvas rounds intermediate premultiplied channels on each draw.
    diff = np.max(np.abs(premultiplied(actual) - expected), axis=2)
    mismatch = diff > 1 + len(ids)
    if mismatch.any():
        bad |= mismatch
        failures.append(f"Composite differs at {int(mismatch.sum())} pixels")
    if tuple(i for i,l in enumerate(layers) if l["visible"]) == ids:
        changed = np.any(actual != cv2.imread(str(folder / "assembly.png"), -1), axis=2)
        if changed.any():
            bad |= changed
            failures.append("Saved assembly mismatch")
    item = dict(file=filename, layers=[layers[i]["name"] for i in ids],
                visible_pixels=contribution, failures=failures, failed_pixels=int(bad.sum()))
    if bad.any():
        actual[bad] = (98, 48, 255, 255)
        item["diagnostic"] = f"errors-{n:03}.png"
        write(dossier / item["diagnostic"], actual)
    return item


def write(path, pixels):
    if not cv2.imwrite(str(path), pixels):
        raise IOError(path)


def sheets(folder, items, prefix):
    for start in range(0, len(items), 12):
        rows = math.ceil(min(len(items)-start, 12)/3)
        page = np.full((rows*310, 3*320, 3), 32, np.uint8)
        for j, item in enumerate(items[start:start+12]):
            image = cv2.imread(str(folder / item.get("diagnostic", item["file"])), -1)
            h, w = image.shape[:2]
            scale = 244 / max(w, h)
            tw, th = max(1, round(w*scale)), max(1, round(h*scale))
            x, y = j%3*320, j//3*310
            thumb = cv2.resize(premultiplied(image), (tw, th), interpolation=cv2.INTER_AREA)
            for k, bg in enumerate((56, 235)):
                left, right = k*tw//2, (k+1)*tw//2
                tile = page[y+8:y+252, x+8+k*152:x+160+k*152]
                tile[:] = bg
                if right > left:
                    xx, yy = x+160-tw//2, y+130-th//2
                    part = thumb[:, left:right]
                    page[yy:yy+th, xx+left:xx+right] = np.clip(
                        part[:, :, :3] + bg*(1-part[:, :, 3:]/255), 0, 255)
            text = ", ".join(item["layers"]) or "Doll only"
            color = (98, 100, 255) if item["failures"] else (178, 223, 144)
            status = "FAIL" if item["failures"] else "PASS"
            cv2.putText(page, f"{start+j:03}  {status}", (x+10,y+274), 0, .51, color, 1, cv2.LINE_AA)
            cv2.putText(page, text[:31]+("..." if len(text)>31 else ""), (x+10,y+296),
                        0, .4, (225,225,225), 1, cv2.LINE_AA)
        write(folder / f"{prefix}-{start//12+1:02}.png", page)
