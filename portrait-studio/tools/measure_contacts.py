"""Measure saved source contacts independently, without changing the fit."""
import argparse
import base64
import hashlib
import json
from pathlib import Path

import cv2
import numpy as np


def digest(layer):
    data = base64.b64decode(layer["src"].split(",", 1)[1], validate=True)
    return hashlib.sha256(data).hexdigest()


def measure(project):
    if project["version"] not in (1, 2):
        raise ValueError("Unsupported studio project")
    targets = {p["name"]: (p["x"], p["y"]) for p in project["points"]}
    report = {"doll_sha256": digest(project["doll"]), "layers": []}
    for layer in project["layers"]:
        points = layer["contacts"]
        errors = {}
        if points:
            local = np.array([[p["x"], p["y"]] for p in points], dtype=np.float64)
            if "mesh" in layer:
                grid = np.array([[q["x"], q["y"]] for q in layer["mesh"]])
                for point in local:
                    x, y = point * 4 / [layer["width"], layer["height"]]
                    i, j = min(int(x), 3), min(int(y), 3)
                    u, v = x - i, y - j
                    k = 5*j + i
                    # The cell diagonal joins its upper left and lower right.
                    point[:] = ((1-max(u, v))*grid[k] + min(u, v)*grid[k+6]
                                + abs(u-v)*grid[k+(1 if u >= v else 5)])
            local -= [layer["px"], layer["py"]]
            local *= [layer["sx"], layer["sy"]]
            # OpenCV positive angles are counterclockwise.
            matrix = cv2.getRotationMatrix2D((0, 0), -layer["angle"], 1)
            matrix[:, 2] = [layer["x"], layer["y"]]
            projected = cv2.transform(local[None, :, :], matrix)[0]
            for p, xy in zip(points, projected):
                distance = float(np.linalg.norm(xy - targets[p["name"]]))
                if not np.isfinite(distance):
                    raise ValueError("Invalid contact")
                errors[p["name"]] = distance
        report["layers"].append({"name": layer["name"], "sha256": digest(layer),
                                 "errors_px": errors, "max_px": max(errors.values(), default=None)})
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    print(json.dumps(measure(json.loads(args.project.read_text())), indent=2))
