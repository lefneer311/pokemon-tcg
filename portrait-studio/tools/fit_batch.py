"""Validate a fitted project against a separate pose profile and export native PNGs."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
from measure_contacts import measure

ROOT = Path(__file__).resolve().parents[1]


def render(source, count, folder):
    # Use the real compositor for identical mask, deformation and opacity behavior.
    server = subprocess.Popen(["node", "serve.mjs", "0"], cwd=ROOT,
                              stdout=subprocess.PIPE, text=True)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=shutil.which("chromium"))
            page = browser.new_page()
            page.goto(server.stdout.readline().strip())
            with page.expect_file_chooser() as chooser:
                page.click("#open")
            chooser.value.set_files({"name": "project.json", "mimeType": "application/json",
                                     "buffer": source})
            page.locator("main:not([inert])").wait_for()
            if page.is_disabled("#export"):
                raise ValueError(page.inner_text("#status"))

            def save(name):
                with page.expect_download() as download:
                    page.click("#export")
                download.value.save_as(folder / name)

            save("assembly.png")
            page.select_option("#mode", "Isolate")
            for index in range(count):
                page.click(f'#layers [data-layer="{index}"]')
                save(f"layer-{index:03}.png")
            browser.close()
    finally:
        server.terminate()
        server.wait()


def check(project, profile, folder):
    report = measure(project)
    failures = []
    if report["doll_sha256"] != profile["doll_sha256"] or project["points"] != profile["points"]:
        failures.append("Changed doll or landmark registration")
    names = [l["name"] for l in project["layers"]]
    if not names or len(set(names)) != len(names) or names != [r["name"] for r in profile["layers"]]:
        raise ValueError("Expected unique, ordered profile layers")
    for i, (layer, rule, result) in enumerate(zip(project["layers"], profile["layers"], report["layers"])):
        name = layer["name"]
        filename = f"layer-{i:03}.png"
        result["file"] = filename
        if layer["behind"] is not rule["behind"] or layer["visible"] is not rule["visible"]:
            failures.append(f"{name} changed depth or visibility")
        limits = rule["limits_px"]
        if not limits or limits.keys() != result["errors_px"].keys():
            failures.append(f"{name} missing or unexpected contacts")
        for key, limit in limits.items():
            if type(limit) not in (float, int) or not math.isfinite(limit) or limit < 0:
                raise ValueError("Invalid contact tolerance")
            if result["errors_px"].get(key, math.inf) > limit:
                failures.append(f"{name} exceeds {limit} px at {key}")
        pixels = cv2.imread(str(folder / filename), cv2.IMREAD_UNCHANGED)
        h, w = project["doll"]["height"], project["doll"]["width"]
        if pixels is None or pixels.shape != (h, w, 4):
            raise ValueError("Expected native RGBA export")
        if not pixels[:, :, 3].any():
            failures.append(f"{name} empty or outside canvas")
        # Each rectangle must be entirely inside the requested alpha range.
        if not rule["regions"]:
            raise ValueError("Specify coverage or clearance regions")
        for rect in rule["regions"]:
            x, y, width, height, lo, hi = rect
            if not (all(type(n) is int for n in rect) and
                    0 <= x < x+width <= w and 0 <= y < y+height <= h and 0 <= lo <= hi <= 255):
                raise ValueError("Invalid native alpha region")
            alpha = pixels[y:y+height, x:x+width, 3]
            bad = (alpha < lo) | (alpha > hi)
            if bad.any():
                dy, dx = np.unravel_index(bad.argmax(), bad.shape)
                failures.append(f"{name} alpha {alpha[dy, dx]} at ({x+dx},{y+dy}) outside {lo}–{hi}")
        result["export_sha256"] = hashlib.sha256((folder / filename).read_bytes()).hexdigest()
    report["failures"] = failures
    return report


def batch(source, profile, destination):
    if destination.exists():
        raise FileExistsError(destination)
    project = json.loads(source)
    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        folder = Path(tmp)
        render(source, len(project["layers"]), folder)
        report = check(project, profile, folder)
        report["project_sha256"] = hashlib.sha256(source).hexdigest()
        if not report["failures"]:
            (folder / "fit.json").write_text(json.dumps(report, indent=2))
            folder.rename(destination)
        return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("project", "profile", "destination"):
        parser.add_argument(arg, type=Path)
    args = parser.parse_args()
    result = batch(args.project.read_bytes(), json.loads(args.profile.read_text()), args.destination)
    print(json.dumps(result, indent=2))
    sys.exit(int(bool(result["failures"])))
