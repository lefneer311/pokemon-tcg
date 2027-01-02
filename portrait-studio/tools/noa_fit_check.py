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
print("Noa contact checks passed")
