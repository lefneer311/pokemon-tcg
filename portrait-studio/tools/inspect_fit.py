"""Read-only contour and contact inspection of a native Mira batch."""
import json
import sys
from pathlib import Path

import cv2
import numpy as np


def measure(shirt, knit):
    if shirt.shape != (1254, 1254, 4) or knit.shape != shirt.shape:
        raise ValueError("Expected native BGRA planes")
    painted = (knit[:, :, 3] >= 128).astype(np.uint8)
    support = (shirt[:, :, 3] >= 128).astype(np.uint8)
    _, _, stats, _ = cv2.connectedComponentsWithStats(painted)
    regions = int(np.sum(stats[1:, cv2.CC_STAT_AREA] >= 16))
    distance = cv2.distanceTransform(1 - painted, cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
    report = {"knit_regions": regions, "outside_shirt": int(np.sum(painted > support))}
    for side, start, end in [("near", 260, 415), ("far", 936, 992)]:
        xs = np.arange(start, end)
        ys = support[:, xs].argmax(axis=0)
        report[side + "_gap_px"] = round(float(distance[ys, xs].max()), 2)
    return report


def main(folder):
    shirt = cv2.imread(str(folder / "shirt.png"), cv2.IMREAD_UNCHANGED)
    vest = cv2.imread(str(folder / "vest.png"), cv2.IMREAD_UNCHANGED)
    knit = np.fromfile(folder / "5-vest.bgra", np.uint8).reshape(1254, 1254, 4)
    report = measure(shirt, knit)
    # Negative control on a synthetic lost shoulder contact, in memory only.
    probe = knit.copy()
    probe[:910, 300:370, 3] = 0
    if measure(shirt, probe)["near_gap_px"] <= 2:
        raise RuntimeError("Missing shoulder went undetected")
    report["collar_changes"] = sum(int(np.any(vest[y, x] != shirt[y, x]))
                                   for x, y in [(540, 860), (561, 887), (900, 936), (922, 954)])
    report["unowned_changes"] = int(np.count_nonzero(
        np.any(vest != shirt, axis=2) & (knit[:, :, 3] == 0)))
    print(json.dumps(report))
    (folder / "fit.json").write_text(json.dumps(report, indent=2) + "\n")
    if (report["knit_regions"] != 1 or report["outside_shirt"] or
            report["collar_changes"] or report["unowned_changes"] or
            max(report["near_gap_px"], report["far_gap_px"]) > 2):
        raise SystemExit("Vest contacts failed")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
