"""Transient, nonfigurative bridge and batch regression checks."""
import json
import sys
import tempfile
from pathlib import Path
from unittest.mock import Mock

import cv2
import numpy as np

sys.dont_write_bytecode = True
from fit_batch import batch, check
import review_stacks as stacks
from krita_bridge import export_document


def node(name):
    layer = Mock()
    layer.name.return_value = name
    layer.colorModel.return_value = "RGBA"
    layer.colorDepth.return_value = "U8"
    layer.colorProfile.return_value = "sRGB-elle-V2-srgbtrc.icc"
    layer.opacity.return_value = 255
    layer.visible.return_value = True
    layer.locked.return_value = name == "doll"
    layer.blendingMode.return_value = "normal"
    layer.type.return_value = "grouplayer"
    return layer


def encode(layer, w, h):
    data = np.zeros((h, w, 4), dtype=np.uint8)
    if layer.name().startswith("studio.cut."):
        data[:, :4] = 255
    else:
        data[:] = [7, 41, 103, 255] if "front" in layer.name() else [10, 80, 110, 255]
    return cv2.imencode(".png", data)[1].tobytes()


def run(root):
    doc = Mock()
    master = root / "buffer.kra"
    master.write_bytes(b"mock")
    doc.fileName.return_value = str(master)
    doc.modified.return_value = False
    doc.width.return_value, doc.height.return_value = 9, 6
    nodes = [node(n) for n in ("studio.rear.r", "doll", "studio.front.f",
                               "studio.cut.f", "studio.a.f", "ignored")]
    doc.rootNode().childNodes.return_value = nodes
    out = root / "sources"
    for invalid in ("studio.a.orphan", "studio.front.f", "studio.front..."):
        nodes.append(node(invalid))
        with np.testing.assert_raises(ValueError):
            export_document(doc, out, encode)
        nodes.pop()
        assert not out.exists()
    export_document(doc, out, encode)
    with np.testing.assert_raises(FileExistsError):
        export_document(doc, out, encode)
    project = json.loads((out / "project.json").read_text())
    manifest = json.loads((out / "manifest.json").read_text())
    assert len(manifest["files"]) == 5
    rear, front = project["layers"]
    assert rear["behind"] and not front["behind"]
    assert front["masks"][0]["enabled"] and not front["masks"][1]["enabled"]
    project["points"] = [dict(name="contact", x=2, y=3)]
    rules = []
    for layer in (rear, front):
        layer["contacts"] = project["points"]
        rules.append(dict(name=layer["name"], visible=True, behind=layer["behind"],
                          limits_px={"contact": 0}, regions=[[0, 0, 4, 6, 255, 255]]))
    rules[1]["regions"].append([4, 0, 5, 6, 0, 0])
    profile = dict(points=project["points"], layers=rules,
                   doll_sha256=manifest["files"]["doll.png"])
    fitted = root / "fitted"
    source = json.dumps(project).encode()
    matrix = stacks.plan({"layers": [dict(name=str(i), visible=False) for i in range(5)]})
    assert len(matrix) == 27 and (1, 2, 4) in matrix
    with np.testing.assert_raises(ValueError):
        stacks.plan(dict(profile, combinations=[dict(layers=["absent"])]))
    evidence = root / "evidence"
    report = batch(source, profile, fitted, evidence)
    assert report["restored"] and len(report["combinations"]) == 4
    for name in ("review.json", "parts-01.png", "stacks-01.png", "case-003.png"):
        assert (evidence / name).is_file()
    assert not (fitted / "review").exists()
    assert report["combinations"][1]["visible_pixels"] == {rear["name"]:0, front["name"]:24}
    stacks.sheets(evidence, report["combinations"] * 4, "pages")
    assert (evidence / "pages-02.png").is_file()
    corrupt = cv2.imread(str(evidence/"case-001.png"), -1)
    corrupt[2, 2] = 0
    stacks.write(evidence/"case-001.png", corrupt)
    changed = stacks.compare(fitted, evidence, profile, (0,1), [], 1)
    assert changed["failed_pixels"] == 1 and "Saved assembly mismatch" in changed["failures"]
    assert not report["failures"], report
    assert (fitted / "assembly.png").exists() and (fitted / "fit.json").exists()
    assert cv2.imread(str(fitted / "layer-001.png"), -1)[0, 0].tolist() == [7, 41, 103, 255]
    with np.testing.assert_raises(FileExistsError):
        batch(source, profile, fitted)
    rear["contacts"] = []
    assert "contacts" in check(project, profile, fitted)["failures"][0]
    rear["contacts"] = project["points"]
    front["x"] += 1
    failed = root / "failed"
    profile["combinations"] = [dict(layers=[rear["name"],front["name"]],
        visible=[dict(layer=rear["name"],region=[0,0,1,1,255,255])])]
    bad = root / "bad"
    errors = batch(json.dumps(project).encode(), profile, failed, bad)["failures"]
    assert any("visible alpha 0" in e for e in errors), errors
    assert (bad / "errors-001.png").exists()
    marks = cv2.imread(str(bad / "layer-001.png"), -1)
    assert marks[0,0].tolist() == [255,219,0,255]
    assert marks[0,4].tolist() == [98,48,255,255]
    assert not failed.exists()
    assert any("exceeds" in e for e in errors)
    assert any("alpha 0 at (0,0)" in e for e in errors)
    assert any("alpha 255 at (4,0)" in e for e in errors)
    profile["doll_sha256"] = "changed"
    assert "registration" in check(project, profile, fitted)["failures"][0]


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        run(Path(directory))
    print("Bridge and batch checks passed")
