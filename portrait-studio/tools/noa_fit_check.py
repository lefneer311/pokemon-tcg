"""Native Noa contact checks using the studio batch environment."""
import json
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1] / "assets/noa"
profile = json.loads((ROOT / "map.json").read_text())
points = {p["name"]: (p["x"], p["y"]) for p in profile["points"]}


def alpha(name):
    return cv2.imread(str(ROOT / (name + ".png")), cv2.IMREAD_UNCHANGED)[:, :, 3]


def contact(layer, point, label):
    x, y = point
    assert layer[y-2:y+3, x-2:x+3].max() > 120, label


frames = list(ROOT.glob("glasses*.png"))
assert len(frames) == 6
for frame in frames:
    rims = alpha(frame.stem)
    for side in "LR":
        contact(rims, points["Ear rest " + side], frame.name + side)

chain = alpha("chain")
contact(chain, points["Pendant"], "pendant")
for path in profile["paths"]:
    if path["name"] in ("Chain L", "Chain R"):
        start = path["vertices"][0]
        contact(chain, (start["x"], start["y"]), path["name"])
        half = chain[:, :695] if path["name"] == "Chain L" else chain[:, 695:]
        assert np.all(half[start["y"]:937].max(axis=1) > 100), path["name"]

for name, point in [("bow", "Knot"), ("bow-light", "Light knot")]:
    for piece in [name, name.replace("bow", "braid")]:
        contact(alpha(piece), points[point], piece)

skin, shirt = alpha("doll"), alpha("ivory")
for region in (slice(135, 209), slice(1040, 1075)):
    assert skin[1244:, region].min() > 240
    assert shirt[1244:, region].max() == 0
    assert shirt[1215, region].min() > 240

# Check every row across the exposed arm, including the outer skin contour.
# Center-only samples missed narrow strips of dyed fabric beside the lining.
for y in range(1236, 1254):
    left_end = round(np.interp(y, [1236, 1243, 1253], [218, 234, 255]))
    right_start = round(np.interp(y, [1236, 1240, 1253], [1045, 1030, 1009]))
    for start, end in [(109, left_end), (right_start, 1100)]:
        arm = skin[y, start:end] > 230
        assert arm.sum() >= end-start-14
        assert shirt[y, start:end][arm].max() < 10, ("fabric on arm", y, start)

# Keep the painted lower hem continuous across each opening.
fabric = cv2.imread(str(ROOT / "ivory.png"), cv2.IMREAD_UNCHANGED)
for start, end in [(116, 252), (1011, 1090)]:
    for x in range(start, end):
        first_clear = np.flatnonzero(shirt[1220:, x] < 10)[0] + 1220
        assert fabric[first_clear-5:first_clear, x, 1].min() < 120, ("missing hem", x)

# Noa's right sleeve comes in front of the knit at the underarm.
# Follow the shirt seam through the outward corner of the rolled cuff.
vest, backing = alpha("pine"), alpha("uncut")
seam = [(1115, 346), (1132, 350), (1160, 338), (1175, 333),
        (1190, 327), (1209, 318), (1222, 327), (1240, 321), (1253, 317)]
rows, edges = zip(*seam)
for y in range(rows[0], rows[-1] + 1):
    x = round(np.interp(y, rows, edges))
    assert shirt[y, x-5] > 240, ("missing sleeve", y)
    assert vest[y, 150:x-2].max() < 10, ("knit over sleeve", y)
    assert vest[y, x+3] > 230, ("gap beside sleeve", y)
    assert backing[y, x-5] > 220, ("missing underlap", y)
print("Noa contact checks passed")
